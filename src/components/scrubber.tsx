"use client";

import type { MouseEvent } from "react";
import type { RunStep } from "@/lib/run-types";
import { colorClassByActionType, describeAction, formatClock } from "@/lib/format";

type Props = {
  steps: RunStep[];
  durationMs: number;
  currentIndex: number;
  onSelectStep: (index: number) => void;
};

// A playback track on real time: one mark per step where it happened, the run so far filled in.
export function Scrubber({ steps, durationMs, currentIndex, onSelectStep }: Props) {
  const totalMs = Math.max(durationMs, steps.at(-1)?.atMs ?? 0, 1);
  const percentAt = (ms: number) => (ms / totalMs) * 100;
  const currentAtMs = steps[currentIndex]?.atMs ?? 0;

  // A click between marks jumps to the step nearest in time.
  const selectNearestStep = (event: MouseEvent<HTMLDivElement>) => {
    const track = event.currentTarget.getBoundingClientRect();
    const clickedMs = ((event.clientX - track.left) / track.width) * totalMs;
    const distances = steps.map(step => Math.abs(step.atMs - clickedMs));
    onSelectStep(distances.indexOf(Math.min(...distances)));
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-8 flex-1 cursor-pointer" onClick={selectNearestStep}>
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-zinc-800" />
        <div
          className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-sky-500/70 transition-[width]"
          style={{ width: `${percentAt(currentAtMs)}%` }}
        />
        {steps.map((step, index) => {
          const isCurrent = index === currentIndex;

          return (
            <button
              key={step.index}
              type="button"
              aria-label={`Step ${index + 1} at ${formatClock(step.atMs)}: ${describeAction(step.action)}`}
              aria-current={isCurrent ? "step" : undefined}
              onClick={event => {
                event.stopPropagation();
                onSelectStep(index);
              }}
              className="group absolute top-1/2 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ left: `${percentAt(step.atMs)}%` }}
            >
              <span
                className={`block rounded-full transition-transform group-hover:scale-125 ${
                  step.error ? "bg-rose-500" : colorClassByActionType[step.action.type]
                } ${isCurrent ? "size-3.5 ring-2 ring-white" : "size-2"}`}
              />
            </button>
          );
        })}
      </div>
      <span className="shrink-0 font-mono text-xs text-zinc-400">
        {formatClock(currentAtMs)} / {formatClock(totalMs)}
      </span>
    </div>
  );
}
