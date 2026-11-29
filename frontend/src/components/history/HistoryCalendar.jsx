import { ChevronLeft, ChevronRight } from "lucide-react";
import Card from "../ui/Card";
import { cn } from "../../lib/cn";
import { localDateKey, monthLabel } from "../../lib/date";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Monday-first month grid. `sessionsByDay` maps local YYYY-MM-DD to that day's workouts. */
export default function HistoryCalendar({ month, sessionsByDay, selectedKey, onSelect, onPrev, onNext }) {
  const year = month.getFullYear();
  const m = month.getMonth();
  const leading = (new Date(year, m, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const todayKey = localDateKey(new Date());
  const label = monthLabel(month);

  const cells = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-base font-semibold text-ink">{label}</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous month"
            className="size-8 rounded-sm flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-elevated transition-colors duration-150"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next month"
            className="size-8 rounded-sm flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-elevated transition-colors duration-150"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-[11px] font-medium text-ink-faint py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} />;
          const key = localDateKey(new Date(year, m, day));
          const count = sessionsByDay.get(key)?.length ?? 0;
          const selected = key === selectedKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-pressed={selected}
              aria-label={`${day} ${label}${count ? `, ${count} ${count === 1 ? "workout" : "workouts"}` : ""}`}
              className={cn(
                "relative h-11 sm:h-14 rounded-sm border flex flex-col items-center justify-center gap-1 text-sm transition-colors duration-150",
                selected
                  ? "border-ember bg-ember-muted text-ink"
                  : count
                    ? "border-border bg-surface-elevated text-ink hover:border-ink-faint"
                    : "border-transparent text-ink-muted hover:bg-surface-elevated",
                key === todayKey && !selected && "border-ink-faint",
              )}
            >
              <span className="font-display">{day}</span>
              {count > 0 && (
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: Math.min(count, 3) }, (_, d) => (
                    <span key={d} className="size-1.5 rounded-full bg-ember" />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
