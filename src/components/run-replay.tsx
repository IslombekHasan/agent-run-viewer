"use client";

import { useEffect, useRef } from "react";
import type { AgentRun } from "@/lib/run-types";
import { colorClassByActionType, describeAction } from "@/lib/format";
import { OutcomeBadge } from "./outcome-badge";
import { ScreenWithAction } from "./screen-with-action";
import { StepDetail } from "./step-detail";
import { Timeline } from "./timeline";
import { PlaybackControls } from "./playback-controls";
import { useStepCursor } from "./use-step-cursor";

export function RunReplay({ run, initialStepIndex }: { run: AgentRun; initialStepIndex: number }) {
  const { currentIndex, goTo, isPlaying, togglePlayback } = useStepCursor(run.steps.length, initialStepIndex);
  const currentStep = run.steps[currentIndex];
  const currentStepRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    currentStepRef.current?.scrollIntoView({ block: "nearest" });
  }, [currentIndex]);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-400">
            {run.agent.name} · <span className="font-mono">{run.agent.model}</span>
          </p>
          <h1 className="mt-1 text-xl font-semibold text-zinc-50">{run.task.prompt}</h1>
          {run.graderNote && <p className="mt-1 text-sm text-zinc-400">Grader: {run.graderNote}</p>}
        </div>
        <OutcomeBadge outcome={run.outcome} reward={run.reward} />
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          <ScreenWithAction step={currentStep} viewport={run.viewport} />
          <Timeline steps={run.steps} durationMs={run.durationMs} currentIndex={currentIndex} onSelectStep={goTo} />
          <PlaybackControls
            currentIndex={currentIndex}
            stepCount={run.steps.length}
            isPlaying={isPlaying}
            onPrevious={() => goTo(currentIndex - 1)}
            onNext={() => goTo(currentIndex + 1)}
            onTogglePlayback={togglePlayback}
          />
        </div>

        <aside className="space-y-4">
          <section className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
            <StepDetail step={currentStep} stepCount={run.steps.length} />
          </section>

          <ol className="max-h-80 space-y-1 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-900/60 p-2">
            {run.steps.map((step, index) => {
              const isCurrent = index === currentIndex;

              return (
                <li key={step.index} ref={isCurrent ? currentStepRef : undefined}>
                  <button
                    type="button"
                    onClick={() => goTo(index)}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${
                      isCurrent ? "bg-zinc-800 text-zinc-50" : "text-zinc-400 hover:bg-zinc-800/50"
                    }`}
                  >
                    <span className="w-5 shrink-0 text-right font-mono text-xs text-zinc-400">{index + 1}</span>
                    <span className={`size-2 shrink-0 rounded-full ${colorClassByActionType[step.action.type]}`} />
                    <span className="truncate">{describeAction(step.action)}</span>
                    {step.error && <span className="ml-auto text-xs text-rose-400">error</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
