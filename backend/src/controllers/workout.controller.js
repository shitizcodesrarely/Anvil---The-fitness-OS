import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { findExerciseById } from "../models/exercise.model.js";
import {
  createSession,
  findOpenSession,
  getSessionWithDetail,
  assertSessionOwnership,
  updateSessionStatus,
  addExerciseToSession,
  removeExerciseFromSession,
  reorderSessionExercises,
  belongsToSession,
  addSet,
  updateSet,
  deleteSet,
  setBelongsToSession,
} from "../models/workout.model.js";

async function requireOwnedSession(sessionId, userId) {
  const session = await assertSessionOwnership(sessionId, userId);
  if (!session) throw new ApiError(404, "Workout session not found");
  return session;
}

export const start = asyncHandler(async (req, res) => {
  const existing = await findOpenSession(req.user.id);
  if (existing) {
    // One open session at a time — hand back what's already running
    // rather than silently creating a second one.
    return res.status(200).json({ session: existing });
  }

  const { name, trainingMode } = req.body;
  const session = await createSession(req.user.id, { name, trainingMode });
  res.status(201).json({ session });
});

export const getActive = asyncHandler(async (req, res) => {
  const session = await findOpenSession(req.user.id);
  res.json({ session });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const sessionId = Number(req.params.id);
  await requireOwnedSession(sessionId, req.user.id);

  await updateSessionStatus(sessionId, req.body.status);
  res.json({ session: await getSessionWithDetail(sessionId, req.user.id) });
});

export const addExercise = asyncHandler(async (req, res) => {
  const sessionId = Number(req.params.id);
  await requireOwnedSession(sessionId, req.user.id);

  const exercise = await findExerciseById(req.body.exerciseId);
  if (!exercise) throw new ApiError(404, "Exercise not found");

  await addExerciseToSession(sessionId, req.body.exerciseId);
  res.status(201).json({ session: await getSessionWithDetail(sessionId, req.user.id) });
});

export const removeExercise = asyncHandler(async (req, res) => {
  const sessionId = Number(req.params.id);
  const sessionExerciseId = Number(req.params.sessionExerciseId);
  await requireOwnedSession(sessionId, req.user.id);

  if (!(await belongsToSession(sessionExerciseId, sessionId))) {
    throw new ApiError(404, "Exercise not found in this session");
  }

  await removeExerciseFromSession(sessionExerciseId);
  res.json({ session: await getSessionWithDetail(sessionId, req.user.id) });
});

export const reorderExercises = asyncHandler(async (req, res) => {
  const sessionId = Number(req.params.id);
  await requireOwnedSession(sessionId, req.user.id);

  await reorderSessionExercises(sessionId, req.body.orderedIds);
  res.json({ session: await getSessionWithDetail(sessionId, req.user.id) });
});

export const addSetToExercise = asyncHandler(async (req, res) => {
  const sessionId = Number(req.params.id);
  const sessionExerciseId = Number(req.params.sessionExerciseId);
  await requireOwnedSession(sessionId, req.user.id);

  if (!(await belongsToSession(sessionExerciseId, sessionId))) {
    throw new ApiError(404, "Exercise not found in this session");
  }

  await addSet(sessionExerciseId, req.body);
  res.status(201).json({ session: await getSessionWithDetail(sessionId, req.user.id) });
});

export const updateSessionSet = asyncHandler(async (req, res) => {
  const sessionId = Number(req.params.id);
  const setId = Number(req.params.setId);
  await requireOwnedSession(sessionId, req.user.id);

  if (!(await setBelongsToSession(setId, sessionId))) {
    throw new ApiError(404, "Set not found in this session");
  }

  await updateSet(setId, req.body);
  res.json({ session: await getSessionWithDetail(sessionId, req.user.id) });
});

export const deleteSessionSet = asyncHandler(async (req, res) => {
  const sessionId = Number(req.params.id);
  const setId = Number(req.params.setId);
  await requireOwnedSession(sessionId, req.user.id);

  if (!(await setBelongsToSession(setId, sessionId))) {
    throw new ApiError(404, "Set not found in this session");
  }

  await deleteSet(setId);
  res.json({ session: await getSessionWithDetail(sessionId, req.user.id) });
});
