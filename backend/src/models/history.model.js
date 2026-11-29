import { pool } from "../config/db.js";
import { estimateOneRepMax } from "../utils/strength.js";

const MODES = ["aesthetics", "powerlifting", "crossfit"];
const round1 = (n) => Math.round(n * 10) / 10;

/**
 * Completed workouts only, newest first. `search` matches the workout
 * name or the name of any exercise in it. `from` (inclusive) and `to`
 * (exclusive) are Dates; the client supplies them so day and month
 * boundaries follow the viewer's own timezone.
 */
export async function listCompletedSessions(userId, { search, mode, from, to, limit = 50, offset = 0 } = {}) {
  const where = ["ws.user_id = ?", "ws.status = 'completed'"];
  const params = [userId];

  if (search) {
    where.push(
      `(ws.name LIKE ? OR EXISTS (
         SELECT 1 FROM session_exercises se2
         JOIN exercises e ON e.id = se2.exercise_id
         JOIN session_sets s2 ON s2.session_exercise_id = se2.id AND s2.completed_at IS NOT NULL
         WHERE se2.session_id = ws.id AND e.name LIKE ?))`,
    );
    params.push(`%${search}%`, `%${search}%`);
  }
  if (mode && MODES.includes(mode)) { where.push("ws.training_mode = ?"); params.push(mode); }
  if (from) { where.push("ws.completed_at >= ?"); params.push(from); }
  if (to) { where.push("ws.completed_at < ?"); params.push(to); }

  const whereSql = where.join(" AND ");

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM workout_sessions ws WHERE ${whereSql}`, params);

  const [rows] = await pool.query(
    `SELECT ws.id, ws.name, ws.training_mode, ws.started_at, ws.completed_at, ws.total_volume_kg,
       (SELECT COUNT(DISTINCT se.id) FROM session_exercises se
          JOIN session_sets s ON s.session_exercise_id = se.id
          WHERE se.session_id = ws.id AND s.completed_at IS NOT NULL) AS exercise_count,
       (SELECT COUNT(*) FROM session_sets s
          JOIN session_exercises se ON se.id = s.session_exercise_id
          WHERE se.session_id = ws.id AND s.completed_at IS NOT NULL) AS completed_set_count
     FROM workout_sessions ws
     WHERE ${whereSql}
     ORDER BY ws.completed_at DESC, ws.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return {
    total: Number(total),
    sessions: rows.map((r) => ({
      id: r.id,
      name: r.name,
      trainingMode: r.training_mode,
      startedAt: r.started_at,
      completedAt: r.completed_at,
      totalVolumeKg: Number(r.total_volume_kg ?? 0),
      exerciseCount: Number(r.exercise_count),
      completedSetCount: Number(r.completed_set_count),
    })),
  };
}

function summarizeSets(rows) {
  const sets = rows.map((s) => ({
    setNumber: s.set_number,
    weightKg: s.weight_kg === null ? null : Number(s.weight_kg),
    reps: s.reps === null ? null : Number(s.reps),
    rpe: s.rpe === null ? null : Number(s.rpe),
    notes: s.notes,
  }));
  let volumeKg = 0;
  let bestOneRepMax = 0;
  for (const s of sets) {
    if (s.weightKg && s.reps) {
      volumeKg += s.weightKg * s.reps;
      bestOneRepMax = Math.max(bestOneRepMax, estimateOneRepMax(s.weightKg, s.reps));
    }
  }
  return { sets, volumeKg: round1(volumeKg), bestOneRepMax: round1(bestOneRepMax) };
}

const COMPLETED_SETS_SQL = `SELECT set_number, weight_kg, reps, rpe, notes
   FROM session_sets WHERE session_exercise_id = ? AND completed_at IS NOT NULL
   ORDER BY set_number`;

/**
 * One finished workout, with each exercise compared against the last
 * time this user did that exercise before it. Null if the workout
 * doesn't exist, isn't theirs, or isn't finished.
 */
export async function getCompletedSessionDetail(userId, sessionId) {
  const [sessionRows] = await pool.query(
    "SELECT * FROM workout_sessions WHERE id = ? AND user_id = ? AND status = 'completed' LIMIT 1",
    [sessionId, userId],
  );
  const session = sessionRows[0];
  if (!session) return null;

  const [exerciseRows] = await pool.query(
    `SELECT se.id, se.exercise_id, e.name, e.primary_muscle, e.equipment
     FROM session_exercises se JOIN exercises e ON e.id = se.exercise_id
     WHERE se.session_id = ? ORDER BY se.order_index`,
    [sessionId],
  );

  const exercises = [];
  for (const row of exerciseRows) {
    const [setRows] = await pool.query(COMPLETED_SETS_SQL, [row.id]);
    if (setRows.length === 0) continue; // planned but never done
    const current = summarizeSets(setRows);

    const [prevRows] = await pool.query(
      `SELECT se.id AS session_exercise_id, ws.id AS session_id, ws.name, ws.completed_at
       FROM session_exercises se
       JOIN workout_sessions ws ON ws.id = se.session_id
       WHERE ws.user_id = ? AND se.exercise_id = ? AND ws.status = 'completed'
         AND (ws.completed_at < ? OR (ws.completed_at = ? AND ws.id < ?))
         AND EXISTS (SELECT 1 FROM session_sets s WHERE s.session_exercise_id = se.id AND s.completed_at IS NOT NULL)
       ORDER BY ws.completed_at DESC, ws.id DESC
       LIMIT 1`,
      [userId, row.exercise_id, session.completed_at, session.completed_at, sessionId],
    );

    let previous = null;
    let comparison = null;
    if (prevRows[0]) {
      const [prevSetRows] = await pool.query(COMPLETED_SETS_SQL, [prevRows[0].session_exercise_id]);
      const prev = summarizeSets(prevSetRows);
      previous = {
        sessionId: prevRows[0].session_id,
        sessionName: prevRows[0].name,
        date: prevRows[0].completed_at,
        sets: prev.sets,
        volumeKg: prev.volumeKg,
        bestOneRepMax: prev.bestOneRepMax,
      };
      comparison = {
        volumeDeltaKg: round1(current.volumeKg - prev.volumeKg),
        oneRepMaxDeltaKg: round1(current.bestOneRepMax - prev.bestOneRepMax),
      };
    }

    exercises.push({
      sessionExerciseId: row.id,
      exerciseId: row.exercise_id,
      name: row.name,
      primaryMuscle: row.primary_muscle,
      equipment: row.equipment,
      ...current,
      previous,
      comparison,
    });
  }

  return {
    session: {
      id: session.id,
      name: session.name,
      trainingMode: session.training_mode,
      startedAt: session.started_at,
      completedAt: session.completed_at,
      totalVolumeKg: Number(session.total_volume_kg ?? 0),
      exerciseCount: exercises.length,
      completedSetCount: exercises.reduce((n, e) => n + e.sets.length, 0),
    },
    exercises,
  };
}
