"use client";

import { useEffect, useRef } from "react";
import type { AgentRun } from "@/lib/run-types";
import { scrollIntoViewWithinBox } from "@/lib/scroll";
import { describeAction, formatStepDelta } from "@/lib/format";
import { ActionIcon } from "./action-icon";
import { OutcomeBadge } from "./outcome-badge";

type Props = {
  run: AgentRun;
  currentIndex: number;
  onSelectStep: (index: number) => void;
};

// The run as a conversation: the task, every step with its thought and result, then the grade.
export function StepTranscript({ run, currentIndex, onSelectStep }: Props) {
  const currentStepRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (currentStepRef.current) {
      scrollIntoViewWithinBox(currentStepRef.current);
    }
  }, [currentIndex]);

  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-zinc-900 px-4 py-3 ring-1 ring-zinc-800">
        <div className="mb-1 text-xs font-medium text-zinc-400">Task</div>
        <p className="text-sm whitespace-pre-line text-zinc-100">{run.task.prompt}</p>
      </div>

      <ol aria-label="Steps" className="space-y-1">
        {run.steps.map((step, index) => {
          const isCurrent = index === currentIndex;
          const previousAtMs = index === 0 ? 0 : run.steps[index - 1].atMs;

          return (
            <li key={step.index} ref={isCurrent ? currentStepRef : undefined}>
              <button
                type="button"
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => onSelectStep(index)}
                className={`group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  isCurrent ? "bg-zinc-800 text-zinc-50" : "text-zinc-300 hover:bg-zinc-900"
                }`}
              >
                <span className="w-4 shrink-0 text-right font-mono text-xs text-zinc-400">{index + 1}</span>
                <ActionIcon type={step.action.type} />
                <span className="min-w-0 flex-1 truncate">{describeAction(step.action)}</span>
                <span className="shrink-0 font-mono text-xs text-zinc-400">{formatStepDelta(step.atMs - previousAtMs)}</span>
                {step.error ? (
                  <span className="shrink-0 text-xs text-rose-300" aria-label="Failed">
                    ✕
                  </span>
                ) : (
                  <span className="shrink-0 text-xs text-emerald-400" aria-label="Done">
                    ✓
                  </span>
                )}
              </button>

              {isCurrent && (step.thought || step.result || step.error) && (
                <div className="mt-1 mb-2 ml-9 space-y-2 border-l border-zinc-800 pl-3 text-sm">
                  {step.thought && <p className="text-zinc-300">{step.thought}</p>}
                  {step.result && (
                    <p className="font-mono text-xs text-zinc-400">
                      <span className="text-zinc-400">→ </span>
                      {step.result}
                    </p>
                  )}
                  {step.error && (
                    <p className="rounded-md bg-rose-500/10 px-3 py-2 text-rose-300 ring-1 ring-rose-500/30">{step.error}</p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="rounded-xl px-4 py-3 ring-1 ring-zinc-800">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-zinc-400">Grade</span>
          <OutcomeBadge outcome={run.outcome} reward={run.reward} />
        </div>
        {run.graderNote && <p className="mt-2 text-sm text-zinc-300">{run.graderNote}</p>}
      </div>
    </div>
  );
}
