"use client";

import type { RunStep } from "@/lib/run-types";
import { colorClassByActionType, describeAction, formatSeconds } from "@/lib/format";

type Props = {
  steps: RunStep[];
  durationMs: number;
  currentIndex: number;
  onSelectStep: (index: number) => void;
};

// Each step gets a width proportional to how long the agent took on it.
export function Timeline({ steps, durationMs, currentIndex, onSelectStep }: Props) {
  return (
    <div>
      <div className="flex h-9 w-full gap-0.5 overflow-hidden rounded-md" role="tablist" aria-label="Run steps">
        {steps.map((step, index) => {
          const previousAtMs = index === 0 ? 0 : steps[index - 1].atMs;
          const stepDurationMs = step.atMs - previousAtMs;
          const isCurrent = index === currentIndex;
          const isPast = index < currentIndex;

          return (
            <button
              key={step.index}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              title={`Step ${index + 1}: ${describeAction(step.action)} (${formatSeconds(stepDurationMs)})`}
              onClick={() => onSelectStep(index)}
              className={`relative min-w-2 transition-opacity ${colorClassByActionType[step.action.type]} ${
                isCurrent ? "opacity-100 ring-2 ring-inset ring-white" : isPast ? "opacity-70" : "opacity-35 hover:opacity-60"
              }`}
              style={{ flexGrow: stepDurationMs }}
            >
              {step.error && <span className="absolute inset-x-0 top-0 h-1.5 bg-rose-500" />}
            </button>
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-xs text-zinc-400">
        <span>0.0s</span>
        <span>{formatSeconds(durationMs)}</span>
      </div>
    </div>
  );
}
