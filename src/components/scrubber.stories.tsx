import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Scrubber } from "./scrubber";
import { hudTraceRun, runWithRejectedSave } from "./story-fixtures";

const meta = preview.meta({ component: Scrubber, args: { onSelectStep: fn() } });

export const AtFirstStep = meta.story({
  args: { steps: runWithRejectedSave.steps, durationMs: runWithRejectedSave.durationMs, currentIndex: 0 },
});

export const AtAFailedStep = meta.story({
  args: { steps: hudTraceRun.steps, durationMs: hudTraceRun.durationMs, currentIndex: 3 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { current: "step" })).toHaveAccessibleName(/^Step 4 at/);
  },
});

export const SelectingAStep = meta.story({
  args: { steps: runWithRejectedSave.steps, durationMs: runWithRejectedSave.durationMs, currentIndex: 0 },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Step 6 at/ }));

    await expect(args.onSelectStep).toHaveBeenCalledWith(5);
  },
});
