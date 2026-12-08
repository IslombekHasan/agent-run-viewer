"use client";

import { useEffect, useRef } from "react";
import type { AgentRun } from "@/lib/run-types";
import { scrollIntoViewWithinBox } from "@/lib/scroll";
import { describeAction } from "@/lib/format";

type Props = {
  run: AgentRun;
  currentIndex: number;
  onSelectStep: (index: number) => void;
};

// A thumbnail of the screen before every step, to spot where the run changed course.
export function Filmstrip({ run, currentIndex, onSelectStep }: Props) {
  const currentFrameRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (currentFrameRef.current) {
      scrollIntoViewWithinBox(currentFrameRef.current);
    }
  }, [currentIndex]);

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]" aria-label="Screens">
      {run.steps.map((step, index) => {
        const isCurrent = index === currentIndex;

        return (
          <button
            key={step.index}
            ref={isCurrent ? currentFrameRef : undefined}
            type="button"
            aria-label={`Step ${index + 1}: ${describeAction(step.action)}`}
            aria-current={isCurrent ? "step" : undefined}
            onClick={() => onSelectStep(index)}
            className={`relative w-24 shrink-0 overflow-hidden rounded-md bg-zinc-900 ring-1 transition hover:-translate-y-0.5 ${
              isCurrent ? "ring-2 ring-sky-400" : "ring-zinc-800 hover:ring-zinc-600"
            }`}
            style={{ aspectRatio: `${run.viewport.width} / ${run.viewport.height}` }}
          >
            {step.screenshot && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={step.screenshot} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
            )}
            <span className="absolute bottom-0.5 left-0.5 rounded bg-zinc-950/85 px-1 font-mono text-[10px] text-zinc-200">
              {index + 1}
            </span>
            {step.error && <span className="absolute inset-x-0 top-0 h-1 bg-rose-500" />}
          </button>
        );
      })}
    </div>
  );
}
