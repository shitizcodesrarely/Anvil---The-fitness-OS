import { Router } from "express";
import { body } from "express-validator";
import { validate } from "../utils/validate.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  register,
  login,
  me,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js";

const router = Router();

router.post(
  "/register",
  validate([
    body("name").trim().isLength({ min: 2, max: 120 }).withMessage("Name must be 2-120 characters"),
    body("email").trim().isEmail().withMessage("Enter a valid email").normalizeEmail(),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  ]),
  register,
);

router.post(
  "/login",
  validate([
    body("email").trim().isEmail().withMessage("Enter a valid email").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
  ]),
  login,
);

router.get("/me", requireAuth, me);

router.post(
  "/forgot-password",
  validate([body("email").trim().isEmail().withMessage("Enter a valid email").normalizeEmail()]),
  forgotPassword,
);

router.post(
  "/reset-password",
  validate([
    body("token").notEmpty().withMessage("Reset token is required"),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  ]),
  resetPassword,
);

export default router;
