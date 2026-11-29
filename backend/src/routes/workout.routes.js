import { Router } from "express";
import { body, query, param } from "express-validator";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../utils/validate.js";
import {
  start,
  getActive,
  updateStatus,
  addExercise,
  removeExercise,
  reorderExercises,
  addSetToExercise,
  updateSessionSet,
  deleteSessionSet,
} from "../controllers/workout.controller.js";
import { list as listHistory, detail as historyDetail } from "../controllers/history.controller.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/",
  validate([
    body("name").trim().isLength({ min: 1, max: 120 }).withMessage("Name is required"),
    body("trainingMode").isIn(["aesthetics", "powerlifting", "crossfit"]),
  ]),
  start,
);

router.get("/active", getActive);

// Finished workouts. These must stay above any "/:id" route.
router.get(
  "/history",
  validate([
    query("from").optional().isISO8601().withMessage("from must be an ISO date"),
    query("to").optional().isISO8601().withMessage("to must be an ISO date"),
    query("mode").optional().isIn(["aesthetics", "powerlifting", "crossfit"]),
    query("limit").optional().isInt({ min: 1, max: 200 }),
    query("offset").optional().isInt({ min: 0 }),
  ]),
  listHistory,
);

router.get("/:id", validate([param("id").isInt()]), historyDetail);

router.patch(
  "/:id/status",
  validate([body("status").isIn(["active", "paused", "completed"])]),
  updateStatus,
);

router.post(
  "/:id/exercises",
  validate([body("exerciseId").isInt()]),
  addExercise,
);

router.delete("/:id/exercises/:sessionExerciseId", removeExercise);

router.patch(
  "/:id/exercises/reorder",
  validate([body("orderedIds").isArray({ min: 1 })]),
  reorderExercises,
);

router.post(
  "/:id/exercises/:sessionExerciseId/sets",
  validate([
    body("weightKg").optional({ nullable: true }).isFloat({ min: 0 }),
    body("reps").optional({ nullable: true }).isInt({ min: 0 }),
    body("rpe").optional({ nullable: true }).isFloat({ min: 0, max: 10 }),
    body("notes").optional({ nullable: true }).isString().isLength({ max: 500 }),
  ]),
  addSetToExercise,
);

router.patch(
  "/:id/sets/:setId",
  validate([
    body("weightKg").optional({ nullable: true }).isFloat({ min: 0 }),
    body("reps").optional({ nullable: true }).isInt({ min: 0 }),
    body("rpe").optional({ nullable: true }).isFloat({ min: 0, max: 10 }),
    body("notes").optional({ nullable: true }).isString().isLength({ max: 500 }),
    body("completed").optional().isBoolean(),
  ]),
  updateSessionSet,
);

router.delete("/:id/sets/:setId", deleteSessionSet);

export default router;
