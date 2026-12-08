import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Filmstrip } from "./filmstrip";
import { hudTraceRun, runWithRejectedSave } from "./story-fixtures";

const meta = preview.meta({ component: Filmstrip, args: { onSelectStep: fn() } });

export const AtFirstStep = meta.story({ args: { run: runWithRejectedSave, currentIndex: 0 } });

export const AtAFailedStep = meta.story({ args: { run: hudTraceRun, currentIndex: 3 } });

export const SelectingAFrame = meta.story({
  args: { run: runWithRejectedSave, currentIndex: 0 },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Step 3:/ }));

    await expect(args.onSelectStep).toHaveBeenCalledWith(2);
  },
});
