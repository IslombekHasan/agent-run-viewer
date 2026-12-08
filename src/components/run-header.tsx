import type { AgentRun } from "@/lib/run-types";
import { describeRunSource, formatClock } from "@/lib/format";
import { OutcomeBadge } from "./outcome-badge";

const chipClass = "inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-xs text-zinc-300";

export function RunHeader({ run }: { run: AgentRun }) {
  const errorCount = run.steps.filter(step => step.error).length;
  const startedAt = run.startedAt ? new Date(run.startedAt) : undefined;

  return (
    <header className="space-y-3">
      <h1 title={run.task.prompt} className="line-clamp-2 text-xl leading-snug font-semibold text-balance text-zinc-50">
        {run.task.prompt}
      </h1>

      <div className="flex flex-wrap items-center gap-2">
        <OutcomeBadge outcome={run.outcome} reward={run.reward} />
        <span className={chipClass}>
          <span className="text-zinc-100">{run.agent.name}</span>
          {run.agent.model !== run.agent.name && <span className="font-mono text-zinc-400">{run.agent.model}</span>}
        </span>
        <span className={chipClass}>{describeRunSource(run)}</span>
        {run.isSample && <span className={`${chipClass} border-amber-500/30 text-amber-300`}>Scripted</span>}
        <span className={chipClass}>
          {run.steps.length} steps
          {errorCount > 0 && <span className="text-rose-300">· {errorCount} {errorCount === 1 ? "error" : "errors"}</span>}
        </span>
        <span className={`${chipClass} font-mono`}>{formatClock(run.durationMs)}</span>
        {startedAt && (
          <time dateTime={run.startedAt} className="text-xs text-zinc-400">
            {startedAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC
          </time>
        )}
      </div>
    </header>
  );
}
