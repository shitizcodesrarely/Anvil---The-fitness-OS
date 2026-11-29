import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, SearchX } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import { EmptyState, MetricCard, Skeleton } from "../components/ui";
import ExerciseResultCard from "../components/history/ExerciseResultCard";
import { getWorkoutDetail } from "../lib/historyApi";
import { formatDuration, formatWeekdayDate } from "../lib/date";
import { MODE_LABEL } from "../lib/modes";

export default function WorkoutDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ id: null, data: null, failed: false });

  useEffect(() => {
    let cancelled = false;
    getWorkoutDetail(id)
      .then((data) => !cancelled && setState({ id, data, failed: false }))
      .catch(() => !cancelled && setState({ id, data: null, failed: true }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state.id !== id) {
    return (
      <>
        <PageHeader title="Workout" />
        <div className="p-5 md:p-8 flex flex-col gap-5 max-w-3xl">
          <Skeleton className="h-24" />
          <Skeleton className="h-56" />
        </div>
      </>
    );
  }

  if (state.failed) {
    return (
      <>
        <PageHeader title="Workout" />
        <div className="p-5 md:p-8">
          <EmptyState
            icon={SearchX}
            message="That workout couldn't be found."
            actionLabel="Back to history"
            onAction={() => navigate("/history")}
          />
        </div>
      </>
    );
  }

  const { session, exercises } = state.data;

  return (
    <>
      <PageHeader
        title={session.name}
        description={`${formatWeekdayDate(session.completedAt)} · ${MODE_LABEL[session.trainingMode]}`}
      />

      <div className="p-5 md:p-8 flex flex-col gap-5 max-w-3xl">
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors duration-150 self-start"
        >
          <ArrowLeft className="size-4" /> History
        </Link>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Duration" value={formatDuration(session.startedAt, session.completedAt)} />
          <MetricCard label="Volume" value={session.totalVolumeKg.toLocaleString(undefined, { maximumFractionDigits: 1 })} unit="kg" />
          <MetricCard label="Exercises" value={session.exerciseCount} />
          <MetricCard label="Sets" value={session.completedSetCount} />
        </div>

        {exercises.map((exercise) => (
          <ExerciseResultCard key={exercise.sessionExerciseId} exercise={exercise} />
        ))}
      </div>
    </>
  );
}
