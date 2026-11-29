import { pool } from "../config/db.js";
import { summarizeExerciseHistory } from "../utils/strength.js";

const DIFFICULTIES = ["beginner", "intermediate", "advanced"];

function toExercise(row) {
  return {
    ...row,
    is_favorite: !!row.is_favorite,
    secondary_muscles: row.secondary_muscles ? row.secondary_muscles.split(",") : [],
    instructions: row.instructions ? row.instructions.split("\n").filter(Boolean) : [],
  };
}

export async function listExercises(userId, { search, category, equipment, muscle, difficulty, favoritesOnly } = {}) {
  const where = [];
  const params = [userId];

  if (search) { where.push("e.name LIKE ?"); params.push(`%${search}%`); }
  if (category) { where.push("e.category = ?"); params.push(category); }
  if (equipment) { where.push("e.equipment = ?"); params.push(equipment); }
  if (muscle) {
    where.push("(e.primary_muscle = ? OR FIND_IN_SET(?, e.secondary_muscles) > 0)");
    params.push(muscle, muscle);
  }
  if (difficulty && DIFFICULTIES.includes(difficulty)) { where.push("e.difficulty = ?"); params.push(difficulty); }
  if (favoritesOnly) where.push("f.user_id IS NOT NULL");

  const [rows] = await pool.query(
    `SELECT e.*, (f.user_id IS NOT NULL) AS is_favorite
     FROM exercises e
     LEFT JOIN user_favorite_exercises f ON f.exercise_id = e.id AND f.user_id = ?
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY e.name
     LIMIT 200`,
    params,
  );
  return rows.map(toExercise);
}

export async function getFilterOptions() {
  const [[categories], [equipment], [muscles]] = await Promise.all([
    pool.query("SELECT DISTINCT category AS value FROM exercises ORDER BY category"),
    pool.query("SELECT DISTINCT equipment AS value FROM exercises ORDER BY equipment"),
    pool.query("SELECT DISTINCT primary_muscle AS value FROM exercises ORDER BY primary_muscle"),
  ]);
  return {
    categories: categories.map((r) => r.value),
    equipment: equipment.map((r) => r.value),
    muscles: muscles.map((r) => r.value),
    difficulties: DIFFICULTIES,
  };
}

export async function findExerciseById(id) {
  const [rows] = await pool.query("SELECT * FROM exercises WHERE id = ? LIMIT 1", [id]);
  return rows[0] ?? null;
}

export async function findExerciseDetail(userId, id) {
  const [rows] = await pool.query(
    `SELECT e.*, (f.user_id IS NOT NULL) AS is_favorite
     FROM exercises e
     LEFT JOIN user_favorite_exercises f ON f.exercise_id = e.id AND f.user_id = ?
     WHERE e.id = ? LIMIT 1`,
    [userId, id],
  );
  return rows[0] ? toExercise(rows[0]) : null;
}

export async function addFavorite(userId, exerciseId) {
  await pool.query("INSERT IGNORE INTO user_favorite_exercises (user_id, exercise_id) VALUES (?, ?)", [userId, exerciseId]);
}

export async function removeFavorite(userId, exerciseId) {
  await pool.query("DELETE FROM user_favorite_exercises WHERE user_id = ? AND exercise_id = ?", [userId, exerciseId]);
}

/** Completed sets only, from completed sessions only. */
export async function getExerciseHistory(userId, exerciseId) {
  const [rows] = await pool.query(
    `SELECT ws.id AS session_id, ws.name AS session_name, ws.completed_at,
            s.set_number, s.weight_kg, s.reps, s.rpe
     FROM session_sets s
     JOIN session_exercises se ON se.id = s.session_exercise_id
     JOIN workout_sessions ws ON ws.id = se.session_id
     WHERE ws.user_id = ? AND se.exercise_id = ? AND ws.status = 'completed'
       AND s.completed_at IS NOT NULL AND s.weight_kg IS NOT NULL AND s.reps IS NOT NULL
     ORDER BY ws.completed_at DESC, s.set_number`,
    [userId, exerciseId],
  );
  return summarizeExerciseHistory(rows);
}

/**
 * The most recent *completed* performance of this exercise for this
 * user — what the logger shows as "Last: 100 kg x 5".
 */
export async function getLastPerformance(userId, exerciseId) {
  const [sessionRows] = await pool.query(
    `SELECT se.id AS session_exercise_id, ws.completed_at
     FROM session_exercises se
     JOIN workout_sessions ws ON ws.id = se.session_id
     WHERE ws.user_id = ? AND se.exercise_id = ? AND ws.status = 'completed'
     ORDER BY ws.completed_at DESC
     LIMIT 1`,
    [userId, exerciseId],
  );

  const last = sessionRows[0];
  if (!last) return null;

  const [sets] = await pool.query(
    `SELECT set_number, weight_kg, reps, rpe
     FROM session_sets
     WHERE session_exercise_id = ? AND completed_at IS NOT NULL
     ORDER BY set_number`,
    [last.session_exercise_id],
  );

  return { date: last.completed_at, sets };
}
