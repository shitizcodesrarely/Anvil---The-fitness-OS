import { Link } from "react-router-dom";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { formatShortDate } from "../../lib/date";

const num = (n) => Number(n).toLocaleString(undefined, { maximumFractionDigits: 1 });
const signed = (n) => `${n > 0 ? "+" : n < 0 ? "-" : ""}${num(Math.abs(n))}`;
const cell = (n) => (n === null || n === undefined ? "—" : num(n));

function Delta({ value, label }) {
  if (value === 0) return <Badge variant="neutral" icon={Minus}>Same {label}</Badge>;
  return value > 0 ? (
    <Badge variant="success" icon={TrendingUp}>{signed(value)} kg {label}</Badge>
  ) : (
    <Badge variant="steel" icon={TrendingDown}>{signed(value)} kg {label}</Badge>
  );
}

export default function ExerciseResultCard({ exercise }) {
  const { previous, comparison } = exercise;

  return (
    <Card>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <Link
            to={`/library/${exercise.exerciseId}`}
            className="font-display text-base font-semibold text-ink hover:text-ember transition-colors duration-150"
          >
            {exercise.name}
          </Link>
          <p className="text-xs text-ink-faint mt-0.5">
            {exercise.primaryMuscle} · {exercise.equipment}
          </p>
        </div>
        {!previous && <Badge variant="steel" className="shrink-0">First time</Badge>}
      </div>

      <div className="grid grid-cols-[2rem_1fr_1fr_1fr] gap-x-3 gap-y-1.5 text-sm max-w-xs">
        <span className="text-[11px] text-ink-faint">#</span>
        <span className="text-[11px] text-ink-faint">kg</span>
        <span className="text-[11px] text-ink-faint">reps</span>
        <span className="text-[11px] text-ink-faint">RPE</span>
        {exercise.sets.map((s) => (
          <div key={s.setNumber} className="contents font-display text-ink">
            <span className="text-ink-faint">{s.setNumber}</span>
            <span>{cell(s.weightKg)}</span>
            <span>{cell(s.reps)}</span>
            <span>{cell(s.rpe)}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-ink-faint font-display mt-4">
        Volume {num(exercise.volumeKg)} kg · Est. 1RM {num(exercise.bestOneRepMax)} kg
      </p>

      {previous && comparison && (
        <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink-muted">
              vs {formatShortDate(previous.date)} ({previous.sessionName})
            </span>
            <Delta value={comparison.volumeDeltaKg} label="volume" />
            <Delta value={comparison.oneRepMaxDeltaKg} label="1RM" />
          </div>
          <p className="text-xs text-ink-faint font-display">
            Previous: {previous.sets.filter((s) => s.weightKg && s.reps).map((s) => `${num(s.weightKg)}×${s.reps}`).join(", ")}
          </p>
        </div>
      )}
    </Card>
  );
}
