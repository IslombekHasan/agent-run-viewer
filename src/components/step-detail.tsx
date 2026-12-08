import type { RunStep } from "@/lib/run-types";
import { colorClassByActionType, describeAction, formatSeconds } from "@/lib/format";

export function StepDetail({ step, stepCount }: { step: RunStep; stepCount: number }) {
  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>
          Step {step.index + 1} of {stepCount}
        </span>
        <span className="font-mono">at {formatSeconds(step.atMs)}</span>
      </div>

      {step.thought && (
        <div>
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-zinc-400">Thought</div>
          <p className="text-zinc-200">{step.thought}</p>
        </div>
      )}

      <div>
        <div className="mb-1 text-xs font-medium uppercase tracking-wide text-zinc-400">Action</div>
        <div className="flex items-center gap-2 font-mono text-zinc-100">
          <span className={`size-2 rounded-full ${colorClassByActionType[step.action.type]}`} />
          {describeAction(step.action)}
        </div>
      </div>

      {step.result && (
        <div>
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-zinc-400">Result</div>
          <p className="text-zinc-300">{step.result}</p>
        </div>
      )}

      {step.error && <p className="rounded-md bg-rose-500/10 px-3 py-2 text-rose-300 ring-1 ring-rose-500/30">{step.error}</p>}
    </div>
  );
}
