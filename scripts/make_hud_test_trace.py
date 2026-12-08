"""Write one scripted trace through the hud SDK's own step models and exporter.

The steps are scripted, not a model's, but the file on disk is exactly what `hud eval` writes,
so the importer can be tested without a desktop environment or API keys.

    .venv/bin/python scripts/make_hud_test_trace.py <output_dir>
"""

from __future__ import annotations

import base64
import io
import os
import sys
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

output_directory = Path(sys.argv[1] if len(sys.argv) > 1 else "test-traces").resolve()
os.environ["HUD_TRACE_DIR"] = str(output_directory)
os.environ["HUD_TELEMETRY_ENABLED"] = "false"

from PIL import Image, ImageDraw  # noqa: E402

from hud.agents.types import AgentStep, ToolStep  # noqa: E402
from hud.eval.run import export_step  # noqa: E402
from hud.telemetry.exporter import export  # noqa: E402
from hud.telemetry.span import TRACE_SCHEMA  # noqa: E402
from hud.types import ImageContent, PromptMessage, Step, TextContent, ToolCall, ToolResult  # noqa: E402

SCREEN_WIDTH, SCREEN_HEIGHT = 1024, 640
SEARCH_BOX = (512, 200)


def draw_screen(query: str, show_results: bool) -> ImageContent:
    image = Image.new("RGB", (SCREEN_WIDTH, SCREEN_HEIGHT), "#f8fafc")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, SCREEN_WIDTH, 48), fill="#0f172a")
    draw.text((20, 16), "Docs search (test page)", fill="white")
    draw.rectangle((262, 180, 762, 220), outline="#94a3b8", fill="white")
    draw.text((274, 194), query or "Search the docs…", fill="#0f172a" if query else "#94a3b8")
    if show_results:
        for row, title in enumerate(["Scheduled reports", "Report templates", "Sharing a report"]):
            draw.text((274, 260 + row * 40), f"{row + 1}. {title}", fill="#1e293b")

    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return ImageContent(type="image", data=base64.b64encode(buffer.getvalue()).decode(), mimeType="image/png")


trace_id = str(uuid.uuid4())
start = datetime(2026, 12, 8, 10, 0, tzinfo=timezone.utc)


def at(seconds: float) -> str:
    return (start + timedelta(seconds=seconds)).isoformat().replace("+00:00", "Z")


def computer_turn(seconds: float, reasoning: str, arguments: dict, result: ToolResult) -> None:
    call = ToolCall(name="computer", arguments=arguments)
    export_step(trace_id, AgentStep(reasoning=reasoning, tool_calls=[call], model="test-script", started_at=at(seconds - 0.8), ended_at=at(seconds)))
    export_step(trace_id, ToolStep(call=call, result=result, started_at=at(seconds), ended_at=at(seconds + 0.4)))


prompt = "Find the docs page about scheduled reports and give its title."
export_step(trace_id, Step(source="user", messages=[PromptMessage(role="user", content=TextContent(type="text", text=prompt))], started_at=at(0), ended_at=at(0)))

computer_turn(1.5, "I need to see the screen first.", {"action": "screenshot"}, ToolResult(content=[draw_screen("", False)]))
computer_turn(3.2, "There is a search box in the middle. I'll click it.", {"action": "left_click", "coordinate": list(SEARCH_BOX)}, ToolResult(content=[draw_screen("", False)]))
computer_turn(4.9, "Type the query.", {"action": "type", "text": "scheduled reports"}, ToolResult(content=[draw_screen("scheduled reports", False)]))
computer_turn(6.1, "Submit the search.", {"action": "key", "text": "Return"}, ToolResult(content=[draw_screen("scheduled reports", True)]))
computer_turn(7.4, "Try zooming, which this test page does not support.", {"action": "zoom", "region": [0, 0, 512, 320]}, ToolResult(content=[TextContent(type="text", text="zoom is not supported on this display")], isError=True))
export_step(trace_id, AgentStep(reasoning="The first result is the page.", content="Scheduled reports", done=True, model="test-script", started_at=at(8.2), ended_at=at(9.0)))

export(
    trace_id,
    name="trace",
    schema=TRACE_SCHEMA,
    payload={
        "task_slug": "find-scheduled-reports-doc",
        "model": "test-script",
        "status": "completed",
        "reward": 1.0,
        "error": None,
        "evaluation_result": {"content": "Answer matches the expected page title."},
        "stop_reason": "done",
    },
    started_at=at(0),
    ended_at=at(9.2),
)

print(f"Wrote trace {trace_id} to {output_directory}")
