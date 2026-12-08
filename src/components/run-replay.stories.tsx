import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { RunReplay } from "./run-replay";
import { hudTraceRun, runWithRejectedSave, successfulRun } from "./story-fixtures";

const meta = preview.meta({ component: RunReplay, args: { initialStepIndex: 0 } });

export const SuccessfulRun = meta.story({ args: { run: successfulRun } });

export const RunWithAFailedStep = meta.story({ args: { run: runWithRejectedSave, initialStepIndex: 2 } });

export const SteppingWithTheKeyboard = meta.story({
  args: { run: runWithRejectedSave },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(`Step 1 of ${runWithRejectedSave.steps.length}`)).toBeVisible();

    await userEvent.keyboard("{ArrowRight}{ArrowRight}");

    await expect(canvas.getByText(`Step 3 of ${runWithRejectedSave.steps.length}`)).toBeVisible();
    await expect(canvas.getByText("Save rejected: Title is required")).toBeVisible();
  },
});

export const ImportedHudTrace = meta.story({ args: { run: hudTraceRun, initialStepIndex: 3 } });

export const OpeningRunInfo = meta.story({
  args: { run: hudTraceRun },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Run info" }));

    await expect(canvas.getByRole("tabpanel")).toHaveTextContent(hudTraceRun.id);
  },
});
