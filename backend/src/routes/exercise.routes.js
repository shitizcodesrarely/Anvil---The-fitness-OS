import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  list,
  filters,
  detail,
  favorite,
  unfavorite,
  history,
  lastPerformance,
} from "../controllers/exercise.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/", list);
router.get("/filters", filters); // must stay above /:id
router.get("/:id", detail);
router.get("/:id/history", history);
router.get("/:id/last-performance", lastPerformance);
router.put("/:id/favorite", favorite);
router.delete("/:id/favorite", unfavorite);

export default router;
