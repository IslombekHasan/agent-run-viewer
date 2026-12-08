"""Write scripted sample traces through the hud SDK's own step models and exporter.

The steps are scripted, not a model's, but each file on disk is exactly what `hud eval` writes,
so the importer runs on real trace files without a desktop environment, API keys or credits.
Two scripted agents do three browser tasks on drawn test pages, one success and one failure each.

    .venv/bin/python scripts/make_hud_sample_traces.py [output_dir]
"""

from __future__ import annotations

import base64
import io
import os
import shutil
import sys
import uuid
from collections.abc import Callable
from datetime import datetime, timedelta, timezone
from pathlib import Path

output_directory = Path(sys.argv[1] if len(sys.argv) > 1 else "build/hud-sample-traces").resolve()
os.environ["HUD_TRACE_DIR"] = str(output_directory)
os.environ["HUD_TELEMETRY_ENABLED"] = "false"

from PIL import Image, ImageDraw, ImageFont  # noqa: E402

from hud.agents.types import AgentStep, ToolStep  # noqa: E402
from hud.eval.run import export_step  # noqa: E402
from hud.telemetry.exporter import export  # noqa: E402
from hud.telemetry.span import TRACE_SCHEMA  # noqa: E402
from hud.types import ImageContent, PromptMessage, Step, TextContent, ToolCall, ToolResult  # noqa: E402

SCREEN_WIDTH, SCREEN_HEIGHT = 1024, 640
URL_BAR = (512, 22)
INK, MUTED, LINE, ACCENT = "#0f172a", "#64748b", "#cbd5e1", "#2563eb"

# Pillow's built-in font has no € or → glyphs, so prefer a system font that does.
SYSTEM_FONT_PATHS = ["/System/Library/Fonts/Supplemental/Arial Unicode.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in SYSTEM_FONT_PATHS:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size=size)


font, small_font, title_font = load_font(15), load_font(13), load_font(22)

Painter = Callable[[ImageDraw.ImageDraw], None]


def screen(url: str, paint: Painter) -> ImageContent:
    """A browser window at `url` with the page drawn by `paint`."""
    image = Image.new("RGB", (SCREEN_WIDTH, SCREEN_HEIGHT), "white")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, SCREEN_WIDTH, 44), fill="#e2e8f0")
    draw.rounded_rectangle((180, 8, 844, 36), radius=14, fill="white")
    draw.text((198, 14), url, fill=INK, font=small_font)
    for dot in range(3):
        draw.ellipse((20 + dot * 18, 16, 32 + dot * 18, 28), fill=MUTED)
    paint(draw)

    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return ImageContent(type="image", data=base64.b64encode(buffer.getvalue()).decode(), mimeType="image/png")


# Docs search ---------------------------------------------------------------------------------

DOCS_URL = "docs.example.test"
SEARCH_BOX = (512, 200)
DOCS_RESULTS = ["Report templates", "Scheduled reports", "Sharing a report"]


def docs_page(query: str = "", results: bool = False, open_page: str | None = None) -> ImageContent:
    def paint(draw: ImageDraw.ImageDraw) -> None:
        draw.rectangle((0, 44, SCREEN_WIDTH, 96), fill=INK)
        draw.text((24, 60), "Example Docs", fill="white", font=title_font)
        if open_page:
            draw.text((80, 130), open_page, fill=INK, font=title_font)
            draw.text((80, 175), "Send a report by email every day, week or month.", fill=MUTED, font=font)
            return
        draw.rectangle((262, 180, 762, 220), outline=LINE, fill="white", width=2)
        draw.text((276, 191), query or "Search the docs…", fill=INK if query else MUTED, font=font)
        if results:
            for row, title in enumerate(DOCS_RESULTS):
                draw.text((276, 250 + row * 44), title, fill=ACCENT, font=font)
                draw.text((276, 270 + row * 44), f"{DOCS_URL}/reports/{title.lower().replace(' ', '-')}", fill=MUTED, font=small_font)

    return screen(DOCS_URL + (f"/search?q={query.replace(' ', '+')}" if results else ""), paint)


def result_position(row: int) -> list[int]:
    return [340, 258 + row * 44]


# Train fares ---------------------------------------------------------------------------------

FARES_URL = "rail.example.test"
FROM_FIELD, TO_FIELD, SEARCH_BUTTON = (330, 170), (690, 170), (512, 240)
FARES = [("07:12", "4h 10m", "€74"), ("08:40", "3h 55m", "€61"), ("10:05", "4h 05m", "€58"),
         ("12:30", "3h 50m", "€49"), ("15:15", "4h 20m", "€39"), ("18:45", "3h 58m", "€66")]
FARES_PER_SCREEN = 3


def fares_page(origin: str = "", destination: str = "", first_fare: int | None = None) -> ImageContent:
    def paint(draw: ImageDraw.ImageDraw) -> None:
        draw.text((80, 70), "Find a train", fill=INK, font=title_font)
        for (x, y), label, value in [(FROM_FIELD, "From", origin), (TO_FIELD, "To", destination)]:
            draw.rectangle((x - 150, y - 20, x + 150, y + 20), outline=LINE, fill="white", width=2)
            draw.text((x - 138, y - 9), value or label, fill=INK if value else MUTED, font=font)
        draw.rounded_rectangle((432, 220, 592, 260), radius=8, fill=ACCENT)
        draw.text((482, 231), "Search", fill="white", font=font)
        if first_fare is None:
            return
        draw.text((180, 290), f"Berlin → Vienna, Mon 14 Jan · {len(FARES)} trains", fill=MUTED, font=small_font)
        for row, (departs, duration, price) in enumerate(FARES[first_fare:first_fare + FARES_PER_SCREEN]):
            y = 320 + row * 90
            draw.rounded_rectangle((180, y, 844, y + 74), radius=8, outline=LINE, width=2)
            draw.text((204, y + 26), departs, fill=INK, font=title_font)
            draw.text((340, y + 30), duration, fill=MUTED, font=font)
            draw.text((740, y + 26), price, fill=INK, font=title_font)

    return screen(FARES_URL + ("/results" if first_fare is not None else ""), paint)


# Account settings ----------------------------------------------------------------------------

SETTINGS_URL = "app.example.test/settings"
SECURITY_TAB, TWO_FACTOR_SWITCH = (110, 210), (800, 300)


def settings_page(tab: str, two_factor_on: bool = False, scrolled: bool = False) -> ImageContent:
    def paint(draw: ImageDraw.ImageDraw) -> None:
        draw.rectangle((0, 44, 220, SCREEN_HEIGHT), fill="#f1f5f9")
        for row, name in enumerate(["Profile", "Notifications", "Security", "Billing"]):
            y = 150 + row * 30
            if name == tab:
                draw.rounded_rectangle((16, y - 6, 204, y + 22), radius=6, fill="#dbeafe")
            draw.text((32, y), name, fill=INK, font=font)
        draw.text((260, 80), tab, fill=INK, font=title_font)
        if tab == "Security":
            draw.text((260, 290), "Two-factor authentication", fill=INK, font=font)
            draw.text((260, 312), "Ask for a code from your phone when you sign in.", fill=MUTED, font=small_font)
            x, y = TWO_FACTOR_SWITCH
            draw.rounded_rectangle((x - 22, y - 12, x + 22, y + 12), radius=12, fill=ACCENT if two_factor_on else LINE)
            knob_x = x + 10 if two_factor_on else x - 10
            draw.ellipse((knob_x - 9, y - 9, knob_x + 9, y + 9), fill="white")
        else:
            rows = ["Email me about comments", "Email me about mentions", "Weekly summary", "Product news"]
            for row, name in enumerate(rows[2:] if scrolled else rows):
                draw.text((260, 150 + row * 50), name, fill=INK, font=font)

    return screen(SETTINGS_URL + "/" + tab.lower(), paint)


# Trace writing -------------------------------------------------------------------------------


class TraceWriter:
    def __init__(self, name: str, model: str, started_at: datetime) -> None:
        # A fixed id per scenario, so running the script again replaces the runs instead of adding more.
        self.trace_id = str(uuid.uuid5(uuid.NAMESPACE_URL, f"agent-run-viewer/{name}"))
        self.model = model
        self.started_at = started_at
        self.seconds = 0.0

    def at(self, seconds: float) -> str:
        return (self.started_at + timedelta(seconds=seconds)).isoformat().replace("+00:00", "Z")

    def prompt(self, text: str) -> None:
        message = PromptMessage(role="user", content=TextContent(type="text", text=text))
        export_step(self.trace_id, Step(source="user", messages=[message], started_at=self.at(0), ended_at=self.at(0)))

    def computer(self, think_seconds: float, reasoning: str, arguments: dict, *content, error: bool = False) -> None:
        call = ToolCall(name="computer", arguments=arguments)
        thought_started = self.seconds
        self.seconds += think_seconds
        export_step(self.trace_id, AgentStep(reasoning=reasoning, tool_calls=[call], model=self.model, started_at=self.at(thought_started), ended_at=self.at(self.seconds)))
        blocks = [TextContent(type="text", text=item) if isinstance(item, str) else item for item in content]
        export_step(self.trace_id, ToolStep(call=call, result=ToolResult(content=blocks, isError=error), started_at=self.at(self.seconds), ended_at=self.at(self.seconds + 0.6)))
        self.seconds += 0.6

    def answer(self, think_seconds: float, reasoning: str, text: str) -> None:
        thought_started = self.seconds
        self.seconds += think_seconds
        export_step(self.trace_id, AgentStep(reasoning=reasoning, content=text, done=True, model=self.model, started_at=self.at(thought_started), ended_at=self.at(self.seconds)))

    def finish(self, task_slug: str, reward: float, grader_note: str, stop_reason: str = "done") -> None:
        export(
            self.trace_id,
            name="trace",
            schema=TRACE_SCHEMA,
            payload={
                "task_slug": task_slug,
                "model": self.model,
                "status": "completed",
                "reward": reward,
                "error": None,
                "evaluation_result": {"content": grader_note},
                "stop_reason": stop_reason,
            },
            started_at=self.at(0),
            ended_at=self.at(self.seconds + 0.4),
        )


MODEL_C, MODEL_D = "scripted-hud-agent-c", "scripted-hud-agent-d"
DAY = datetime(2026, 12, 8, 9, 0, tzinfo=timezone.utc)

DOCS_PROMPT = "Find the docs page about scheduled reports and give its title."
FARES_PROMPT = "Find the cheapest train from Berlin to Vienna on Monday 14 January and give its price."
SETTINGS_PROMPT = "Turn on two-factor authentication in the account settings."


def docs_search_c() -> None:
    run = TraceWriter("docs-search-c", MODEL_C, DAY)
    run.prompt(DOCS_PROMPT)
    run.computer(1.4, "I need to see the screen first.", {"action": "screenshot"}, docs_page())
    run.computer(2.1, "There is a search box in the middle. I'll click it.", {"action": "left_click", "coordinate": list(SEARCH_BOX)}, docs_page())
    run.computer(1.6, "Type the query.", {"action": "type", "text": "scheduled reports"}, docs_page("scheduled reports"))
    run.computer(1.1, "Submit the search.", {"action": "key", "text": "Return"}, docs_page("scheduled reports", results=True))
    run.computer(2.4, "The result titles are small. I'll zoom in to read them.", {"action": "zoom", "region": [262, 240, 762, 400]}, "zoom is not supported on this display", error=True)
    run.computer(1.8, "Zoom failed, but the second result reads Scheduled reports. I'll open it to be sure.", {"action": "left_click", "coordinate": result_position(1)}, docs_page(open_page="Scheduled reports"))
    run.answer(1.2, "The page title confirms it.", "Scheduled reports")
    run.finish("find-scheduled-reports-doc", 1.0, "Answer matches the expected page title.")


def docs_search_d() -> None:
    run = TraceWriter("docs-search-d", MODEL_D, DAY + timedelta(minutes=4))
    run.prompt(DOCS_PROMPT)
    run.computer(1.2, "Let me look at the page.", {"action": "screenshot"}, docs_page())
    run.computer(1.9, "I'll type the query straight away.", {"action": "type", "text": "scheduled reports"}, docs_page())
    run.computer(2.6, "Nothing appeared in the box, so it had no focus. Click it first.", {"action": "left_click", "coordinate": list(SEARCH_BOX)}, docs_page())
    run.computer(1.5, "Type the query again.", {"action": "type", "text": "scheduled reports"}, docs_page("scheduled reports"))
    run.computer(1.0, "Search.", {"action": "key", "text": "Return"}, docs_page("scheduled reports", results=True))
    run.answer(1.7, "The top result should be the best match.", "Report templates")
    run.finish("find-scheduled-reports-doc", 0.0, "Expected \"Scheduled reports\", got \"Report templates\": the agent took the first result without reading it.")


def fill_fare_search(run: TraceWriter) -> None:
    run.computer(1.3, "Look at the page.", {"action": "screenshot"}, fares_page())
    run.computer(1.7, "Click the From field.", {"action": "left_click", "coordinate": list(FROM_FIELD)}, fares_page())
    run.computer(1.2, "Enter the departure city.", {"action": "type", "text": "Berlin"}, fares_page("Berlin"))
    run.computer(1.4, "Now the To field.", {"action": "left_click", "coordinate": list(TO_FIELD)}, fares_page("Berlin"))
    run.computer(1.1, "Enter the destination.", {"action": "type", "text": "Vienna"}, fares_page("Berlin", "Vienna"))
    run.computer(1.6, "The date already shows Monday 14 January. Search.", {"action": "left_click", "coordinate": list(SEARCH_BUTTON)}, fares_page("Berlin", "Vienna", first_fare=0))


def train_fares_c() -> None:
    run = TraceWriter("train-fares-c", MODEL_C, DAY + timedelta(minutes=12))
    run.prompt(FARES_PROMPT)
    fill_fare_search(run)
    run.computer(2.8, "Six trains, three visible. Scroll to see the rest before picking.", {"action": "scroll", "coordinate": [512, 450], "scroll_direction": "down", "scroll_amount": 3}, fares_page("Berlin", "Vienna", first_fare=3))
    run.answer(2.2, "Fares are €74, €61, €58, €49, €39 and €66. The 15:15 train is cheapest.", "€39 (the 15:15 train)")
    run.finish("cheapest-train-berlin-vienna", 1.0, "Price matches the cheapest fare, €39.")


def train_fares_d() -> None:
    run = TraceWriter("train-fares-d", MODEL_D, DAY + timedelta(minutes=17))
    run.prompt(FARES_PROMPT)
    fill_fare_search(run)
    run.answer(1.9, "The cheapest of the listed trains is the 10:05 at €58.", "€58 (the 10:05 train)")
    run.finish("cheapest-train-berlin-vienna", 0.0, "Expected €39. The agent only compared the three trains on screen and never scrolled.")


def two_factor_c() -> None:
    run = TraceWriter("two-factor-c", MODEL_C, DAY + timedelta(minutes=25))
    run.prompt(SETTINGS_PROMPT)
    run.computer(1.3, "See where I am.", {"action": "screenshot"}, settings_page("Profile"))
    run.computer(1.8, "Two-factor settings usually live under Security.", {"action": "left_click", "coordinate": list(SECURITY_TAB)}, settings_page("Security"))
    run.computer(1.5, "The switch is off. Turn it on.", {"action": "left_click", "coordinate": list(TWO_FACTOR_SWITCH)}, settings_page("Security", two_factor_on=True))
    run.answer(1.1, "The switch is now blue, so it's on.", "Two-factor authentication is on.")
    run.finish("enable-two-factor", 1.0, "Two-factor authentication is enabled on the account.")


def two_factor_d() -> None:
    run = TraceWriter("two-factor-d", MODEL_D, DAY + timedelta(minutes=29))
    run.prompt(SETTINGS_PROMPT)
    run.computer(1.4, "See where I am.", {"action": "screenshot"}, settings_page("Profile"))
    run.computer(2.0, "Sign-in codes are sent as notifications, so I'll check there.", {"action": "left_click", "coordinate": [110, 180]}, settings_page("Notifications"))
    run.computer(2.3, "Not visible yet. Scroll down.", {"action": "scroll", "coordinate": [600, 400], "scroll_direction": "down", "scroll_amount": 5}, settings_page("Notifications", scrolled=True))
    run.computer(2.1, "Still nothing. Scroll further.", {"action": "scroll", "coordinate": [600, 400], "scroll_direction": "down", "scroll_amount": 5}, settings_page("Notifications", scrolled=True))
    run.computer(2.5, "The page doesn't move. Try the keyboard.", {"action": "key", "text": "End"}, settings_page("Notifications", scrolled=True))
    run.computer(2.2, "Scroll once more.", {"action": "scroll", "coordinate": [600, 400], "scroll_direction": "down", "scroll_amount": 10}, settings_page("Notifications", scrolled=True))
    run.finish("enable-two-factor", 0.0, "Stopped after reaching the step limit. Two-factor authentication is still off; the agent never opened Security.", stop_reason="max_steps")


if __name__ == "__main__":
    shutil.rmtree(output_directory, ignore_errors=True)
    for write_trace in [docs_search_c, docs_search_d, train_fares_c, train_fares_d, two_factor_c, two_factor_d]:
        write_trace()
    print(f"Wrote 6 sample traces to {output_directory}")
