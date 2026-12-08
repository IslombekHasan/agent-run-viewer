type Props = {
  currentIndex: number;
  stepCount: number;
  isPlaying: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onTogglePlayback: () => void;
};

const buttonClass =
  "rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-zinc-900";

export function PlaybackControls({ currentIndex, stepCount, isPlaying, onPrevious, onNext, onTogglePlayback }: Props) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={buttonClass} onClick={onPrevious} disabled={currentIndex === 0} aria-label="Previous step">
        ←
      </button>
      <button type="button" className={`${buttonClass} min-w-20`} onClick={onTogglePlayback}>
        {isPlaying ? "Pause" : "Play"}
      </button>
      <button type="button" className={buttonClass} onClick={onNext} disabled={currentIndex === stepCount - 1} aria-label="Next step">
        →
      </button>
      <span className="ml-2 text-xs text-zinc-400">← → to step · Space to play</span>
    </div>
  );
}
