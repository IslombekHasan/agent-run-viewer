import { Suspense } from "react";
import Link from "next/link";
import { loadAllRuns } from "@/lib/runs";
import { formatSeconds } from "@/lib/format";
import type { AgentRun } from "@/lib/run-types";
import { RunsTable } from "@/components/runs-table";

type AgentSummary = {
  agentName: string;
  runCount: number;
  successCount: number;
  averageStepCount: number;
  averageDurationMs: number;
};

function summarizeByAgent(runs: AgentRun[]): AgentSummary[] {
  const runsByAgentName = new Map<string, AgentRun[]>();
  for (const run of runs) {
    const agentRuns = runsByAgentName.get(run.agent.name) ?? [];
    agentRuns.push(run);
    runsByAgentName.set(run.agent.name, agentRuns);
  }

  const summaries: AgentSummary[] = [];
  for (const [agentName, agentRuns] of runsByAgentName) {
    const totalSteps = agentRuns.reduce((sum, run) => sum + run.steps.length, 0);
    const totalDurationMs = agentRuns.reduce((sum, run) => sum + run.durationMs, 0);

    summaries.push({
      agentName,
      runCount: agentRuns.length,
      successCount: agentRuns.filter(run => run.outcome === "success").length,
      averageStepCount: totalSteps / agentRuns.length,
      averageDurationMs: totalDurationMs / agentRuns.length,
    });
  }

  return summaries;
}

const outcomeFilters = [
  { value: undefined, label: "All" },
  { value: "success", label: "Success" },
  { value: "failure", label: "Failure" },
] as const;

async function RunsPageContent({ searchParams }: PageProps<"/">) {
  const { outcome } = await searchParams;
  const allRuns = await loadAllRuns();
  const visibleRuns = outcome ? allRuns.filter(run => run.outcome === outcome) : allRuns;
  const showsSampleRuns = allRuns.some(run => run.isSample);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-50">Runs</h1>
        <p className="mt-1 text-sm text-zinc-400">Pick a run to replay it, or tick two runs of the same task to compare them.</p>
        {showsSampleRuns && (
          <p className="mt-3 inline-block rounded-md bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300 ring-1 ring-amber-500/30">
            Showing scripted sample runs, not real model runs: six on a mock app and six written through HUD&apos;s SDK. Put your own run files in data/runs to replace them.
          </p>
        )}
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summarizeByAgent(allRuns).map(summary => (
          <div key={summary.agentName} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
            <div className="text-sm text-zinc-400">{summary.agentName}</div>
            <div className="mt-1 text-2xl font-semibold text-zinc-50">
              {summary.successCount}/{summary.runCount}
              <span className="ml-1.5 text-sm font-normal text-zinc-400">tasks passed</span>
            </div>
            <div className="mt-2 text-xs text-zinc-400">
              {summary.averageStepCount.toFixed(1)} steps · {formatSeconds(summary.averageDurationMs)} on average
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex gap-1">
          {outcomeFilters.map(filter => {
            const isActive = outcome === filter.value;

            return (
              <Link
                key={filter.label}
                href={filter.value ? `/?outcome=${filter.value}` : "/"}
                className={`rounded-md px-3 py-1 text-sm ${isActive ? "bg-zinc-800 text-zinc-50" : "text-zinc-400 hover:text-zinc-100"}`}
              >
                {filter.label}
              </Link>
            );
          })}
        </div>
        <RunsTable runs={visibleRuns} />
      </section>
    </div>
  );
}

export default function RunsPage(props: PageProps<"/">) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-400">Loading runs…</p>}>
      <RunsPageContent {...props} />
    </Suspense>
  );
}
