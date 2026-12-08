# Agent Run Viewer

Replay and compare computer-use agent runs step by step: what the agent saw, what it thought, where it clicked, and what the environment answered.

**Live demo:** https://agent-run-viewer.vercel.app

Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4.

## What it does

- **Runs list** (`/`): pass rate, average steps and time per agent; filter by outcome; tick two runs to compare them.
- **Replay** (`/runs/[runId]`): the screenshot for each step with the click drawn on it, a timeline where each step's width is the time the agent spent on it (errors marked red), the agent's thought, action and result. Use ← → to step and Space to play. The current step is kept in the URL (`?step=4`), so you can link to the exact moment a run went wrong.
- **Compare** (`/compare?a=…&b=…`): two runs side by side on one shared step cursor, with a button that jumps to the first step where the agents did something different.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Sample data

`npm run sample-data` writes six **scripted** runs to `data/runs` and their screenshots to `public/sample-screens`. Two made-up agents do three tasks on a mock punch-list app ("SitePunch"). They are not real model runs. They exist so the viewer has something to show, and each one has a deliberate success or failure pattern: a wrong-row click, a rejected save followed by a retry, and a miscount.

## Run file format

Each run is one JSON file in `data/runs`. See `src/lib/run-types.ts` for the full type.

```jsonc
{
  "id": "a-resolve-tile",
  "task": { "id": "resolve-tile", "prompt": "Mark the “Cracked tile” item on Level 2 as resolved." },
  "agent": { "name": "Agent A", "model": "sample-model-a" },
  "startedAt": "2026-12-08T09:00:00.000Z",
  "durationMs": 4800,
  "outcome": "success",
  "reward": 1,
  "graderNote": "“Cracked tile” is resolved and no other item changed.",
  "viewport": { "width": 1280, "height": 800 },
  "steps": [
    {
      "index": 0,
      "atMs": 2100,
      "screenshot": "/sample-screens/a-resolve-tile/0.svg",
      "thought": "The item is on Level 2, so I'll filter to Level 2 first.",
      "action": { "type": "click", "x": 110, "y": 200, "label": "Level 2" },
      "result": "Showing Level 2 (2 items)"
    }
  ]
}
```

Action types: `click`, `type`, `key`, `scroll`, `navigate`, `answer`.

## Import real runs from HUD

[HUD](https://pypi.org/project/hud/)'s SDK (the package is now `hud`; `hud-python` is the old name) writes one trace file per rollout to `~/.hud/traces/<trace-id>.jsonl`, or to `$HUD_TRACE_DIR`. `npm run import-hud` turns each finished trace into a run file in `data/runs` and saves its screenshots under `public/hud-screens/`.

One-time setup:

```bash
uv venv .venv --python 3.12
uv pip install --python .venv/bin/python hud
```

Run an agent, then import:

```bash
export ANTHROPIC_API_KEY=…            # your own key, for the claude agent
.venv/bin/hud eval tasks.py claude    # a computer-use environment needs Docker locally, or use --runtime hosted with HUD_API_KEY
npm run import-hud                    # or: npm run import-hud -- /path/to/traces
```

How a trace maps to the viewer:

- The **prompt** is the trace's first user message. The **agent** is the model on the trace's root span.
- Each **computer tool call** becomes one step. `left_click` and the other clicks are drawn on the screen; `type`, `key` and `scroll` map directly. Calls that only take a screenshot are skipped, and their image becomes the screen for the next step. Other actions (drag, zoom, wait) and non-computer tools show as a generic tool step.
- A step's **screen** is the latest screenshot returned before the agent acted. Click coordinates are in screenshot pixels, since the Claude computer tool doesn't rescale.
- A tool call that **errors** marks its step red. A final message with no tool call becomes the **answer** step. A tool named `answer` or `submit` does too.
- The **outcome** is a success when the run completed with reward 1.0. Partial credit counts as a failure, but the badge shows the exact reward.

Traces without an outcome span (a run still going, or one cut off) are skipped.

`npm run hud-sample-data` writes six **scripted** traces through the SDK's own step models and exporter, then imports them with `--sample`, which labels them as scripted in the viewer. Two made-up agents (`scripted-hud-agent-c` and `-d`) do three browser tasks on drawn test pages: a docs search, a train-fare lookup and a settings change. Each task has one success and one failure: a zoom error the agent recovers from, an unfocused text field, a list it never scrolls, and a run that hits the step limit. The files on disk are exactly what `hud eval` writes, so this checks the importer without Docker, API keys or HUD credits. They are not real model runs.

## Storybook

Every shared component has stories next to it (`src/components/*.stories.tsx`), one per state: success and failure badges, a step with an error, a step without a screenshot, the first and last step of playback, and an empty runs table. The stories use the sample runs as their data.

```bash
npm run storybook        # http://localhost:6006
npm run test-stories     # runs every story as a test in headless Chromium
```

`test-stories` runs each story's interaction test (clicking a timeline step, picking two runs to compare, stepping with the arrow keys) and an axe accessibility check, which fails on any WCAG violation such as low color contrast.

Storybook builds with Vite rather than Turbopack, so `.storybook/main.ts` adds Tailwind's Vite plugin.
