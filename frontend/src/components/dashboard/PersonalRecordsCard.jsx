import { useNavigate } from "react-router-dom";
import { Trophy } from "lucide-react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { cn } from "../../lib/cn";

export default function PersonalRecordsCard({ records, className }) {
  const navigate = useNavigate();

  return (
    <Card className={cn(className)}>
      <Card.Header>
        <Card.Title>Personal records</Card.Title>
        <Card.Action>
          <button
            onClick={() => navigate("/analytics")}
            className="text-sm text-ink-muted hover:text-ink transition-colors duration-150"
          >
            View all
          </button>
        </Card.Action>
      </Card.Header>

      <div className="flex flex-col gap-3">
        {records.map((pr) => (
          <div key={pr.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Trophy className="size-4 text-ember shrink-0" strokeWidth={2} />
              <span className="text-sm text-ink truncate">{pr.exercise}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-display text-sm font-medium text-ink">{pr.value}</span>
              <Badge variant="ember">{pr.changeLabel}</Badge>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
