import { Timer, Plus, X } from "lucide-react";

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function RestTimerBar({ secondsLeft, onAddTime, onSkip }) {
  return (
    <div className="fixed bottom-16 md:bottom-4 inset-x-0 z-20 flex justify-center px-4">
      <div className="flex items-center gap-3 bg-surface-elevated border border-border rounded-lg shadow-md px-4 h-12">
        <Timer className="size-4 text-ember" strokeWidth={2} />
        <span className="font-display text-sm font-semibold text-ink tabular-nums w-10">
          {formatTime(secondsLeft)}
        </span>
        <button
          type="button"
          onClick={() => onAddTime(30)}
          className="text-xs font-medium text-ink-muted hover:text-ink flex items-center gap-0.5 transition-colors duration-150"
        >
          <Plus className="size-3" /> 30s
        </button>
        <button
          type="button"
          onClick={onSkip}
          aria-label="Skip rest"
          className="text-ink-faint hover:text-ink transition-colors duration-150"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
