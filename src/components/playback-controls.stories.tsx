import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { PlaybackControls } from "./playback-controls";

const meta = preview.meta({
  component: PlaybackControls,
  args: {
    stepCount: 5,
    isPlaying: false,
    onPrevious: fn(),
    onNext: fn(),
    onTogglePlayback: fn(),
  },
});

export const AtFirstStep = meta.story({
  args: { currentIndex: 0 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Previous step" })).toBeDisabled();
  },
});

export const InTheMiddle = meta.story({
  args: { currentIndex: 2 },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Next step" }));
    await userEvent.click(canvas.getByRole("button", { name: "Play" }));

    await expect(args.onNext).toHaveBeenCalledOnce();
    await expect(args.onTogglePlayback).toHaveBeenCalledOnce();
  },
});

export const Playing = meta.story({
  args: { currentIndex: 2, isPlaying: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Pause" })).toBeVisible();
  },
});

export const AtLastStep = meta.story({
  args: { currentIndex: 4 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Next step" })).toBeDisabled();
  },
});
