import Button from "./Button";

/**
 * Icon + one sentence + one action. The mascot slots in here once it exists.
 */
export default function EmptyState({ icon: Icon, message, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="size-11 rounded-sm bg-surface-elevated border border-border flex items-center justify-center">
        <Icon className="size-5 text-ink-faint" strokeWidth={2} />
      </div>
      <p className="text-sm text-ink-muted max-w-xs">{message}</p>
      {actionLabel && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
