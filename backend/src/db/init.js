import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import mysql from "mysql2/promise";
import { env } from "../config/env.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * CREATE TABLE IF NOT EXISTS won't add columns to a table that already
 * exists from an earlier version, and MySQL has no ADD COLUMN IF NOT
 * EXISTS. Each entry here is added only when it's missing, so db:init
 * stays safe to re-run on a database created by an older build.
 */
const COLUMN_MIGRATIONS = [
  { table: "exercises", column: "instructions", definition: "TEXT NULL" },
  { table: "exercises", column: "demo_url", definition: "VARCHAR(500) NULL" },
];

async function applyColumnMigrations(connection) {
  for (const { table, column, definition } of COLUMN_MIGRATIONS) {
    const [rows] = await connection.query(
      `SELECT 1 FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
      [env.db.database, table, column],
    );
    if (rows.length === 0) {
      await connection.query(`ALTER TABLE \`${env.db.database}\`.\`${table}\` ADD COLUMN \`${column}\` ${definition}`);
    }
  }
}

async function main() {
  const sql = readFileSync(join(__dirname, "schema.sql"), "utf8");

  // No `database` here — schema.sql creates it with CREATE DATABASE IF NOT EXISTS.
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    await applyColumnMigrations(connection);
    console.log(`Schema applied to database "${env.db.database}".`);
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error("Failed to initialize database:", err.message);
  process.exit(1);
});
