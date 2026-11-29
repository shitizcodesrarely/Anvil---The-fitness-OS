import { cn } from "../../lib/cn";

export default function PageHeader({ title, description, action, className }) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 px-5 md:px-8 h-16 md:h-20 border-b border-border",
        className,
      )}
    >
      <div className="flex flex-col justify-center">
        <h1 className="font-display text-lg md:text-xl font-semibold text-ink">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-ink-muted mt-0.5">{description}</p>
        )}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0 pt-3">{action}</div>}
    </div>
  );
}
