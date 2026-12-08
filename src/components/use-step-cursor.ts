"use client";

import { useEffect, useState } from "react";

const playbackStepMs = 1200;

// Current step, playback and arrow-key navigation, kept in the URL so a step can be linked.
export function useStepCursor(stepCount: number, initialIndex: number) {
  const lastIndex = stepCount - 1;
  const [currentIndex, setCurrentIndex] = useState(Math.min(Math.max(initialIndex, 0), lastIndex));
  const [isPlaying, setIsPlaying] = useState(false);

  const goTo = (index: number) => setCurrentIndex(Math.min(Math.max(index, 0), lastIndex));

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("step", String(currentIndex + 1));
    window.history.replaceState(null, "", url);
  }, [currentIndex]);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const timer = window.setTimeout(() => {
      const nextIndex = Math.min(currentIndex + 1, lastIndex);
      setCurrentIndex(nextIndex);

      const playbackReachedLastStep = nextIndex === lastIndex;
      if (playbackReachedLastStep) {
        setIsPlaying(false);
      }
    }, playbackStepMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, currentIndex, lastIndex]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isTypingInField = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
      if (isTypingInField) {
        return;
      }

      if (event.key === "ArrowRight") {
        setCurrentIndex(index => Math.min(index + 1, lastIndex));
      } else if (event.key === "ArrowLeft") {
        setCurrentIndex(index => Math.max(index - 1, 0));
      } else if (event.key === " ") {
        event.preventDefault();
        setIsPlaying(playing => !playing);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lastIndex]);

  const togglePlayback = () => {
    const isAtEnd = currentIndex >= lastIndex;
    if (!isPlaying && isAtEnd) {
      setCurrentIndex(0);
    }

    setIsPlaying(playing => !playing);
  };

  return { currentIndex, goTo, isPlaying, togglePlayback };
}
