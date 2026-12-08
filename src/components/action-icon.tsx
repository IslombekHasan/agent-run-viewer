import type { AgentActionType } from "@/lib/run-types";
import { textColorClassByActionType } from "@/lib/format";

const pathByActionType: Record<AgentActionType, string> = {
  click: "M5 3l6.5 16 2.4-6.6L20.5 10z",
  type: "M5 6h14M12 6v13M9 19h6",
  key: "M3 7h18v10H3zM7 11h1M11 11h1M15 11h1M8 14h8",
  scroll: "M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4",
  navigate: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  answer: "M5 12.5l4.5 4.5L19 7.5",
  tool: "M8 8l-4 4 4 4M16 8l4 4-4 4",
};

// A small glyph per action type, in that type's color.
export function ActionIcon({ type, className = "size-4" }: { type: AgentActionType; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${textColorClassByActionType[type]} ${className}`}
    >
      <path d={pathByActionType[type]} />
    </svg>
  );
}
