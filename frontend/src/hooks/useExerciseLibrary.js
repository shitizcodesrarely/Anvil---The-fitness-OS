import { useCallback, useEffect, useState } from "react";
import { listExercises, setExerciseFavorite } from "../lib/exercisesApi";

/**
 * Debounced, filter-driven exercise list. `loading` is derived — results
 * are tagged with the filter key they answer, so it's true whenever the
 * current filters haven't been answered yet (no setState-in-effect).
 */
export function useExerciseLibrary(filters) {
  const key = JSON.stringify(filters);
  const [state, setState] = useState({ key: null, exercises: [], error: "" });

  useEffect(() => {
    let cancelled = false;
    const current = JSON.parse(key);
    const timer = setTimeout(
      () => {
        listExercises(current)
          .then((exercises) => !cancelled && setState({ key, exercises, error: "" }))
          .catch(() => !cancelled && setState({ key, exercises: [], error: "Couldn't load exercises." }));
      },
      current.search ? 200 : 0,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key]);

  const toggleFavorite = useCallback(
    async (exercise) => {
      const next = !exercise.is_favorite;
      await setExerciseFavorite(exercise.id, next);
      setState((prev) => ({
        ...prev,
        exercises: prev.exercises
          .map((e) => (e.id === exercise.id ? { ...e, is_favorite: next } : e))
          .filter((e) => !(filters.favoritesOnly && !e.is_favorite)),
      }));
    },
    [filters.favoritesOnly],
  );

  return {
    exercises: state.exercises,
    loading: state.key !== key,
    error: state.error,
    toggleFavorite,
  };
}
