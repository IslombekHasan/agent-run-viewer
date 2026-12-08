import preview from "../../.storybook/preview";
import { ActionIcon } from "./action-icon";

const meta = preview.meta({ component: ActionIcon, args: { className: "size-8" } });

export const Click = meta.story({ args: { type: "click" } });

export const Type = meta.story({ args: { type: "type" } });

export const Scroll = meta.story({ args: { type: "scroll" } });

export const Answer = meta.story({ args: { type: "answer" } });

export const OtherTool = meta.story({ args: { type: "tool" } });
