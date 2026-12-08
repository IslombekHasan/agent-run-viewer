import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { AgentRun } from "./run-types";

const runsDirectory = join(process.cwd(), "data/runs");

export async function loadAllRuns(): Promise<AgentRun[]> {
  const fileNames = await readdir(runsDirectory);
  const runFileNames = fileNames.filter(name => name.endsWith(".json"));

  const runs: AgentRun[] = [];
  for (const fileName of runFileNames) {
    const text = await readFile(join(runsDirectory, fileName), "utf8");
    runs.push(JSON.parse(text) as AgentRun);
  }

  runs.sort((first, second) => first.startedAt.localeCompare(second.startedAt));
  return runs;
}

export async function loadRun(runId: string): Promise<AgentRun | undefined> {
  const runs = await loadAllRuns();
  return runs.find(run => run.id === runId);
}
