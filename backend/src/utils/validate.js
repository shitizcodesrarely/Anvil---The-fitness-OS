import { validationResult } from "express-validator";
import { ApiError } from "./ApiError.js";

export function validate(validations) {
  return async (req, res, next) => {
    for (const validation of validations) {
      await validation.run(req);
    }

    const result = validationResult(req);
    if (result.isEmpty()) return next();

    next(
      new ApiError(422, "Validation failed", result.array().map((e) => ({
        field: e.path,
        message: e.msg,
      }))),
    );
  };
}
