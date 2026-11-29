import { cn } from "../../lib/cn";

/**
 * items: [{ value, label, icon? }]
 */
export default function Tabs({ items, value, onChange, className }) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 p-1 bg-surface border border-border rounded-sm",
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.value === value;
        const Icon = item.icon;
        return (
          <button
            key={item.value}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 h-8 rounded-xs text-sm font-medium",
              "transition-colors duration-150 ease-out",
              isActive
                ? "bg-surface-elevated text-ink"
                : "text-ink-muted hover:text-ink",
            )}
          >
            {Icon && <Icon className="size-4" strokeWidth={2} />}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
