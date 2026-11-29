import { Flame } from "lucide-react";
import Card from "../ui/Card";
import ProgressRing from "../ui/ProgressRing";
import { cn } from "../../lib/cn";

export default function StreakXpCard({ streak, xp, className }) {
  const xpPercent = Math.round((xp.currentXp / xp.xpForNextLevel) * 100);

  return (
    <Card className={cn("flex flex-col justify-between", className)}>
      <div className="flex items-center gap-2 text-ink-muted mb-4">
        <Flame className="size-4 text-ember" strokeWidth={2} />
        <span className="text-sm font-medium">
          {streak.currentDays}-day streak
        </span>
      </div>

      <div className="flex items-center gap-4">
        <ProgressRing value={xpPercent} color="ember" size={68} strokeWidth={6}>
          <div className="text-center">
            <div className="font-display text-base font-semibold leading-none">
              {xp.level}
            </div>
          </div>
        </ProgressRing>
        <div>
          <div className="text-sm text-ink">Level {xp.level}</div>
          <div className="text-xs text-ink-faint font-display">
            {xp.currentXp.toLocaleString()} / {xp.xpForNextLevel.toLocaleString()} XP
          </div>
        </div>
      </div>
    </Card>
  );
}
