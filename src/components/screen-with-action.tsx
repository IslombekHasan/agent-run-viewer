import type { AgentAction, AgentRun, RunStep } from "@/lib/run-types";
import { describeAction } from "@/lib/format";

type Props = {
  step: RunStep;
  viewport: AgentRun["viewport"];
};

function pointerPosition(action: AgentAction): { x: number; y: number } | undefined {
  if (!("x" in action) || action.x === undefined || action.y === undefined) {
    return undefined;
  }

  return { x: action.x, y: action.y };
}

// Shows the screen the agent saw, with where and what it did drawn on top.
export function ScreenWithAction({ step, viewport }: Props) {
  const { action } = step;
  const pointer = pointerPosition(action);
  const isClick = action.type === "click";

  return (
    <div
      className="relative w-full overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900"
      style={{ aspectRatio: `${viewport.width} / ${viewport.height}` }}
    >
      {step.screenshot ? (
        // Screenshots are arbitrary agent output, so a plain img keeps them as-is.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={step.screenshot} alt={`Screen before step ${step.index + 1}`} className="absolute inset-0 size-full" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-400">
          No screenshot before this step
        </div>
      )}

      {pointer && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${(pointer.x / viewport.width) * 100}%`, top: `${(pointer.y / viewport.height) * 100}%` }}
        >
          {isClick && <span className="absolute -inset-4 animate-ping rounded-full bg-sky-400/40" />}
          <span className="relative block size-4 rounded-full border-2 border-white bg-sky-500 shadow-lg" />
        </div>
      )}

      {!isClick && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center p-3">
          <span className="max-w-full truncate rounded-md bg-zinc-950/85 px-3 py-1.5 font-mono text-sm text-zinc-100 shadow-lg ring-1 ring-zinc-700">
            {describeAction(action)}
          </span>
        </div>
      )}
    </div>
  );
}
