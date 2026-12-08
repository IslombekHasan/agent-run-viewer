import type { AgentRun } from "@/lib/run-types";
import resolveTileByAgentA from "../../data/runs/a-resolve-tile.json";
import resolveTileByAgentB from "../../data/runs/b-resolve-tile.json";
import addHandrailByAgentB from "../../data/runs/b-add-handrail.json";
import countLevel3ByAgentA from "../../data/runs/a-count-level-3.json";
import docsSearchByHudAgentC from "../../data/runs/hud-61344bdc4f3a.json";

// Sample runs from data/runs, for stories. Regenerate them with `npm run sample-data` and `npm run hud-sample-data`.
export const successfulRun = resolveTileByAgentA as AgentRun;
export const wrongRowRun = resolveTileByAgentB as AgentRun;
export const runWithRejectedSave = addHandrailByAgentB as AgentRun;
export const miscountRun = countLevel3ByAgentA as AgentRun;
// Imported from a scripted HUD trace; step 4 is a zoom the display rejects.
export const hudTraceRun = docsSearchByHudAgentC as AgentRun;

export const allSampleRuns = [successfulRun, wrongRowRun, runWithRejectedSave, miscountRun];
