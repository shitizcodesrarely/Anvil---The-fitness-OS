import { Link } from "react-router-dom";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import FavoriteButton from "./FavoriteButton";

export default function ExerciseCard({ exercise, onToggleFavorite }) {
  return (
    <Link to={`/library/${exercise.id}`} className="block rounded-md">
      <Card interactive className="h-full flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-ink truncate">{exercise.name}</h3>
            <p className="text-xs text-ink-faint mt-0.5">
              {exercise.primary_muscle} · {exercise.equipment}
            </p>
          </div>
          <FavoriteButton
            active={exercise.is_favorite}
            onToggle={() => onToggleFavorite(exercise)}
            className="-mr-1.5 -mt-1"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mt-auto">
          <Badge variant="neutral" className="capitalize">{exercise.difficulty}</Badge>
          <Badge variant="neutral" className="capitalize">{exercise.category}</Badge>
        </div>
      </Card>
    </Link>
  );
}
