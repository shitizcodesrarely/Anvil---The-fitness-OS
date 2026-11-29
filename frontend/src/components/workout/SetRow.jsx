import { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { cn } from "../../lib/cn";

function CellInput({ value, onCommit, placeholder, width = "w-16" }) {
  const [local, setLocal] = useState(value ?? "");

  return (
    <input
      type="number"
      inputMode="decimal"
      value={local}
      placeholder={placeholder}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={() => {
        const num = local === "" ? null : Number(local);
        if (num !== (value ?? null)) onCommit(num);
      }}
      className={cn(
        width,
        "h-9 rounded-sm bg-surface border border-border text-sm text-ink text-center font-display",
        "placeholder:text-ink-faint focus:outline-none focus:border-ember",
        "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
      )}
    />
  );
}

export default function SetRow({ set, previousSet, onUpdate, onDelete }) {
  const completed = !!set.completed_at;

  return (
    <div
      className={cn(
        "flex items-center gap-2 py-1.5",
        completed && "opacity-70",
      )}
    >
      <span className="w-6 text-center text-xs text-ink-faint font-display">{set.set_number}</span>

      <CellInput
        value={set.weight_kg !== null ? Number(set.weight_kg) : null}
        placeholder={previousSet ? String(Number(previousSet.weight_kg)) : "kg"}
        onCommit={(weightKg) => onUpdate({ weightKg })}
      />
      <CellInput
        value={set.reps}
        placeholder={previousSet ? String(previousSet.reps) : "reps"}
        onCommit={(reps) => onUpdate({ reps })}
        width="w-14"
      />
      <CellInput
        value={set.rpe !== null ? Number(set.rpe) : null}
        placeholder="RPE"
        onCommit={(rpe) => onUpdate({ rpe })}
        width="w-14"
      />

      <button
        type="button"
        onClick={() => onUpdate({ completed: !completed })}
        aria-label={completed ? "Mark set incomplete" : "Mark set complete"}
        className={cn(
          "size-8 rounded-sm border flex items-center justify-center shrink-0 transition-colors duration-150",
          completed
            ? "bg-success-muted border-transparent text-success"
            : "border-border text-ink-faint hover:text-ink hover:border-ink-faint",
        )}
      >
        <Check className="size-4" strokeWidth={2.5} />
      </button>

      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete set"
        className="size-8 rounded-sm flex items-center justify-center shrink-0 text-ink-faint hover:text-danger transition-colors duration-150"
      >
        <Trash2 className="size-4" strokeWidth={2} />
      </button>
    </div>
  );
}
