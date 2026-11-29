import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { listCompletedSessions, getCompletedSessionDetail } from "../models/history.model.js";

export const list = asyncHandler(async (req, res) => {
  const { search, mode, from, to, limit, offset } = req.query;
  const result = await listCompletedSessions(req.user.id, {
    search,
    mode,
    from: from ? new Date(from) : undefined,
    to: to ? new Date(to) : undefined,
    limit: limit ? Number(limit) : 50,
    offset: offset ? Number(offset) : 0,
  });
  res.json(result);
});

export const detail = asyncHandler(async (req, res) => {
  const result = await getCompletedSessionDetail(req.user.id, Number(req.params.id));
  if (!result) throw new ApiError(404, "Workout not found");
  res.json(result);
});
