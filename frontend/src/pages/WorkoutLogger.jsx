import { useState } from "react";
import { Pause, Play, CheckCircle2, Plus } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import { Skeleton } from "../components/ui";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import { useWorkoutSession } from "../hooks/useWorkoutSession";
import { useRestTimer } from "../hooks/useRestTimer";
import StartWorkoutCard from "../components/workout/StartWorkoutCard";
import SessionExerciseCard from "../components/workout/SessionExerciseCard";
import ExercisePickerModal from "../components/workout/ExercisePickerModal";
import RestTimerBar from "../components/workout/RestTimerBar";
import WorkoutSummary from "../components/workout/WorkoutSummary";
import { MODE_LABEL } from "../lib/modes";


export default function WorkoutLogger() {
  const {
    session,
    loading,
    pending,
    error,
    start,
    pause,
    resume,
    complete,
    addExercise,
    removeExercise,
    moveExercise,
    logSet,
    updateSetFields,
    removeSet,
    reset,
  } = useWorkoutSession();

  const timer = useRestTimer();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmCompleteOpen, setConfirmCompleteOpen] = useState(false);

  if (loading) {
    return (
      <>
        <PageHeader title="Workout Logger" />
        <div className="p-5 md:p-8 flex flex-col gap-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      </>
    );
  }

  if (!session) {
    return (
      <>
        <PageHeader title="Workout Logger" />
        <div className="p-5 md:p-8">
          {error && <p className="text-sm text-danger mb-4">{error}</p>}
          <StartWorkoutCard onStart={start} pending={pending} />
        </div>
      </>
    );
  }

  if (session.status === "completed") {
    return (
      <>
        <PageHeader title="Workout Logger" />
        <div className="p-5 md:p-8">
          <WorkoutSummary session={session} onDone={reset} />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={session.name}
        description={`${MODE_LABEL[session.training_mode]} · ${session.exercises.length} exercise${session.exercises.length === 1 ? "" : "s"}`}
        action={
          <>
            {session.status === "active" ? (
              <Button variant="secondary" size="sm" icon={Pause} onClick={pause} disabled={pending}>
                Pause
              </Button>
            ) : (
              <Button variant="secondary" size="sm" icon={Play} onClick={resume} disabled={pending}>
                Resume
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              icon={CheckCircle2}
              onClick={() => setConfirmCompleteOpen(true)}
              disabled={pending}
            >
              Complete
            </Button>
          </>
        }
      />

      <div className="p-5 md:p-8 pb-28 flex flex-col gap-4 max-w-2xl">
        {error && <p className="text-sm text-danger">{error}</p>}

        {session.exercises.map((exercise, i) => (
          <SessionExerciseCard
            key={exercise.id}
            exercise={exercise}
            isFirst={i === 0}
            isLast={i === session.exercises.length - 1}
            onMoveUp={() => moveExercise(exercise.id, "up")}
            onMoveDown={() => moveExercise(exercise.id, "down")}
            onRemove={() => removeExercise(exercise.id)}
            onAddSet={() => logSet(exercise.id, {})}
            onUpdateSet={(setId, patch) => updateSetFields(setId, patch)}
            onDeleteSet={(setId) => removeSet(setId)}
            onSetCompleted={() => timer.start()}
          />
        ))}

        <Button
          variant="outline"
          icon={Plus}
          onClick={() => setPickerOpen(true)}
          className="self-start"
        >
          Add exercise
        </Button>
      </div>

      <ExercisePickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onAdd={addExercise}
      />

      {timer.running && (
        <RestTimerBar
          secondsLeft={timer.secondsLeft}
          onAddTime={timer.addTime}
          onSkip={timer.skip}
        />
      )}

      <Modal
        open={confirmCompleteOpen}
        onClose={() => setConfirmCompleteOpen(false)}
        title="Complete workout"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmCompleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                complete();
                setConfirmCompleteOpen(false);
              }}
            >
              Complete
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          This finishes the session and locks in your sets. You can still view it in History afterward.
        </p>
      </Modal>
    </>
  );
}
