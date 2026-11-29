#!/usr/bin/env node
/**
 * Mirrors an extracted ANVIL update into this repository, so you can review it in
 * VS Code Source Control and commit it.
 *
 * Why a script and not "unzip over the top"? Unzipping adds and overwrites files, but
 * it never deletes files that were renamed or removed in the update, so stale copies
 * pile up. This script handles all three: added, modified and deleted.
 *
 *   node scripts/apply-update.mjs <folder-with-frontend-and-backend>            (dry run)
 *   node scripts/apply-update.mjs <folder-with-frontend-and-backend> --apply    (do it)
 *
 * Flags: --no-delete   never delete anything, only add and modify
 *        --allow-main  allow applying while on main or master (not recommended)
 *        --allow-dirty allow applying with uncommitted changes (not recommended)
 *
 * Two kinds of update folder are understood:
 *   - a full snapshot (has frontend/ and backend/): files missing from it are deleted
 *   - a feature pack (has a DELETED.txt, one path per line): only the files in the pack
 *     are added or changed, and only the files listed in DELETED.txt are removed
 *
 * Never touched: .git, node_modules, dist, .env, logs. Only files Git already tracks
 * can be deleted, so files you have not added to Git are never removed.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const positional = args.filter((a) => !a.startsWith("--"));
const apply = flags.has("--apply");

const IGNORED_NAMES = new Set([".git", "node_modules", "dist", ".env", ".DS_Store", "Thumbs.db"]);
const NEVER_DELETE = new Set(["scripts/apply-update.mjs"]);
const isIgnored = (name) => IGNORED_NAMES.has(name) || name.endsWith(".log");

function die(message) {
  console.error(`\nError: ${message}\n`);
  process.exit(1);
}

function git(...gitArgs) {
  return execFileSync("git", gitArgs, { cwd: repoRoot, encoding: "utf8" });
}

const DELETED_LIST = "DELETED.txt";
const isUpdateRoot = (dir) =>
  fs.existsSync(path.join(dir, DELETED_LIST)) ||
  (fs.existsSync(path.join(dir, "frontend")) && fs.existsSync(path.join(dir, "backend")));

if (!positional[0]) {
  die("Give the folder you extracted the update into.\n  node scripts/apply-update.mjs <folder> [--apply]");
}

let source = path.resolve(positional[0]);
if (!fs.existsSync(source) || !fs.statSync(source).isDirectory()) die(`Not a folder: ${source}`);

// Zip tools often wrap everything in one extra folder; step into it.
if (!isUpdateRoot(source)) {
  const subfolders = fs
    .readdirSync(source, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !isIgnored(d.name));
  if (subfolders.length === 1 && isUpdateRoot(path.join(source, subfolders[0].name))) {
    source = path.join(source, subfolders[0].name);
  }
}
if (!isUpdateRoot(source)) {
  die(`${source} is not an ANVIL update. It needs frontend/ and backend/ folders (full snapshot) or a ${DELETED_LIST} file (feature pack).`);
}
if (path.resolve(source) === repoRoot) die("The update folder is the repository itself.");

try {
  git("rev-parse", "--is-inside-work-tree");
} catch {
  die("This is not a Git repository.");
}

const branch = git("rev-parse", "--abbrev-ref", "HEAD").trim();
// Untracked files are not "changes" to protect (Git can't lose them); only tracked edits are.
const dirty = git("status", "--porcelain", "--untracked-files=no").trim().length > 0;

if (apply && !flags.has("--allow-main") && (branch === "main" || branch === "master")) {
  die(
    `You are on '${branch}'. Create a branch for this change first, for example:\n  git switch -c feat/my-feature\nThen run this again.`,
  );
}
if (apply && dirty && !flags.has("--allow-dirty")) {
  die("You have uncommitted changes. Commit or stash them first, so this update shows up on its own.\n  git status");
}

function listFiles(root) {
  const out = new Map(); // posix relative path -> absolute path
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (isIgnored(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) out.set(path.relative(root, full).split(path.sep).join("/"), full);
    }
  })(root);
  return out;
}

function sameContent(a, b) {
  const bufA = fs.readFileSync(a);
  const bufB = fs.readFileSync(b);
  if (bufA.equals(bufB)) return true;
  if (bufA.includes(0) || bufB.includes(0)) return false; // binary: bytes must match
  const norm = (buf) => buf.toString("latin1").replace(/\r\n/g, "\n"); // ignore CRLF vs LF
  return norm(bufA) === norm(bufB);
}

const sourceFiles = listFiles(source);
const isFeaturePack = sourceFiles.has(DELETED_LIST);
sourceFiles.delete(DELETED_LIST); // bookkeeping file, never copied into the repo

function readDeletedList() {
  const lines = fs.readFileSync(path.join(source, DELETED_LIST), "utf8").split(/\r?\n/);
  return lines
    .map((l) => l.trim().replace(/\\/g, "/"))
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      if (path.isAbsolute(l) || l.split("/").includes("..")) die(`Unsafe path in ${DELETED_LIST}: ${l}`);
      return l;
    });
}
const tracked = git("ls-files", "-z").split("\0").filter(Boolean);

const added = [];
const modified = [];
let unchanged = 0;
for (const [rel, abs] of sourceFiles) {
  const target = path.join(repoRoot, rel);
  if (!fs.existsSync(target)) added.push(rel);
  else if (sameContent(abs, target)) unchanged++;
  else modified.push(rel);
}
// An update must never silently overwrite a file Git doesn't know about.
const trackedSet = new Set(tracked);
const untrackedCollisions = modified.filter((rel) => !trackedSet.has(rel));
if (apply && untrackedCollisions.length) {
  die(
    `These files exist in your folder but are not tracked by Git, and the update would overwrite them:\n  ${untrackedCollisions.join("\n  ")}\nMove them elsewhere or add them to Git first.`,
  );
}

let deleted;
if (flags.has("--no-delete")) {
  deleted = [];
} else if (isFeaturePack) {
  // Only what the pack says was removed, and only if Git actually tracks it.
  deleted = readDeletedList().filter((rel) => trackedSet.has(rel) && !NEVER_DELETE.has(rel));
} else {
  deleted = tracked.filter((rel) => !sourceFiles.has(rel) && !NEVER_DELETE.has(rel) && !rel.split("/").some(isIgnored));
}

console.log(`\nUpdate source: ${source}`);
console.log(`Update type:   ${isFeaturePack ? "feature pack (only the changes)" : "full snapshot (mirrors everything)"}`);
console.log(`Repository:    ${repoRoot} (branch: ${branch}${dirty ? ", has uncommitted changes" : ""})\n`);
for (const f of added.sort()) console.log(`  A  ${f}`);
for (const f of modified.sort()) console.log(`  M  ${f}`);
for (const f of deleted.sort()) console.log(`  D  ${f}`);
console.log(`\n${added.length} added, ${modified.length} modified, ${deleted.length} deleted, ${unchanged} unchanged.`);

if (!apply) {
  console.log("\nDry run: nothing was changed. If this looks right, run it again with --apply.");
  if (deleted.length) {
    console.log("Check the D lines. If one is a file you added yourself, use --no-delete or restore it afterwards.");
  }
  process.exit(0);
}

for (const rel of [...added, ...modified]) {
  const target = path.join(repoRoot, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(sourceFiles.get(rel), target);
}
for (const rel of deleted) {
  fs.rmSync(path.join(repoRoot, rel), { force: true });
  // tidy up folders the deletion left empty
  let dir = path.dirname(path.join(repoRoot, rel));
  while (dir !== repoRoot && fs.existsSync(dir) && fs.readdirSync(dir).length === 0) {
    fs.rmdirSync(dir);
    dir = path.dirname(dir);
  }
}

console.log("\nApplied. Next:\n  1. Open the Source Control panel in VS Code and review every change.\n  2. npm run check\n  3. Commit, push, and open a pull request (see docs/WORKFLOW.md).\n");
