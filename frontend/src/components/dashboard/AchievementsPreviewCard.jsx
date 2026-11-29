import { useNavigate } from "react-router-dom";
import { Trophy, Lock } from "lucide-react";
import Card from "../ui/Card";
import { cn } from "../../lib/cn";

export default function AchievementsPreviewCard({ achievements, className }) {
  const navigate = useNavigate();

  return (
    <Card className={cn(className)}>
      <Card.Header>
        <Card.Title>Achievements</Card.Title>
        <Card.Action>
          <button
            onClick={() => navigate("/achievements")}
            className="text-sm text-ink-muted hover:text-ink transition-colors duration-150"
          >
            View all
          </button>
        </Card.Action>
      </Card.Header>

      <div className="flex flex-col gap-3">
        {achievements.map((a) => (
          <div key={a.id} className="flex items-center gap-3">
            <div
              className={cn(
                "size-8 rounded-sm flex items-center justify-center shrink-0",
                a.unlocked ? "bg-ember-muted" : "bg-surface-elevated border border-border",
              )}
            >
              {a.unlocked ? (
                <Trophy className="size-4 text-ember" strokeWidth={2} />
              ) : (
                <Lock className="size-3.5 text-ink-faint" strokeWidth={2} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm text-ink truncate">{a.label}</div>
              {!a.unlocked && a.progress != null && (
                <div className="h-1 rounded-full bg-surface-elevated overflow-hidden mt-1">
                  <div className="h-full rounded-full bg-ink-faint" style={{ width: `${a.progress}%` }} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
