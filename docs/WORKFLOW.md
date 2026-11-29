# Working on ANVIL: VS Code and GitHub

## One-time setup

1. Install Node.js (current LTS), Git and VS Code. Run `git --version` and `node -v` to confirm.
2. Clone the repo (VS Code: `Ctrl+Shift+P`, then `Git: Clone`).
3. Open `anvil.code-workspace` (File, Open Workspace from File). VS Code will offer to install the
   recommended extensions. Accept.
4. Terminal, Run Task, `Install all dependencies` (or `npm run install:all`).
5. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.
   Fill in your database credentials and a long random `JWT_SECRET`. `.env` files are ignored by
   Git, so they are never committed. Never put secrets anywhere else.
6. Make sure MySQL is running, then run the tasks `Backend: create tables` and
   `Backend: seed exercises`.
7. Run the task `Run ANVIL (backend + frontend)`. Open http://localhost:5173.

## The loop for every new feature

Every change, however small, follows the same path:

```
git switch main
git pull                          # get the latest main
git switch -c feat/short-name     # a branch for this one change
# ...make or apply the change...
npm run check                     # lint, build, backend syntax
git add .                         # stage: choose what goes into the snapshot
git commit -m "feat(history): add calendar view"
git push -u origin feat/short-name
```

Then on GitHub click **Compare & pull request**, read the **Files changed** tab, wait for the CI
check to go green, and **Merge**. Back in VS Code: `git switch main`, `git pull`.

Commit message style: `type(area): what changed`. Types: `feat` (new capability), `fix`, `docs`,
`refactor`, `chore`. One logical change per commit. Add a line to `CHANGELOG.md` for each feature.

In VS Code you can do all of this from the Source Control panel and the branch name in the
bottom-left corner. The commands above are what it runs for you.

## One repository, one copy of the website

There is only ever one copy of ANVIL: this repository. You never add a second copy, and you never
merge two whole copies. Whatever Claude sends is compared with your repo, and Git then shows you
only what is different.

## Applying an update from Claude

Claude sends a **feature pack**, which holds only what changed for that feature:

- `anvil-<feature>.patch` (preferred): one file describing the exact changes.
- `anvil-<feature>-files.zip` (fallback): the same changes as ordinary files, plus a `DELETED.txt`
  listing anything that was removed.

### With the patch

1. `git switch main`, `git pull`, then `git switch -c feat/<feature>`.
2. Save the `.patch` file somewhere outside the repo (Downloads is fine).
3. Preview it. Neither command changes anything:
   - `git apply --stat "C:\path\to\anvil-feature.patch"` lists the files it touches.
   - `git apply --check "C:\path\to\anvil-feature.patch"` prints nothing if it fits your code, and
     tells you which file does not if it doesn't.
4. Apply it: `git apply --3way "C:\path\to\anvil-feature.patch"`. If you have edited the same
   lines yourself, `--3way` marks the conflict in the file for you to resolve in VS Code, instead of
   overwriting your work.
5. Review the changes in Source Control, run `npm run check`, run the app and try the feature, then
   commit, push and open a pull request as above.

### With the files zip

Extract it into a folder outside the repo, then:

```
node scripts/apply-update.mjs "C:\path\to\extracted-folder"           # preview, changes nothing
node scripts/apply-update.mjs "C:\path\to\extracted-folder" --apply   # apply
```

Only the files in the pack are added or changed, and only the files listed in `DELETED.txt` are
removed. Everything else in your repo is left alone.

### If the patch will not apply

It means your code differs from the code Claude started from. Push your work to GitHub first, tell
Claude, and Claude will rebuild the pack against your actual repo. This is why the order in the next
section matters.

### Full snapshots (rare)

If you are ever sent a whole-project zip (it has `frontend/` and `backend/` folders), the same
script handles it: `node scripts/apply-update.mjs <folder>`. In that mode it mirrors the whole
snapshot, so files missing from it show up as `D`. Read the list before using `--apply`.

The script refuses to run on `main` or with uncommitted changes to tracked files, so an update
always arrives as its own reviewable branch. It never overwrites a file Git is not tracking.

The very first import, before `scripts/apply-update.mjs` exists in your repo, is just: extract the
whole-project zip into the cloned folder, replace `README.md` when asked, then follow the loop above.

## Keeping Claude in sync with your code

If you edit code in VS Code, Claude does not know. To avoid a later update overwriting your work:

- Push your changes to GitHub first.
- When you ask for the next feature, say so and give the repo URL. Claude clones the latest `main`
  and builds on top of your actual code, so your edits are part of what it starts from.
- Never apply an old patch or zip on top of newer work of your own.

## Rules

- Never commit `.env`, passwords, API keys or tokens. If one is ever committed, consider it
  leaked: rotate it, don't just delete it.
- Work on a branch. `main` should always run.
- Small, frequent commits beat one huge one.
