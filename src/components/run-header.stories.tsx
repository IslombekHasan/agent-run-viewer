import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { RunHeader } from "./run-header";
import { hudTraceRun, runWithRejectedSave, wrongRowRun } from "./story-fixtures";

const meta = preview.meta({ component: RunHeader });

export const SuccessfulRun = meta.story({ args: { run: runWithRejectedSave } });

export const FailedRun = meta.story({ args: { run: wrongRowRun } });

export const ImportedHudTrace = meta.story({
  args: { run: hudTraceRun },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("HUD trace")).toBeVisible();
    await expect(canvas.getByText("Scripted")).toBeVisible();
    await expect(canvas.getByText("· 1 error")).toBeVisible();
  },
});
