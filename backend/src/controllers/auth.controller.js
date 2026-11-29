import bcrypt from "bcrypt";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserPassword,
  toPublicUser,
} from "../models/user.model.js";
import {
  createResetToken,
  findValidResetToken,
  consumeResetToken,
} from "../models/passwordReset.model.js";

const SALT_ROUNDS = 12;

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

function hashToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await findUserByEmail(email);
  if (existing) {
    throw new ApiError(409, "An account with that email already exists");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await createUser({ name, email, passwordHash });

  res.status(201).json({ token: signToken(user), user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await findUserByEmail(email);
  const valid = user && (await bcrypt.compare(password, user.password_hash));

  if (!valid) {
    throw new ApiError(401, "Invalid email or password");
  }

  res.json({ token: signToken(user), user: toPublicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  const user = await findUserById(req.user.id);
  if (!user) throw new ApiError(404, "User not found");
  res.json({ user });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await findUserByEmail(email);

  // Always respond the same way whether or not the account exists,
  // so this endpoint can't be used to enumerate registered emails.
  if (user) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    await createResetToken(user.id, hashToken(rawToken));

    // No email provider wired up yet — this is where a "send reset
    // email" call belongs. For local development we return the raw
    // token in the response so the flow can be tested end to end.
    if (env.frontendUrl) {
      console.log(`[dev] Password reset link: ${env.frontendUrl}/reset-password?token=${rawToken}`);
    }

    res.json({
      message: "If an account exists for that email, a reset link has been sent.",
      ...(process.env.NODE_ENV !== "production" ? { devToken: rawToken } : {}),
    });
    return;
  }

  res.json({ message: "If an account exists for that email, a reset link has been sent." });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  const record = await findValidResetToken(hashToken(token));
  if (!record) {
    throw new ApiError(400, "This reset link is invalid or has expired");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  await updateUserPassword(record.user_id, passwordHash);
  await consumeResetToken(record.id);

  res.json({ message: "Password updated. You can now log in." });
});
