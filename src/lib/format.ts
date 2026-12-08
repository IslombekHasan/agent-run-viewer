import type { AgentAction, AgentActionType, AgentRun } from "./run-types";

export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

export function describeAction(action: AgentAction): string {
  switch (action.type) {
    case "click":
      if (action.label) {
        return `Click “${action.label}”`;
      }

      if (action.kind) {
        return `${action.kind[0].toUpperCase()}${action.kind.slice(1)} (${action.x}, ${action.y})`;
      }

      return `Click (${action.x}, ${action.y})`;
    case "type":
      return `Type “${action.text}”`;
    case "key":
      return `Press ${action.key}`;
    case "scroll":
      return `Scroll ${action.direction} ×${action.amount}`;
    case "navigate":
      return `Go to ${action.url}`;
    case "answer":
      return `Answer “${action.text}”`;
    case "tool":
      return `${action.name}: ${action.summary}`;
  }
}

// One color per action type, used by the timeline, badges and the click marker.
export const colorClassByActionType: Record<AgentActionType, string> = {
  click: "bg-sky-500",
  type: "bg-violet-500",
  key: "bg-violet-400",
  scroll: "bg-zinc-500",
  navigate: "bg-amber-500",
  answer: "bg-emerald-500",
  tool: "bg-fuchsia-500",
};

// Text colors matching colorClassByActionType, for icons.
export const textColorClassByActionType: Record<AgentActionType, string> = {
  click: "text-sky-400",
  type: "text-violet-400",
  key: "text-violet-300",
  scroll: "text-zinc-400",
  navigate: "text-amber-400",
  answer: "text-emerald-400",
  tool: "text-fuchsia-400",
};

// A playback clock such as 0:07 or 1:45.
export function formatClock(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

// Time between a step and the one before it, such as +2.4s.
export function formatStepDelta(ms: number): string {
  return `+${(ms / 1000).toFixed(1)}s`;
}

// Where a run came from: imported HUD runs get ids starting with "hud-".
export function describeRunSource(run: Pick<AgentRun, "id">): string {
  return run.id.startsWith("hud-") ? "HUD trace" : "Run file";
}
