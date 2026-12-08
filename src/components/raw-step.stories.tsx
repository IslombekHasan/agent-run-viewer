import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { RawStep } from "./raw-step";
import { runWithRejectedSave } from "./story-fixtures";

const meta = preview.meta({ component: RawStep });

export const StepWithError = meta.story({ args: { step: runWithRejectedSave.steps[2] } });

export const CopyingTheJson = meta.story({
  args: { step: runWithRejectedSave.steps[0] },
  beforeEach() {
    const writeText = fn().mockResolvedValue(undefined);
    const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    return () => {
      if (originalClipboard) {
        Object.defineProperty(navigator, "clipboard", originalClipboard);
      } else {
        delete (navigator as { clipboard?: unknown }).clipboard;
      }
    };
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Copy JSON" }));

    await expect(navigator.clipboard.writeText).toHaveBeenCalledWith(JSON.stringify(runWithRejectedSave.steps[0], null, 2));
    await expect(canvas.getByRole("button", { name: "Copied" })).toBeVisible();
  },
});
