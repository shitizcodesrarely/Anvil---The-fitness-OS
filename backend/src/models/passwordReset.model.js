import { pool } from "../config/db.js";

const TOKEN_TTL_MINUTES = 60;

export async function createResetToken(userId, tokenHash) {
  await pool.query(
    `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ${TOKEN_TTL_MINUTES} MINUTE))`,
    [userId, tokenHash],
  );
}

export async function findValidResetToken(tokenHash) {
  const [rows] = await pool.query(
    `SELECT * FROM password_reset_tokens
     WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
     LIMIT 1`,
    [tokenHash],
  );
  return rows[0] ?? null;
}

export async function consumeResetToken(id) {
  await pool.query("UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ?", [id]);
}
