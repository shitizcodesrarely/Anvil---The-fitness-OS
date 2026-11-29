/** Epley estimated one-rep max. A single rep is its own 1RM. */
export function estimateOneRepMax(weightKg, reps) {
  if (!weightKg || !reps) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

const round1 = (n) => Math.round(n * 10) / 10;

/**
 * Turns a flat list of completed sets (newest session first) into
 * per-session summaries, all-time records, and a volume series.
 * Records are computed on read from the logged sets — nothing is
 * stored — so they can't drift out of sync with the data.
 */
export function summarizeExerciseHistory(rows) {
  const bySession = new Map();
  const records = {
    heaviestWeight: null,
    bestOneRepMax: null,
    bestSetVolume: null,
    mostReps: null,
  };

  for (const row of rows) {
    const weightKg = Number(row.weight_kg);
    const reps = Number(row.reps);
    const volume = weightKg * reps;
    const e1rm = estimateOneRepMax(weightKg, reps);

    let session = bySession.get(row.session_id);
    if (!session) {
      session = {
        sessionId: row.session_id,
        sessionName: row.session_name,
        date: row.completed_at,
        sets: [],
        volumeKg: 0,
        bestOneRepMax: 0,
      };
      bySession.set(row.session_id, session);
    }
    session.sets.push({ setNumber: row.set_number, weightKg, reps, rpe: row.rpe === null ? null : Number(row.rpe) });
    session.volumeKg += volume;
    session.bestOneRepMax = Math.max(session.bestOneRepMax, e1rm);

    const at = { weightKg, reps, date: row.completed_at, sessionId: row.session_id };
    if (!records.heaviestWeight || weightKg > records.heaviestWeight.weightKg) records.heaviestWeight = at;
    if (!records.bestOneRepMax || e1rm > records.bestOneRepMax.value) records.bestOneRepMax = { ...at, value: round1(e1rm) };
    if (!records.bestSetVolume || volume > records.bestSetVolume.value) records.bestSetVolume = { ...at, value: round1(volume) };
    if (!records.mostReps || reps > records.mostReps.reps) records.mostReps = at;
  }

  const sessions = [...bySession.values()].map((s) => ({
    ...s,
    volumeKg: round1(s.volumeKg),
    bestOneRepMax: round1(s.bestOneRepMax),
  }));

  return {
    records,
    sessions,
    volumeSeries: [...sessions].reverse().map((s) => ({ date: s.date, volumeKg: s.volumeKg })),
  };
}
