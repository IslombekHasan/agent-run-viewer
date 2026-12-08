"use client";

import Link from "next/link";
import { useState } from "react";
import type { AgentRun } from "@/lib/run-types";
import { formatSeconds } from "@/lib/format";
import { OutcomeBadge } from "./outcome-badge";

const maxComparedRuns = 2;

export function RunsTable({ runs }: { runs: AgentRun[] }) {
  const [selectedRunIds, setSelectedRunIds] = useState<string[]>([]);

  const toggleRun = (runId: string) => {
    setSelectedRunIds(selected => {
      if (selected.includes(runId)) {
        return selected.filter(id => id !== runId);
      }

      // Ticking a third run replaces the oldest pick.
      return [...selected, runId].slice(-maxComparedRuns);
    });
  };

  const canCompare = selectedRunIds.length === maxComparedRuns;

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900 text-xs uppercase tracking-wide text-zinc-400">
            <tr>
              <th className="w-10 px-4 py-2.5">
                <span className="sr-only">Compare</span>
              </th>
              <th className="px-4 py-2.5 font-medium">Task</th>
              <th className="px-4 py-2.5 font-medium">Agent</th>
              <th className="px-4 py-2.5 font-medium">Outcome</th>
              <th className="px-4 py-2.5 text-right font-medium">Steps</th>
              <th className="px-4 py-2.5 text-right font-medium">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {runs.map(run => (
              <tr key={run.id} className="hover:bg-zinc-900/60">
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label={`Compare ${run.agent.name} on ${run.task.prompt}`}
                    checked={selectedRunIds.includes(run.id)}
                    onChange={() => toggleRun(run.id)}
                    className="size-4 accent-sky-500"
                  />
                </td>
                <td className="px-4 py-3">
                  <Link href={`/runs/${run.id}`} className="text-zinc-100 hover:text-sky-300">
                    {run.task.prompt}
                  </Link>
                </td>
                <td className="px-4 py-3 text-zinc-400">{run.agent.name}</td>
                <td className="px-4 py-3">
                  <OutcomeBadge outcome={run.outcome} reward={run.reward} />
                </td>
                <td className="px-4 py-3 text-right font-mono text-zinc-400">{run.steps.length}</td>
                <td className="px-4 py-3 text-right font-mono text-zinc-400">{formatSeconds(run.durationMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3">
        {canCompare ? (
          <Link
            href={`/compare?a=${selectedRunIds[0]}&b=${selectedRunIds[1]}`}
            className="rounded-md bg-sky-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-sky-600"
          >
            Compare 2 runs
          </Link>
        ) : (
          <span className="rounded-md bg-zinc-800 px-3 py-1.5 text-sm text-zinc-400">Compare 2 runs</span>
        )}
        <span className="text-xs text-zinc-400">{selectedRunIds.length} of 2 picked</span>
      </div>
    </div>
  );
}
