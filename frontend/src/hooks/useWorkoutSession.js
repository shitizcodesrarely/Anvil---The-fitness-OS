import { useCallback, useEffect, useState } from "react";
import * as workoutApi from "../lib/workoutApi";

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.error ?? fallback;
}

export function useWorkoutSession() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    workoutApi
      .getActiveWorkout()
      .then((s) => !cancelled && setSession(s))
      .catch((err) => !cancelled && setError(extractErrorMessage(err, "Couldn't load your workout.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  /** Wraps a mutation: shows pending state, applies the returned session, surfaces errors. */
  const run = useCallback(async (action) => {
    setPending(true);
    setError("");
    try {
      const next = await action();
      setSession(next);
    } catch (err) {
      setError(extractErrorMessage(err, "That didn't work. Try again."));
    } finally {
      setPending(false);
    }
  }, []);

  const start = useCallback(
    (name, trainingMode) => run(() => workoutApi.startWorkout({ name, trainingMode })),
    [run],
  );

  const setStatus = useCallback(
    (status) => run(() => workoutApi.setWorkoutStatus(session.id, status)),
    [run, session],
  );

  const addExercise = useCallback(
    (exerciseId) => run(() => workoutApi.addExerciseToWorkout(session.id, exerciseId)),
    [run, session],
  );

  const removeExercise = useCallback(
    (sessionExerciseId) => run(() => workoutApi.removeExerciseFromWorkout(session.id, sessionExerciseId)),
    [run, session],
  );

  const moveExercise = useCallback(
    (sessionExerciseId, direction) => {
      if (!session) return;
      const ids = session.exercises.map((e) => e.id);
      const index = ids.indexOf(sessionExerciseId);
      const swapWith = direction === "up" ? index - 1 : index + 1;
      if (swapWith < 0 || swapWith >= ids.length) return;

      const reordered = [...ids];
      [reordered[index], reordered[swapWith]] = [reordered[swapWith], reordered[index]];
      run(() => workoutApi.reorderWorkoutExercises(session.id, reordered));
    },
    [run, session],
  );

  const logSet = useCallback(
    (sessionExerciseId, set) => run(() => workoutApi.addSet(session.id, sessionExerciseId, set)),
    [run, session],
  );

  const updateSetFields = useCallback(
    (setId, patch) => run(() => workoutApi.updateSet(session.id, setId, patch)),
    [run, session],
  );

  const removeSet = useCallback(
    (setId) => run(() => workoutApi.deleteSet(session.id, setId)),
    [run, session],
  );

  const reset = useCallback(() => setSession(null), []);

  return {
    session,
    loading,
    pending,
    error,
    start,
    pause: () => setStatus("paused"),
    resume: () => setStatus("active"),
    complete: () => setStatus("completed"),
    addExercise,
    removeExercise,
    moveExercise,
    logSet,
    updateSetFields,
    removeSet,
    reset,
  };
}
