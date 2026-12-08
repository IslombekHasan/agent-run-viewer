"use client";

import Link from "next/link";
import type { AgentRun } from "@/lib/run-types";
import { OutcomeBadge } from "./outcome-badge";
import { ScreenWithAction } from "./screen-with-action";
import { StepDetail } from "./step-detail";
import { Timeline } from "./timeline";
import { PlaybackControls } from "./playback-controls";
import { useStepCursor } from "./use-step-cursor";

// The first step where the two agents did something different, which is usually where one goes wrong.
function findFirstDifferentStepIndex(first: AgentRun, second: AgentRun): number | undefined {
  const sharedStepCount = Math.min(first.steps.length, second.steps.length);

  for (let index = 0; index < sharedStepCount; index++) {
    // Compares the whole action, since two clicks on buttons with the same label can hit different rows.
    const actionsDiffer = JSON.stringify(first.steps[index].action) !== JSON.stringify(second.steps[index].action);
    if (actionsDiffer) {
      return index;
    }
  }

  const oneRunHasMoreSteps = first.steps.length !== second.steps.length;
  return oneRunHasMoreSteps ? sharedStepCount : undefined;
}

function ComparedRun({ run, stepIndex, onSelectStep }: { run: AgentRun; stepIndex: number; onSelectStep: (index: number) => void }) {
  const lastStepIndex = run.steps.length - 1;
  const shownStepIndex = Math.min(stepIndex, lastStepIndex);
  const runHasEnded = stepIndex > lastStepIndex;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Link href={`/runs/${run.id}`} className="font-medium text-zinc-100 hover:text-sky-300">
          {run.agent.name} <span className="font-mono text-xs text-zinc-400">{run.agent.model}</span>
        </Link>
        <OutcomeBadge outcome={run.outcome} reward={run.reward} />
      </div>

      <div className={runHasEnded ? "opacity-50" : undefined}>
        <ScreenWithAction step={run.steps[shownStepIndex]} viewport={run.viewport} />
      </div>
      <Timeline steps={run.steps} durationMs={run.durationMs} currentIndex={shownStepIndex} onSelectStep={onSelectStep} />

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
        {runHasEnded ? (
          <p className="text-sm text-zinc-400">This run finished after {run.steps.length} steps.</p>
        ) : (
          <StepDetail step={run.steps[shownStepIndex]} stepCount={run.steps.length} />
        )}
      </div>
      {run.graderNote && <p className="text-sm text-zinc-400">Grader: {run.graderNote}</p>}
    </section>
  );
}

export function CompareRuns({ first, second, initialStepIndex }: { first: AgentRun; second: AgentRun; initialStepIndex: number }) {
  const longestStepCount = Math.max(first.steps.length, second.steps.length);
  const { currentIndex, goTo, isPlaying, togglePlayback } = useStepCursor(longestStepCount, initialStepIndex);
  const firstDifferentStepIndex = findFirstDifferentStepIndex(first, second);
  const comparesDifferentTasks = first.task.id !== second.task.id;

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <h1 className="text-xl font-semibold text-zinc-50">{first.task.prompt}</h1>
        {comparesDifferentTasks && (
          <p className="text-sm text-amber-300">These runs are for different tasks, so the steps won&apos;t line up.</p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <PlaybackControls
            currentIndex={currentIndex}
            stepCount={longestStepCount}
            isPlaying={isPlaying}
            onPrevious={() => goTo(currentIndex - 1)}
            onNext={() => goTo(currentIndex + 1)}
            onTogglePlayback={togglePlayback}
          />
          {firstDifferentStepIndex !== undefined && (
            <button
              type="button"
              onClick={() => goTo(firstDifferentStepIndex)}
              className="rounded-md bg-amber-500/15 px-3 py-1.5 text-sm text-amber-200 ring-1 ring-amber-500/30 hover:bg-amber-500/25"
            >
              Jump to first difference (step {firstDifferentStepIndex + 1})
            </button>
          )}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <ComparedRun run={first} stepIndex={currentIndex} onSelectStep={goTo} />
        <ComparedRun run={second} stepIndex={currentIndex} onSelectStep={goTo} />
      </div>
    </div>
  );
}
