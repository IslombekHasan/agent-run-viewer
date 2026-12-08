import preview from "../../.storybook/preview";
import { RunInfo } from "./run-info";
import { hudTraceRun, successfulRun } from "./story-fixtures";

const meta = preview.meta({ component: RunInfo });

export const SampleRun = meta.story({ args: { run: successfulRun } });

export const ImportedHudTrace = meta.story({ args: { run: hudTraceRun } });
