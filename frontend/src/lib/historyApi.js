import { api } from "./api";

export async function listHistory({ search, mode, from, to, limit, offset } = {}) {
  const params = {};
  if (search) params.search = search;
  if (mode) params.mode = mode;
  if (from) params.from = from;
  if (to) params.to = to;
  if (limit) params.limit = limit;
  if (offset) params.offset = offset;
  const { data } = await api.get("/workouts/history", { params });
  return data; // { total, sessions }
}

export async function getWorkoutDetail(id) {
  const { data } = await api.get(`/workouts/${id}`);
  return data; // { session, exercises }
}
