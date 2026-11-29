import { useNavigate } from "react-router-dom";
import Card from "../ui/Card";
import { cn } from "../../lib/cn";

export default function MuscleVolumeCard({ muscles, className }) {
  const navigate = useNavigate();
  const maxSets = Math.max(...muscles.map((m) => m.setCount));

  return (
    <Card className={cn(className)}>
      <Card.Header>
        <Card.Title>Muscle volume — this week</Card.Title>
        <Card.Action>
          <button
            onClick={() => navigate("/analytics")}
            className="text-sm text-ink-muted hover:text-ink transition-colors duration-150"
          >
            Full breakdown
          </button>
        </Card.Action>
      </Card.Header>

      <div className="flex flex-col gap-3">
        {muscles.map((m) => (
          <div key={m.muscle} className="flex items-center gap-3">
            <span className="w-20 shrink-0 text-sm text-ink-muted">{m.muscle}</span>
            <div className="flex-1 h-2 rounded-full bg-surface-elevated overflow-hidden">
              <div
                className="h-full rounded-full bg-ember"
                style={{ width: `${(m.setCount / maxSets) * 100}%` }}
              />
            </div>
            <span className="w-16 shrink-0 text-right text-xs text-ink-faint font-display">
              {m.setCount} sets
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
