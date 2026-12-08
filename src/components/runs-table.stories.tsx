import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { RunsTable } from "./runs-table";
import { allSampleRuns } from "./story-fixtures";

const meta = preview.meta({ component: RunsTable });

export const Default = meta.story({ args: { runs: allSampleRuns } });

export const Empty = meta.story({ args: { runs: [] } });

export const PickingTwoRunsToCompare = meta.story({
  args: { runs: allSampleRuns },
  play: async ({ canvas, userEvent }) => {
    const checkboxes = canvas.getAllByRole("checkbox");

    await userEvent.click(checkboxes[0]);
    await expect(canvas.queryByRole("link", { name: "Compare 2 runs" })).toBeNull();

    await userEvent.click(checkboxes[1]);

    const compareLink = canvas.getByRole("link", { name: "Compare 2 runs" });
    await expect(compareLink).toHaveAttribute("href", `/compare?a=${allSampleRuns[0].id}&b=${allSampleRuns[1].id}`);
  },
});
