import { useEffect, useState } from "react";
import { listHistory } from "../lib/historyApi";

/**
 * Debounced, filter-driven list of finished workouts. As in
 * useExerciseLibrary, `loading` is derived from which filter set the
 * current results answer.
 */
export function useWorkoutHistory(filters) {
  const key = JSON.stringify(filters);
  const [state, setState] = useState({ key: null, sessions: [], total: 0, error: "" });

  useEffect(() => {
    let cancelled = false;
    const current = JSON.parse(key);
    const timer = setTimeout(
      () => {
        listHistory(current)
          .then(({ sessions, total }) => !cancelled && setState({ key, sessions, total, error: "" }))
          .catch(() => !cancelled && setState({ key, sessions: [], total: 0, error: "Couldn't load your history." }));
      },
      current.search ? 200 : 0,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key]);

  return { sessions: state.sessions, total: state.total, loading: state.key !== key, error: state.error };
}
