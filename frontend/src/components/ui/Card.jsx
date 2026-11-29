import { cn } from "../../lib/cn";

/**
 * Base surface container. Compose with Card.Header / Card.Title /
 * Card.Action for the common "title + one action" card header pattern
 * used across the dashboard, history and analytics modules.
 */
function Card({ children, className, elevated = false, interactive = false, ...props }) {
  return (
    <div
      className={cn(
        "rounded-md border border-border p-5",
        elevated ? "bg-surface-elevated" : "bg-surface",
        interactive &&
          "transition-colors duration-150 ease-out hover:border-ink-faint cursor-pointer",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function CardHeader({ children, className }) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)}>
      {children}
    </div>
  );
}

function CardTitle({ children, className }) {
  return (
    <h3 className={cn("text-sm font-medium text-ink", className)}>
      {children}
    </h3>
  );
}

function CardAction({ children, className }) {
  return <div className={cn("flex items-center gap-2", className)}>{children}</div>;
}

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Action = CardAction;

export default Card;
