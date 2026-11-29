import { api } from "./api";

export async function startWorkout({ name, trainingMode }) {
  const { data } = await api.post("/workouts", { name, trainingMode });
  return data.session;
}

export async function getActiveWorkout() {
  const { data } = await api.get("/workouts/active");
  return data.session;
}

export async function setWorkoutStatus(sessionId, status) {
  const { data } = await api.patch(`/workouts/${sessionId}/status`, { status });
  return data.session;
}

export async function addExerciseToWorkout(sessionId, exerciseId) {
  const { data } = await api.post(`/workouts/${sessionId}/exercises`, { exerciseId });
  return data.session;
}

export async function removeExerciseFromWorkout(sessionId, sessionExerciseId) {
  const { data } = await api.delete(`/workouts/${sessionId}/exercises/${sessionExerciseId}`);
  return data.session;
}

export async function reorderWorkoutExercises(sessionId, orderedIds) {
  const { data } = await api.patch(`/workouts/${sessionId}/exercises/reorder`, { orderedIds });
  return data.session;
}

export async function addSet(sessionId, sessionExerciseId, set) {
  const { data } = await api.post(`/workouts/${sessionId}/exercises/${sessionExerciseId}/sets`, set);
  return data.session;
}

export async function updateSet(sessionId, setId, patch) {
  const { data } = await api.patch(`/workouts/${sessionId}/sets/${setId}`, patch);
  return data.session;
}

export async function deleteSet(sessionId, setId) {
  const { data } = await api.delete(`/workouts/${sessionId}/sets/${setId}`);
  return data.session;
}
