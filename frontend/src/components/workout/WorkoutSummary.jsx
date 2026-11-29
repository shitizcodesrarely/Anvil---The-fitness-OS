import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Card from "../ui/Card";
import Button from "../ui/Button";

function completedSetCount(exercises) {
  return exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed_at).length,
    0,
  );
}

function durationMinutes(session) {
  const start = new Date(session.started_at);
  const end = new Date(session.completed_at);
  return Math.max(1, Math.round((end - start) / 60000));
}

export default function WorkoutSummary({ session, onDone }) {
  const navigate = useNavigate();

  return (
    <Card elevated className="max-w-md text-center">
      <div className="size-11 rounded-sm bg-success-muted flex items-center justify-center mx-auto mb-4">
        <CheckCircle2 className="size-5 text-success" strokeWidth={2} />
      </div>
      <h2 className="font-display text-lg font-semibold text-ink mb-1">{session.name} complete</h2>
      <p className="text-sm text-ink-muted mb-6">Nice work — logged and saved.</p>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div>
          <div className="font-display text-xl font-semibold text-ink">
            {durationMinutes(session)}
          </div>
          <div className="text-xs text-ink-faint">minutes</div>
        </div>
        <div>
          <div className="font-display text-xl font-semibold text-ink">
            {Number(session.total_volume_kg ?? 0).toLocaleString()}
          </div>
          <div className="text-xs text-ink-faint">kg volume</div>
        </div>
        <div>
          <div className="font-display text-xl font-semibold text-ink">
            {completedSetCount(session.exercises)}
          </div>
          <div className="text-xs text-ink-faint">sets</div>
        </div>
      </div>

      <Button
        variant="primary"
        className="w-full"
        onClick={() => {
          onDone();
          navigate("/dashboard");
        }}
      >
        Done
      </Button>
    </Card>
  );
}
