#!/usr/bin/env node
// The backend has no linter or tests yet. This at least proves every file parses.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const srcDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "backend", "src");

function* jsFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* jsFiles(full);
    else if (entry.name.endsWith(".js")) yield full;
  }
}

let count = 0;
for (const file of jsFiles(srcDir)) {
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
    count++;
  } catch (err) {
    console.error(`Syntax error in ${path.relative(process.cwd(), file)}\n${err.stderr}`);
    process.exit(1);
  }
}
console.log(`Backend syntax OK (${count} files)`);
