import { api } from "./api";

export async function listExercises({ search, category, equipment, muscle, difficulty, favoritesOnly } = {}) {
  const params = {};
  if (search) params.search = search;
  if (category) params.category = category;
  if (equipment) params.equipment = equipment;
  if (muscle) params.muscle = muscle;
  if (difficulty) params.difficulty = difficulty;
  if (favoritesOnly) params.favorites = "true";

  const { data } = await api.get("/exercises", { params });
  return data.exercises;
}

/** Used by the workout logger's picker. */
export function searchExercises(query) {
  return listExercises({ search: query });
}

export async function getFilterOptions() {
  const { data } = await api.get("/exercises/filters");
  return data;
}

export async function getExercise(id) {
  const { data } = await api.get(`/exercises/${id}`);
  return data.exercise;
}

export async function setExerciseFavorite(id, isFavorite) {
  const { data } = isFavorite
    ? await api.put(`/exercises/${id}/favorite`)
    : await api.delete(`/exercises/${id}/favorite`);
  return data.exercise;
}

export async function getExerciseHistory(id) {
  const { data } = await api.get(`/exercises/${id}/history`);
  return data;
}

export async function getLastPerformance(exerciseId) {
  const { data } = await api.get(`/exercises/${exerciseId}/last-performance`);
  return data.performance;
}
