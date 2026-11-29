import { useId } from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/cn";

export default function Checkbox({ label, checked, onChange, className }) {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className={cn("inline-flex items-center gap-2 cursor-pointer select-none", className)}
    >
      <span className="relative inline-flex items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className={cn(
            "size-4 rounded-xs border flex items-center justify-center",
            "transition-colors duration-150 ease-out",
            "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ember peer-focus-visible:outline-offset-2",
            checked
              ? "bg-ember border-ember"
              : "bg-surface border-border",
          )}
        >
          {checked && <Check className="size-3 text-bg" strokeWidth={3} />}
        </span>
      </span>
      {label && <span className="text-sm text-ink">{label}</span>}
    </label>
  );
}
