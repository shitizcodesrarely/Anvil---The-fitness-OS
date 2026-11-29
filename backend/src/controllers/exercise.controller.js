import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import {
  listExercises,
  getFilterOptions,
  findExerciseDetail,
  addFavorite,
  removeFavorite,
  getExerciseHistory,
  getLastPerformance,
} from "../models/exercise.model.js";

export const list = asyncHandler(async (req, res) => {
  const { search, category, equipment, muscle, difficulty, favorites } = req.query;
  const exercises = await listExercises(req.user.id, {
    search,
    category,
    equipment,
    muscle,
    difficulty,
    favoritesOnly: favorites === "true",
  });
  res.json({ exercises });
});

export const filters = asyncHandler(async (req, res) => {
  res.json(await getFilterOptions());
});

export const detail = asyncHandler(async (req, res) => {
  const exercise = await findExerciseDetail(req.user.id, Number(req.params.id));
  if (!exercise) throw new ApiError(404, "Exercise not found");
  res.json({ exercise });
});

export const favorite = asyncHandler(async (req, res) => {
  const exercise = await findExerciseDetail(req.user.id, Number(req.params.id));
  if (!exercise) throw new ApiError(404, "Exercise not found");
  await addFavorite(req.user.id, exercise.id);
  res.json({ exercise: { ...exercise, is_favorite: true } });
});

export const unfavorite = asyncHandler(async (req, res) => {
  const exercise = await findExerciseDetail(req.user.id, Number(req.params.id));
  if (!exercise) throw new ApiError(404, "Exercise not found");
  await removeFavorite(req.user.id, exercise.id);
  res.json({ exercise: { ...exercise, is_favorite: false } });
});

export const history = asyncHandler(async (req, res) => {
  const exerciseId = Number(req.params.id);
  const exercise = await findExerciseDetail(req.user.id, exerciseId);
  if (!exercise) throw new ApiError(404, "Exercise not found");
  res.json(await getExerciseHistory(req.user.id, exerciseId));
});

export const lastPerformance = asyncHandler(async (req, res) => {
  const performance = await getLastPerformance(req.user.id, req.params.id);
  res.json({ performance });
});
