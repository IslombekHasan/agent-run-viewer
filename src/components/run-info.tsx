import type { AgentRun } from "@/lib/run-types";
import { describeRunSource, formatClock } from "@/lib/format";

// Everything known about the run, as a list of facts.
export function RunInfo({ run }: { run: AgentRun }) {
  const errorCount = run.steps.filter(step => step.error).length;
  const facts: [string, string][] = [
    ["Run", run.id],
    ["Task", run.task.id],
    ["Agent", run.agent.name],
    ["Model", run.agent.model],
    ["Source", `${describeRunSource(run)}${run.isSample ? ", scripted" : ""}`],
    ["Started", run.startedAt ? `${new Date(run.startedAt).toISOString().replace("T", " ").slice(0, 19)} UTC` : "Unknown"],
    ["Duration", formatClock(run.durationMs)],
    ["Steps", `${run.steps.length}, ${errorCount} failed`],
    ["Screen", `${run.viewport.width} × ${run.viewport.height}`],
    ["Outcome", `${run.outcome === "success" ? "Success" : "Failure"}, reward ${run.reward.toFixed(2)}`],
  ];

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 p-4 text-sm">
      {facts.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="text-zinc-400">{name}</dt>
          <dd className="font-mono break-all text-zinc-100">{value}</dd>
        </div>
      ))}
      {run.graderNote && (
        <div className="contents">
          <dt className="text-zinc-400">Grader</dt>
          <dd className="text-zinc-100">{run.graderNote}</dd>
        </div>
      )}
    </dl>
  );
}
