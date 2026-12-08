import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { PanelTabs } from "./panel-tabs";

const tabs = [
  { id: "screen", label: "Screen" },
  { id: "step-json", label: "Step JSON" },
  { id: "run-info", label: "Run info" },
];

const meta = preview.meta({ component: PanelTabs, args: { label: "Run views", tabs, onSelectTab: fn() } });

export const FirstTabSelected = meta.story({ args: { selectedTab: "screen" } });

export const SelectingATab = meta.story({
  args: { selectedTab: "screen" },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("tab", { name: "Screen" })).toHaveAttribute("aria-selected", "true");

    await userEvent.click(canvas.getByRole("tab", { name: "Run info" }));

    await expect(args.onSelectTab).toHaveBeenCalledWith("run-info");
  },
});
