import { useNavigate } from "react-router-dom";
import { Dumbbell, Clock, ListChecks } from "lucide-react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import { cn } from "../../lib/cn";
import { MODE_LABEL } from "../../lib/modes";


export default function TodayWorkoutCard({ workout, className }) {
  const navigate = useNavigate();

  return (
    <Card elevated className={cn("flex flex-col justify-between", className)}>
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="text-xs font-medium text-ink-faint uppercase tracking-wide mb-1">
              Today's workout
            </div>
            <h3 className="font-display text-xl font-semibold text-ink">
              {workout.name}
            </h3>
          </div>
          <Badge variant="ember">{MODE_LABEL[workout.trainingMode]}</Badge>
        </div>

        <div className="flex items-center gap-4 text-sm text-ink-muted">
          <span className="flex items-center gap-1.5">
            <ListChecks className="size-4" /> {workout.exerciseCount} exercises
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" /> ~{workout.estimatedMinutes} min
          </span>
        </div>
      </div>

      <Button
        variant="primary"
        icon={Dumbbell}
        className="w-full mt-5"
        onClick={() => navigate("/workout")}
      >
        Start workout
      </Button>
    </Card>
  );
}
