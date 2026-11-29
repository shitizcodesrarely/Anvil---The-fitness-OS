import { useNavigate } from "react-router-dom";
import Card from "../ui/Card";
import ProgressRing from "../ui/ProgressRing";
import { cn } from "../../lib/cn";

function Ring({ label, current, target, unit, color }) {
  const percent = Math.round((current / target) * 100);
  return (
    <div className="flex flex-col items-center gap-2">
      <ProgressRing value={percent} color={color} size={64} strokeWidth={6}>
        <span className="font-display text-xs font-semibold">{percent}%</span>
      </ProgressRing>
      <div className="text-center">
        <div className="text-xs text-ink-muted">{label}</div>
        <div className="text-xs text-ink-faint font-display">
          {current.toLocaleString()}/{target.toLocaleString()}{unit}
        </div>
      </div>
    </div>
  );
}

export default function NutritionCard({ nutrition, className }) {
  const navigate = useNavigate();

  return (
    <Card className={cn(className)}>
      <Card.Header>
        <Card.Title>Nutrition today</Card.Title>
        <Card.Action>
          <button
            onClick={() => navigate("/nutrition")}
            className="text-sm text-ink-muted hover:text-ink transition-colors duration-150"
          >
            Log meal
          </button>
        </Card.Action>
      </Card.Header>

      <div className="flex items-center justify-around">
        <Ring
          label="Calories"
          current={nutrition.calories.current}
          target={nutrition.calories.target}
          unit=""
          color="ember"
        />
        <Ring
          label="Protein"
          current={nutrition.proteinG.current}
          target={nutrition.proteinG.target}
          unit="g"
          color="steel"
        />
      </div>
    </Card>
  );
}
