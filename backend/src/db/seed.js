import { pool } from "../config/db.js";
import { exerciseSeed } from "./exerciseSeed.js";
import { exerciseInstructions } from "./exerciseInstructions.js";

async function main() {
  for (const ex of exerciseSeed) {
    await pool.query(
      `INSERT INTO exercises (name, category, equipment, primary_muscle, secondary_muscles, difficulty, instructions)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         category = VALUES(category),
         equipment = VALUES(equipment),
         primary_muscle = VALUES(primary_muscle),
         secondary_muscles = VALUES(secondary_muscles),
         difficulty = VALUES(difficulty),
         instructions = VALUES(instructions)`,
      [ex.name, ex.category, ex.equipment, ex.primary_muscle, ex.secondary_muscles, ex.difficulty, (exerciseInstructions[ex.name] ?? []).join("\n") || null],
    );
  }

  console.log(`Seeded ${exerciseSeed.length} exercises.`);
  await pool.end();
}

main().catch((err) => {
  console.error("Failed to seed exercises:", err.message);
  process.exit(1);
});
