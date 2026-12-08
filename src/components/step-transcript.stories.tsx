import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { StepTranscript } from "./step-transcript";
import { runWithRejectedSave, successfulRun, wrongRowRun } from "./story-fixtures";

const meta = preview.meta({ component: StepTranscript, args: { onSelectStep: fn() } });

export const AtFirstStep = meta.story({ args: { run: successfulRun, currentIndex: 0 } });

export const AtAFailedStep = meta.story({
  args: { run: runWithRejectedSave, currentIndex: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Save rejected: Title is required")).toBeVisible();
    await expect(canvas.getByLabelText("Failed")).toBeVisible();
  },
});

export const FailedRun = meta.story({ args: { run: wrongRowRun, currentIndex: wrongRowRun.steps.length - 1 } });

export const SelectingAStep = meta.story({
  args: { run: runWithRejectedSave, currentIndex: 0 },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Type “Missing handrail”/ }));

    await expect(args.onSelectStep).toHaveBeenCalledWith(4);
  },
});
