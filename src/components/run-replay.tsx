"use client";

import { useState } from "react";
import type { AgentRun } from "@/lib/run-types";
import { RunHeader } from "./run-header";
import { StepTranscript } from "./step-transcript";
import { PanelTabs } from "./panel-tabs";
import { ScreenWithAction } from "./screen-with-action";
import { Filmstrip } from "./filmstrip";
import { Scrubber } from "./scrubber";
import { PlaybackControls } from "./playback-controls";
import { RawStep } from "./raw-step";
import { RunInfo } from "./run-info";
import { useStepCursor } from "./use-step-cursor";

const panelTabs = [
  { id: "screen", label: "Screen" },
  { id: "step-json", label: "Step JSON" },
  { id: "run-info", label: "Run info" },
] as const;

type PanelTab = (typeof panelTabs)[number]["id"];

export function RunReplay({ run, initialStepIndex }: { run: AgentRun; initialStepIndex: number }) {
  const { currentIndex, goTo, isPlaying, togglePlayback } = useStepCursor(run.steps.length, initialStepIndex);
  const [selectedTab, setSelectedTab] = useState<PanelTab>("screen");
  const [linkCopied, setLinkCopied] = useState(false);
  const currentStep = run.steps[currentIndex];

  const copyStepLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <RunHeader run={run} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-label="Transcript" className="order-2 lg:order-1 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
          <StepTranscript run={run} currentIndex={currentIndex} onSelectStep={goTo} />
        </section>

        <section className="order-1 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40 lg:sticky lg:top-6 lg:order-2">
          <PanelTabs label="Run views" tabs={panelTabs} selectedTab={selectedTab} onSelectTab={setSelectedTab} />

          <div role="tabpanel" id={`panel-${selectedTab}`} aria-labelledby={`tab-${selectedTab}`}>
            {selectedTab === "screen" && (
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>
                    Step {currentIndex + 1} of {run.steps.length}
                  </span>
                  <button type="button" onClick={copyStepLink} className="rounded px-1.5 py-0.5 hover:bg-zinc-800 hover:text-zinc-100">
                    {linkCopied ? "Link copied" : "Copy link to step"}
                  </button>
                </div>
                <ScreenWithAction step={currentStep} viewport={run.viewport} />
                <Filmstrip run={run} currentIndex={currentIndex} onSelectStep={goTo} />
                <Scrubber steps={run.steps} durationMs={run.durationMs} currentIndex={currentIndex} onSelectStep={goTo} />
                <PlaybackControls
                  currentIndex={currentIndex}
                  stepCount={run.steps.length}
                  isPlaying={isPlaying}
                  onPrevious={() => goTo(currentIndex - 1)}
                  onNext={() => goTo(currentIndex + 1)}
                  onTogglePlayback={togglePlayback}
                />
              </div>
            )}
            {selectedTab === "step-json" && <RawStep step={currentStep} />}
            {selectedTab === "run-info" && <RunInfo run={run} />}
          </div>
        </section>
      </div>
    </div>
  );
}
