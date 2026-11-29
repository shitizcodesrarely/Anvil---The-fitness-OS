import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Dumbbell, ImageOff, SearchX } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import { Badge, Card, Skeleton } from "../components/ui";
import FavoriteButton from "../components/exercise/FavoriteButton";
import RecordsGrid from "../components/exercise/RecordsGrid";
import VolumeChart from "../components/exercise/VolumeChart";
import { EmptyState } from "../components/ui";
import { getExercise, getExerciseHistory, setExerciseFavorite } from "../lib/exercisesApi";
import { formatDate } from "../lib/date";

const isVideo = (url) => /\.(mp4|webm|mov)(\?|$)/i.test(url);

function Demonstration({ url, name }) {
  if (!url) {
    return (
      <div className="aspect-video rounded-sm border border-border bg-surface flex flex-col items-center justify-center gap-2 text-ink-faint">
        <ImageOff className="size-5" strokeWidth={2} />
        <span className="text-xs">No demonstration available</span>
      </div>
    );
  }
  return isVideo(url) ? (
    <video src={url} controls loop muted playsInline className="aspect-video w-full rounded-sm bg-surface object-cover" />
  ) : (
    <img src={url} alt={`${name} demonstration`} className="aspect-video w-full rounded-sm bg-surface object-cover" />
  );
}

export default function ExerciseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ id: null, exercise: null, history: null, failed: false });

  useEffect(() => {
    let cancelled = false;
    Promise.all([getExercise(id), getExerciseHistory(id)])
      .then(([exercise, history]) => !cancelled && setState({ id, exercise, history, failed: false }))
      .catch(() => !cancelled && setState({ id, exercise: null, history: null, failed: true }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const toggleFavorite = useCallback(async () => {
    const next = await setExerciseFavorite(id, !state.exercise.is_favorite);
    setState((s) => ({ ...s, exercise: next }));
  }, [id, state.exercise]);

  if (state.id !== id) {
    return (
      <>
        <PageHeader title="Exercise" />
        <div className="p-5 md:p-8 grid lg:grid-cols-3 gap-5">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
          <Skeleton className="h-56 lg:col-span-3" />
        </div>
      </>
    );
  }

  if (state.failed) {
    return (
      <>
        <PageHeader title="Exercise" />
        <div className="p-5 md:p-8">
          <EmptyState
            icon={SearchX}
            message="That exercise couldn't be found."
            actionLabel="Back to library"
            onAction={() => navigate("/library")}
          />
        </div>
      </>
    );
  }

  const { exercise, history } = state;
  const hasHistory = history.sessions.length > 0;

  return (
    <>
      <PageHeader
        title={exercise.name}
        description={`${exercise.primary_muscle} · ${exercise.equipment}`}
        action={<FavoriteButton active={exercise.is_favorite} onToggle={toggleFavorite} />}
      />

      <div className="p-5 md:p-8 flex flex-col gap-5">
        <Link
          to="/library"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors duration-150 self-start"
        >
          <ArrowLeft className="size-4" /> Library
        </Link>

        <div className="grid lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2">
            <Card.Header>
              <Card.Title>Demonstration</Card.Title>
            </Card.Header>
            <Demonstration url={exercise.demo_url} name={exercise.name} />
          </Card>

          <Card>
            <Card.Header>
              <Card.Title>Muscles</Card.Title>
            </Card.Header>
            <div className="flex flex-col gap-4">
              <div>
                <div className="text-xs text-ink-faint mb-1.5">Primary</div>
                <Badge variant="ember">{exercise.primary_muscle}</Badge>
              </div>
              {exercise.secondary_muscles.length > 0 && (
                <div>
                  <div className="text-xs text-ink-faint mb-1.5">Secondary</div>
                  <div className="flex flex-wrap gap-1.5">
                    {exercise.secondary_muscles.map((m) => (
                      <Badge key={m} variant="steel">{m}</Badge>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <div className="text-xs text-ink-faint mb-1.5">Equipment</div>
                <Badge variant="neutral">{exercise.equipment}</Badge>
              </div>
              <div>
                <div className="text-xs text-ink-faint mb-1.5">Difficulty</div>
                <Badge variant="neutral" className="capitalize">{exercise.difficulty}</Badge>
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-2">
            <Card.Header>
              <Card.Title>Instructions</Card.Title>
            </Card.Header>
            {exercise.instructions.length > 0 ? (
              <ol className="flex flex-col gap-3">
                {exercise.instructions.map((step, i) => (
                  <li key={i} className="flex gap-3 text-sm text-ink">
                    <span className="font-display text-xs font-semibold text-ember w-4 shrink-0 pt-0.5">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-ink-faint">No instructions available.</p>
            )}
          </Card>

          <Card>
            <Card.Header>
              <Card.Title>Personal records</Card.Title>
            </Card.Header>
            {hasHistory ? (
              <RecordsGrid records={history.records} />
            ) : (
              <EmptyState
                icon={Dumbbell}
                message="No completed sets yet."
                actionLabel="Start workout"
                onAction={() => navigate("/workout")}
              />
            )}
          </Card>

          {hasHistory && (
            <>
              <Card className="lg:col-span-3">
                <Card.Header>
                  <Card.Title>Volume per session</Card.Title>
                </Card.Header>
                <VolumeChart series={history.volumeSeries} />
              </Card>

              <Card className="lg:col-span-3">
                <Card.Header>
                  <Card.Title>History</Card.Title>
                </Card.Header>
                <div className="flex flex-col divide-y divide-border">
                  {history.sessions.map((s) => (
                    <div key={s.sessionId} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4">
                      <div>
                        <div className="text-sm text-ink">{s.sessionName}</div>
                        <div className="text-xs text-ink-faint">{formatDate(s.date)}</div>
                      </div>
                      <div className="text-sm text-ink-muted font-display">
                        {s.sets.map((set) => `${set.weightKg}×${set.reps}`).join("  ·  ")}
                      </div>
                      <div className="text-xs text-ink-faint font-display sm:text-right sm:w-36">
                        {s.volumeKg.toLocaleString()} kg · 1RM {s.bestOneRepMax}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </>
  );
}
