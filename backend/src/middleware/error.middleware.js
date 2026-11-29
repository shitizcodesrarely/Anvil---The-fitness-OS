import { ApiError } from "../utils/ApiError.js";

export function notFoundHandler(req, res) {
  res.status(404).json({ error: "Not found" });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // Duplicate email on register
  if (err?.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ error: "An account with that email already exists" });
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
}
