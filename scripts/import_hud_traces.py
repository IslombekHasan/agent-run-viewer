"""Turn local HUD trace files into run files the viewer reads.

HUD writes one JSON-lines file per rollout to ~/.hud/traces (or $HUD_TRACE_DIR). Each line is
a span; the step spans carry the agent's reasoning, tool calls and tool results, and the root
span carries the model, status and reward. Screenshots arrive as images inside tool results.

Run with the project's virtualenv, which has Pillow through the hud package:
    .venv/bin/python scripts/import_hud_traces.py [--sample] [trace_dir]

--sample marks the imported runs as scripted, so the viewer labels them as not real model runs.
"""

from __future__ import annotations

import base64
import io
import json
import os
import sys
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any

from PIL import Image

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RUNS_DIRECTORY = PROJECT_ROOT / "data" / "runs"
SCREENS_DIRECTORY = PROJECT_ROOT / "public" / "hud-screens"

STEP_SCHEMA = "hud.step.v1"
TRACE_SCHEMA = "hud.trace.v1"

# Tools whose call is the agent's final answer rather than an action on the screen.
ANSWER_TOOL_NAMES = {"answer", "submit", "response", "respond"}
CLICK_ACTIONS = {"left_click", "right_click", "middle_click", "double_click", "triple_click"}
# A full grade counts as a pass; partial credit still shows its reward in the viewer.
PASSING_REWARD = 1.0

IMAGE_EXTENSION_BY_MIME_TYPE = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"}


@dataclass
class Viewport:
    width: int
    height: int


@dataclass
class TraceFile:
    trace_id: str
    root: dict[str, Any] | None
    step_payloads: list[dict[str, Any]] = field(default_factory=list)
    first_span_time: str | None = None


def parse_time(value: str | None) -> datetime | None:
    if not value:
        return None
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def read_trace_file(path: Path) -> TraceFile:
    spans = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        try:
            spans.append(json.loads(line))
        except json.JSONDecodeError:
            # The exporter appends, so an interrupted run can leave a partial last line.
            continue

    spans.sort(key=lambda span: span.get("start_time", ""))
    trace = TraceFile(trace_id=path.stem, root=None, first_span_time=spans[0].get("start_time") if spans else None)

    for span in spans:
        attributes = span.get("attributes", {})
        payload = attributes.get("hud.payload")
        if not isinstance(payload, dict):
            continue

        schema = attributes.get("hud.schema")
        if schema == TRACE_SCHEMA:
            trace.root = {**payload, "started_at": span.get("start_time"), "ended_at": span.get("end_time")}
        elif schema == STEP_SCHEMA:
            trace.step_payloads.append(payload)

    return trace


def text_of(blocks: list[dict[str, Any]]) -> str:
    return "\n".join(block.get("text", "") for block in blocks if block.get("type") == "text").strip()


def first_image_of(blocks: list[dict[str, Any]]) -> dict[str, Any] | None:
    return next((block for block in blocks if block.get("type") == "image" and block.get("data")), None)


def save_screenshot(image_block: dict[str, Any], trace_id: str, number: int) -> tuple[str, Viewport]:
    image_bytes = base64.b64decode(image_block["data"])
    extension = IMAGE_EXTENSION_BY_MIME_TYPE.get(image_block.get("mimeType", ""), "png")

    directory = SCREENS_DIRECTORY / trace_id
    directory.mkdir(parents=True, exist_ok=True)
    (directory / f"{number}.{extension}").write_bytes(image_bytes)

    with Image.open(io.BytesIO(image_bytes)) as image:
        viewport = Viewport(width=image.width, height=image.height)

    return f"/hud-screens/{trace_id}/{number}.{extension}", viewport


def short_json(value: Any, limit: int = 80) -> str:
    text = value if isinstance(value, str) else json.dumps(value, separators=(",", ":"))
    return text if len(text) <= limit else text[: limit - 1] + "…"


def to_viewer_action(name: str, arguments: dict[str, Any] | str | None) -> dict[str, Any] | None:
    """The viewer's action for one tool call; None for a call that only takes a screenshot."""
    if not isinstance(arguments, dict):
        return {"type": "tool", "name": name, "summary": short_json(arguments or "")}

    if name.lower() in ANSWER_TOOL_NAMES:
        answer = arguments.get("text") or arguments.get("answer") or arguments.get("response") or short_json(arguments)
        return {"type": "answer", "text": str(answer)}

    computer_action = arguments.get("action")
    is_computer_call = isinstance(computer_action, str)
    if not is_computer_call:
        return {"type": "tool", "name": name, "summary": short_json(arguments)}

    coordinate = arguments.get("coordinate")
    position = {"x": coordinate[0], "y": coordinate[1]} if isinstance(coordinate, list) and len(coordinate) == 2 else {}

    if computer_action == "screenshot":
        return None
    if computer_action in CLICK_ACTIONS and position:
        click = {"type": "click", **position}
        if computer_action != "left_click":
            click["kind"] = computer_action.replace("_", " ")
        return click
    if computer_action == "type":
        return {"type": "type", "text": str(arguments.get("text", ""))}
    if computer_action == "key":
        return {"type": "key", "key": str(arguments.get("text", ""))}
    if computer_action == "scroll":
        return {
            "type": "scroll",
            "direction": arguments.get("scroll_direction", "down"),
            "amount": arguments.get("scroll_amount", 1),
            **position,
        }

    details = {key: value for key, value in arguments.items() if key not in ("action", "coordinate")}
    summary = computer_action.replace("_", " ") + (f" {short_json(details)}" if details else "")
    return {"type": "tool", "name": name, "summary": summary, **position}


def convert_trace(trace: TraceFile, is_sample: bool = False) -> dict[str, Any] | None:
    if trace.root is None:
        print(f"  skipped {trace.trace_id}: no outcome yet (the run is still going or was cut off)")
        return None

    run_started_at = parse_time(trace.root.get("started_at")) or parse_time(trace.first_span_time)
    prompt = ""
    agent_model = trace.root.get("model")
    steps: list[dict[str, Any]] = []
    latest_screenshot: str | None = None
    viewport: Viewport | None = None
    screenshot_count = 0
    step_by_call_id: dict[str, dict[str, Any]] = {}

    def milliseconds_since_start(payload: dict[str, Any]) -> int:
        moment = parse_time(payload.get("ended_at") or payload.get("started_at"))
        if moment is None or run_started_at is None:
            return steps[-1]["atMs"] if steps else 0
        return max(0, round((moment - run_started_at).total_seconds() * 1000))

    for payload in trace.step_payloads:
        source = payload.get("source")

        if source == "user" and not prompt:
            prompt = "\n\n".join(
                message["content"]["text"]
                for message in payload.get("messages", [])
                if message.get("content", {}).get("type") == "text"
            )
            continue

        if source == "agent":
            agent_model = agent_model or payload.get("model")
            thought = payload.get("reasoning") or payload.get("content") or None
            tool_calls = payload.get("tool_calls") or []

            for call in tool_calls:
                action = to_viewer_action(call.get("name", "tool"), call.get("arguments"))
                if action is None:
                    continue

                step = {
                    "index": len(steps),
                    "atMs": milliseconds_since_start(payload),
                    "screenshot": latest_screenshot,
                    "thought": thought,
                    "action": action,
                }
                steps.append(step)
                step_by_call_id[call.get("id", "")] = step

            agent_gave_final_answer = payload.get("done") and not tool_calls and payload.get("content")
            if agent_gave_final_answer:
                steps.append({
                    "index": len(steps),
                    "atMs": milliseconds_since_start(payload),
                    "screenshot": latest_screenshot,
                    "thought": payload.get("reasoning") or None,
                    "action": {"type": "answer", "text": payload["content"]},
                })

            if payload.get("error") and steps:
                steps[-1]["error"] = payload["error"]
            continue

        if source == "tool":
            call = payload.get("call") or {}
            result = payload.get("result") or {}
            blocks = result.get("content") or []
            step = step_by_call_id.get(call.get("id", ""))

            if step is not None:
                result_text = text_of(blocks)
                if result.get("isError") or payload.get("error"):
                    step["error"] = payload.get("error") or result_text or "Tool call failed"
                elif result_text:
                    step["result"] = result_text

            image_block = first_image_of(blocks)
            if image_block is not None:
                latest_screenshot, image_viewport = save_screenshot(image_block, trace.trace_id, screenshot_count)
                viewport = viewport or image_viewport
                screenshot_count += 1

    if not steps:
        print(f"  skipped {trace.trace_id}: no agent actions")
        return None

    for step in steps:
        for key in [key for key, value in step.items() if value is None]:
            del step[key]

    reward = float(trace.root.get("reward") or 0)
    run_ended_at = parse_time(trace.root.get("ended_at"))
    duration_ms = steps[-1]["atMs"]
    if run_started_at and run_ended_at:
        duration_ms = max(duration_ms, round((run_ended_at - run_started_at).total_seconds() * 1000))

    evaluation = trace.root.get("evaluation_result") or {}
    grader_note = trace.root.get("error") or (evaluation.get("content") if isinstance(evaluation, dict) else None)
    run_passed = trace.root.get("status") == "completed" and reward >= PASSING_REWARD
    model = agent_model or "unknown model"

    run: dict[str, Any] = {
        "id": f"hud-{trace.trace_id[:12]}",
        "task": {"id": trace.root.get("task_slug") or prompt[:40], "prompt": prompt or "(no prompt recorded)"},
        "agent": {"name": model, "model": model},
        "startedAt": (run_started_at.isoformat() if run_started_at else ""),
        "durationMs": duration_ms,
        "outcome": "success" if run_passed else "failure",
        "reward": reward,
        "viewport": {"width": viewport.width, "height": viewport.height} if viewport else {"width": 1280, "height": 800},
        "steps": steps,
    }
    if grader_note:
        run["graderNote"] = grader_note
    if is_sample:
        run["isSample"] = True
    return run


def main() -> None:
    default_trace_directory = os.environ.get("HUD_TRACE_DIR") or str(Path.home() / ".hud" / "traces")
    arguments = sys.argv[1:]
    is_sample = "--sample" in arguments
    positional_arguments = [argument for argument in arguments if argument != "--sample"]
    trace_directory = Path(positional_arguments[0] if positional_arguments else default_trace_directory).expanduser()

    trace_paths = sorted(trace_directory.glob("*.jsonl"))
    if not trace_paths:
        print(f"No trace files in {trace_directory}. Run `hud eval …` first.")
        return

    RUNS_DIRECTORY.mkdir(parents=True, exist_ok=True)
    imported_count = 0
    for path in trace_paths:
        run = convert_trace(read_trace_file(path), is_sample)
        if run is None:
            continue

        (RUNS_DIRECTORY / f"{run['id']}.json").write_text(json.dumps(run, indent=2, ensure_ascii=False) + "\n")
        print(f"  imported {run['id']}: {run['agent']['model']}, {len(run['steps'])} steps, reward {run['reward']}")
        imported_count += 1

    print(f"Imported {imported_count} of {len(trace_paths)} traces from {trace_directory} into data/runs")


if __name__ == "__main__":
    main()
