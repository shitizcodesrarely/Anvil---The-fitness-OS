import { pool } from "../config/db.js";

export async function createSession(userId, { name, trainingMode }) {
  const [result] = await pool.query(
    "INSERT INTO workout_sessions (user_id, name, training_mode) VALUES (?, ?, ?)",
    [userId, name, trainingMode],
  );
  return getSessionWithDetail(result.insertId, userId);
}

/** The one session a user can have open at a time (active or paused). */
export async function findOpenSession(userId) {
  const [rows] = await pool.query(
    `SELECT id FROM workout_sessions
     WHERE user_id = ? AND status IN ('active', 'paused')
     ORDER BY started_at DESC LIMIT 1`,
    [userId],
  );
  if (!rows[0]) return null;
  return getSessionWithDetail(rows[0].id, userId);
}

/** Full session with nested exercises and their sets, or null if not owned by userId. */
export async function getSessionWithDetail(sessionId, userId) {
  const [sessionRows] = await pool.query(
    "SELECT * FROM workout_sessions WHERE id = ? AND user_id = ? LIMIT 1",
    [sessionId, userId],
  );
  const session = sessionRows[0];
  if (!session) return null;

  const [exerciseRows] = await pool.query(
    `SELECT se.id, se.exercise_id, se.order_index, e.name, e.primary_muscle, e.equipment
     FROM session_exercises se
     JOIN exercises e ON e.id = se.exercise_id
     WHERE se.session_id = ?
     ORDER BY se.order_index`,
    [sessionId],
  );

  if (exerciseRows.length === 0) {
    return { ...session, exercises: [] };
  }

  const sessionExerciseIds = exerciseRows.map((e) => e.id);
  const [setRows] = await pool.query(
    `SELECT * FROM session_sets
     WHERE session_exercise_id IN (?)
     ORDER BY session_exercise_id, set_number`,
    [sessionExerciseIds],
  );

  const setsByExercise = new Map();
  for (const set of setRows) {
    const list = setsByExercise.get(set.session_exercise_id) ?? [];
    list.push(set);
    setsByExercise.set(set.session_exercise_id, list);
  }

  const exercises = exerciseRows.map((e) => ({
    ...e,
    sets: setsByExercise.get(e.id) ?? [],
  }));

  return { ...session, exercises };
}

export async function assertSessionOwnership(sessionId, userId) {
  const [rows] = await pool.query(
    "SELECT id, status FROM workout_sessions WHERE id = ? AND user_id = ? LIMIT 1",
    [sessionId, userId],
  );
  return rows[0] ?? null;
}

export async function updateSessionStatus(sessionId, status) {
  if (status === "completed") {
    const [[{ total }]] = await pool.query(
      `SELECT COALESCE(SUM(s.weight_kg * s.reps), 0) AS total
       FROM session_sets s
       JOIN session_exercises se ON se.id = s.session_exercise_id
       WHERE se.session_id = ? AND s.completed_at IS NOT NULL`,
      [sessionId],
    );
    await pool.query(
      "UPDATE workout_sessions SET status = ?, completed_at = NOW(), total_volume_kg = ? WHERE id = ?",
      [status, total, sessionId],
    );
  } else {
    await pool.query("UPDATE workout_sessions SET status = ? WHERE id = ?", [status, sessionId]);
  }
}

export async function addExerciseToSession(sessionId, exerciseId) {
  const [[{ nextOrder }]] = await pool.query(
    "SELECT COALESCE(MAX(order_index), -1) + 1 AS nextOrder FROM session_exercises WHERE session_id = ?",
    [sessionId],
  );
  const [result] = await pool.query(
    "INSERT INTO session_exercises (session_id, exercise_id, order_index) VALUES (?, ?, ?)",
    [sessionId, exerciseId, nextOrder],
  );
  return result.insertId;
}

export async function removeExerciseFromSession(sessionExerciseId) {
  await pool.query("DELETE FROM session_exercises WHERE id = ?", [sessionExerciseId]);
}

export async function reorderSessionExercises(sessionId, orderedIds) {
  await Promise.all(
    orderedIds.map((id, index) =>
      pool.query(
        "UPDATE session_exercises SET order_index = ? WHERE id = ? AND session_id = ?",
        [index, id, sessionId],
      ),
    ),
  );
}

export async function belongsToSession(sessionExerciseId, sessionId) {
  const [rows] = await pool.query(
    "SELECT id FROM session_exercises WHERE id = ? AND session_id = ? LIMIT 1",
    [sessionExerciseId, sessionId],
  );
  return !!rows[0];
}

export async function addSet(sessionExerciseId, { weightKg, reps, rpe, notes }) {
  const [[{ nextSetNumber }]] = await pool.query(
    "SELECT COALESCE(MAX(set_number), 0) + 1 AS nextSetNumber FROM session_sets WHERE session_exercise_id = ?",
    [sessionExerciseId],
  );
  const [result] = await pool.query(
    `INSERT INTO session_sets (session_exercise_id, set_number, weight_kg, reps, rpe, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [sessionExerciseId, nextSetNumber, weightKg ?? null, reps ?? null, rpe ?? null, notes ?? null],
  );
  return result.insertId;
}

export async function updateSet(setId, { weightKg, reps, rpe, notes, completed }) {
  const fields = [];
  const values = [];

  if (weightKg !== undefined) { fields.push("weight_kg = ?"); values.push(weightKg); }
  if (reps !== undefined) { fields.push("reps = ?"); values.push(reps); }
  if (rpe !== undefined) { fields.push("rpe = ?"); values.push(rpe); }
  if (notes !== undefined) { fields.push("notes = ?"); values.push(notes); }
  if (completed !== undefined) {
    fields.push("completed_at = ?");
    values.push(completed ? new Date() : null);
  }

  if (fields.length === 0) return;

  values.push(setId);
  await pool.query(`UPDATE session_sets SET ${fields.join(", ")} WHERE id = ?`, values);
}

export async function deleteSet(setId) {
  await pool.query("DELETE FROM session_sets WHERE id = ?", [setId]);
}

export async function setBelongsToSession(setId, sessionId) {
  const [rows] = await pool.query(
    `SELECT s.id FROM session_sets s
     JOIN session_exercises se ON se.id = s.session_exercise_id
     WHERE s.id = ? AND se.session_id = ? LIMIT 1`,
    [setId, sessionId],
  );
  return !!rows[0];
}
