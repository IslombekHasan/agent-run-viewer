import type { AgentAction, AgentActionType } from "./run-types";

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
