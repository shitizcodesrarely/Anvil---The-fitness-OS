/**
 * MOCK DATA — isolated on purpose.
 *
 * Shaped after the DrawDB reference (workout_sessions, session_logs,
 * body_metrics, nutrition_logs, achievements, user_stats) so that
 * swapping `useDashboardData` over to a real `GET /api/dashboard`
 * later doesn't change any component below it — only this file goes
 * away.
 */
export const mockDashboard = {
  streak: { currentDays: 12, longestDays: 31 },
  xp: { level: 14, currentXp: 2380, xpForNextLevel: 3000 },

  todayWorkout: {
    id: "w_2001",
    name: "Push Day — Strength",
    trainingMode: "powerlifting",
    exerciseCount: 6,
    estimatedMinutes: 55,
  },

  weeklyActivity: [
    { day: "Mon", volumeKg: 4200, completed: true },
    { day: "Tue", volumeKg: 0, completed: false },
    { day: "Wed", volumeKg: 5100, completed: true },
    { day: "Thu", volumeKg: 3800, completed: true },
    { day: "Fri", volumeKg: 0, completed: false },
    { day: "Sat", volumeKg: 4600, completed: true },
    { day: "Sun", volumeKg: 0, completed: false },
  ],

  recentWorkouts: [
    { id: "ws_881", name: "Pull Day", date: "2026-09-21", durationMinutes: 62, volumeKg: 5320, prCount: 1 },
    { id: "ws_880", name: "Leg Day", date: "2026-09-19", durationMinutes: 71, volumeKg: 6100, prCount: 0 },
    { id: "ws_879", name: "Push Day", date: "2026-09-17", durationMinutes: 58, volumeKg: 4200, prCount: 2 },
  ],

  personalRecords: [
    { id: "pr_1", exercise: "Back squat", value: "140 kg", changeLabel: "+5 kg", date: "2026-09-19" },
    { id: "pr_2", exercise: "Bench press", value: "102.5 kg", changeLabel: "+2.5 kg", date: "2026-09-17" },
    { id: "pr_3", exercise: "Deadlift", value: "180 kg", changeLabel: "+7.5 kg", date: "2026-09-12" },
  ],

  bodyMetrics: {
    currentWeightKg: 82.4,
    changeFourWeeksKg: -1.8,
    history: [
      { label: "W1", weightKg: 84.2 },
      { label: "W2", weightKg: 83.9 },
      { label: "W3", weightKg: 83.4 },
      { label: "W4", weightKg: 82.9 },
      { label: "W5", weightKg: 82.7 },
      { label: "W6", weightKg: 82.4 },
    ],
  },

  muscleVolume: [
    { muscle: "Back", setCount: 18 },
    { muscle: "Legs", setCount: 16 },
    { muscle: "Chest", setCount: 12 },
    { muscle: "Shoulders", setCount: 9 },
    { muscle: "Arms", setCount: 8 },
  ],

  nutritionToday: {
    calories: { current: 1840, target: 2400 },
    proteinG: { current: 142, target: 190 },
  },

  achievementsPreview: [
    { id: "ach_1", label: "30-day streak", unlocked: false, progress: 40 },
    { id: "ach_2", label: "First 100kg squat", unlocked: true },
    { id: "ach_3", label: "50 workouts logged", unlocked: true },
  ],
};
