import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { ScreenWithAction } from "./screen-with-action";
import { runWithRejectedSave, successfulRun } from "./story-fixtures";

const meta = preview.meta({
  component: ScreenWithAction,
  args: { viewport: successfulRun.viewport },
  decorators: [
    Story => (
      <div className="max-w-3xl">
        <Story />
      </div>
    ),
  ],
});

export const Click = meta.story({ args: { step: successfulRun.steps[1] } });

export const Typing = meta.story({ args: { step: runWithRejectedSave.steps[4] } });

export const Answer = meta.story({ args: { step: successfulRun.steps[2] } });

export const NoScreenshot = meta.story({
  args: { step: { index: 0, atMs: 900, action: { type: "key", key: "Return" } } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No screenshot before this step")).toBeVisible();
  },
});

export const ToolCallWithPosition = meta.story({
  args: {
    step: {
      ...successfulRun.steps[0],
      action: { type: "tool", name: "computer", summary: "mouse move", x: 640, y: 400 },
    },
  },
});

