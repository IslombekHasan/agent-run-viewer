import preview from "../../.storybook/preview";
import { OutcomeBadge } from "./outcome-badge";

const meta = preview.meta({ component: OutcomeBadge });

export const Success = meta.story({ args: { outcome: "success", reward: 1 } });

export const Failure = meta.story({ args: { outcome: "failure", reward: 0 } });

export const PartialCredit = meta.story({ args: { outcome: "failure", reward: 0.6 } });
