import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Timeline } from "./timeline";
import { runWithRejectedSave, successfulRun } from "./story-fixtures";

const meta = preview.meta({
  component: Timeline,
  args: { onSelectStep: fn() },
});

export const AtFirstStep = meta.story({
  args: { steps: successfulRun.steps, durationMs: successfulRun.durationMs, currentIndex: 0 },
});

export const WithFailedStep = meta.story({
  args: { steps: runWithRejectedSave.steps, durationMs: runWithRejectedSave.durationMs, currentIndex: 2 },
});

export const SelectingAStep = meta.story({
  args: { steps: runWithRejectedSave.steps, durationMs: runWithRejectedSave.durationMs, currentIndex: 0 },
  play: async ({ args, canvas, userEvent }) => {
    const stepTabs = canvas.getAllByRole("tab");
    await expect(stepTabs).toHaveLength(runWithRejectedSave.steps.length);

    await userEvent.click(stepTabs[4]);

    await expect(args.onSelectStep).toHaveBeenCalledWith(4);
  },
});
