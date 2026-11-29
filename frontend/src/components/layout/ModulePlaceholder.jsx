import Card from "../ui/Card";

export default function ModulePlaceholder({ icon: Icon, note }) {
  return (
    <Card className="flex flex-col items-center justify-center gap-3 py-20 text-center">
      <div className="size-11 rounded-sm bg-surface-elevated border border-border flex items-center justify-center">
        <Icon className="size-5 text-ink-faint" strokeWidth={2} />
      </div>
      <p className="text-sm text-ink-muted max-w-xs">
        {note ?? "This module hasn't been built yet."}
      </p>
    </Card>
  );
}
