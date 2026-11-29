import { cn } from "../../lib/cn";

const VARIANTS = {
  neutral: "bg-surface-elevated text-ink-muted border-border",
  ember: "bg-ember-muted text-ember border-transparent",
  steel: "bg-steel-muted text-steel border-transparent",
  success: "bg-success-muted text-success border-transparent",
  warning: "bg-warning-muted text-warning border-transparent",
  danger: "bg-danger-muted text-danger border-transparent",
};

export default function Badge({ children, variant = "neutral", icon: Icon, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 h-6 px-2 rounded-xs border text-xs font-medium",
        VARIANTS[variant],
        className,
      )}
    >
      {Icon && <Icon className="size-3" strokeWidth={2.5} />}
      {children}
    </span>
  );
}
