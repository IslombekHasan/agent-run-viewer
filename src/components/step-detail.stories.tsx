import preview from "../../.storybook/preview";
import { StepDetail } from "./step-detail";
import { runWithRejectedSave, successfulRun } from "./story-fixtures";

const meta = preview.meta({
  component: StepDetail,
  decorators: [
    Story => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
});

export const WithResult = meta.story({
  args: { step: successfulRun.steps[0], stepCount: successfulRun.steps.length },
});

export const WithError = meta.story({
  args: { step: runWithRejectedSave.steps[2], stepCount: runWithRejectedSave.steps.length },
});

export const WithoutThought = meta.story({
  args: { step: { ...successfulRun.steps[2], thought: undefined }, stepCount: successfulRun.steps.length },
});
