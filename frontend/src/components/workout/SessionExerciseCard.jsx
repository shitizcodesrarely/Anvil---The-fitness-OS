import { useEffect, useState } from "react";
import { ChevronUp, ChevronDown, X, Plus } from "lucide-react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import SetRow from "./SetRow";
import { getLastPerformance } from "../../lib/exercisesApi";

export default function SessionExerciseCard({
  exercise,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onRemove,
  onAddSet,
  onUpdateSet,
  onDeleteSet,
  onSetCompleted,
}) {
  const [previous, setPrevious] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getLastPerformance(exercise.exercise_id).then((p) => !cancelled && setPrevious(p));
    return () => {
      cancelled = true;
    };
  }, [exercise.exercise_id]);

  return (
    <Card>
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <h3 className="font-display text-base font-semibold text-ink">{exercise.name}</h3>
          <p className="text-xs text-ink-faint">
            {exercise.primary_muscle} · {exercise.equipment}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={isFirst}
            aria-label="Move exercise up"
            className="size-7 rounded-sm flex items-center justify-center text-ink-faint hover:text-ink disabled:opacity-30 disabled:hover:text-ink-faint transition-colors duration-150"
          >
            <ChevronUp className="size-4" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={isLast}
            aria-label="Move exercise down"
            className="size-7 rounded-sm flex items-center justify-center text-ink-faint hover:text-ink disabled:opacity-30 disabled:hover:text-ink-faint transition-colors duration-150"
          >
            <ChevronDown className="size-4" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove exercise"
            className="size-7 rounded-sm flex items-center justify-center text-ink-faint hover:text-danger transition-colors duration-150"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {previous?.sets?.length > 0 && (
        <p className="text-xs text-ink-faint mb-3">
          Last: {previous.sets.map((s) => `${Number(s.weight_kg)}×${s.reps}`).join(", ")}
        </p>
      )}

      {exercise.sets.length > 0 && (
        <div className="flex items-center gap-2 mb-1 mt-3">
          <span className="w-6 text-center text-[11px] text-ink-faint">#</span>
          <span className="w-16 text-center text-[11px] text-ink-faint">kg</span>
          <span className="w-14 text-center text-[11px] text-ink-faint">reps</span>
          <span className="w-14 text-center text-[11px] text-ink-faint">RPE</span>
        </div>
      )}

      <div>
        {exercise.sets.map((set, i) => (
          <SetRow
            key={set.id}
            set={set}
            previousSet={previous?.sets?.[i]}
            onUpdate={(patch) => {
              onUpdateSet(set.id, patch);
              if (patch.completed) onSetCompleted();
            }}
            onDelete={() => onDeleteSet(set.id)}
          />
        ))}
      </div>

      <Button variant="ghost" size="sm" icon={Plus} onClick={onAddSet} className="mt-2">
        Add set
      </Button>
    </Card>
  );
}
