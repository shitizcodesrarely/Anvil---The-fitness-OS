import { cn } from "../../lib/cn";

/** A single labelled figure. Stat numbers use the display face so they align. */
export default function MetricCard({ label, value, unit, caption, className }) {
  return (
    <div className={cn("rounded-md border border-border bg-surface-elevated p-4", className)}>
      <div className="text-xs font-medium text-ink-faint">{label}</div>
      <div className="mt-1.5 flex items-baseline gap-1">
        <span className="font-display text-2xl font-semibold text-ink">{value}</span>
        {unit && <span className="text-sm text-ink-muted">{unit}</span>}
      </div>
      {caption && <div className="mt-1 text-xs text-ink-faint">{caption}</div>}
    </div>
  );
}
