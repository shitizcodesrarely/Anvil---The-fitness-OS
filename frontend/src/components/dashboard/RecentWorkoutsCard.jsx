import { useNavigate } from "react-router-dom";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { formatShortDate } from "../../lib/date";
import { cn } from "../../lib/cn";

export default function RecentWorkoutsCard({ workouts, className }) {
  const navigate = useNavigate();

  return (
    <Card className={cn(className)}>
      <Card.Header>
        <Card.Title>Recent workouts</Card.Title>
        <Card.Action>
          <button
            onClick={() => navigate("/history")}
            className="text-sm text-ink-muted hover:text-ink transition-colors duration-150"
          >
            View all
          </button>
        </Card.Action>
      </Card.Header>

      <div className="flex flex-col gap-3">
        {workouts.map((w) => (
          <div key={w.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm text-ink truncate">{w.name}</div>
              <div className="text-xs text-ink-faint">
                {formatShortDate(w.date)} · {w.durationMinutes} min · {w.volumeKg.toLocaleString()} kg
              </div>
            </div>
            {w.prCount > 0 && (
              <Badge variant="ember" className="shrink-0">
                {w.prCount} PR{w.prCount > 1 ? "s" : ""}
              </Badge>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
