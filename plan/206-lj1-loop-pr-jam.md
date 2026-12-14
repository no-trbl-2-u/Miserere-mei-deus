# 206 — A red verify-gate heals itself, and /iterate never doubles a PR

> Loop PRs stop piling up behind the `verify-gate` check: a loop PR is opened with the body the gate reads, a red `verify-gate` on a `loop:pr` PR gets the same two-try fix a red `verify-*` run gets, and `/iterate` skips an audit row an open loop PR already fixes.

## Why

### Sources

- **T, 2026-12-14, in session:** "Take a look at all the open PRs and do two things: 1) Get them through 2) Determine why the traffic jam started and plot a fix for it."
- **The jam (2026-12-13 to 2026-12-14).** Nine `loop:pr` PRs were open and none could merge: all nine had a red `verify-gate` (`.github/workflows/pr-review.yml`), so `review-wanted`, `review` and `merge` were skipped on each. Eight were `/iterate` PRs (#1928, #1929, #1931, #1932, #1933, #1934, #1935, #1936) failing `scripts/pr-retro.mjs`: "closes no chunk and its body has no "Retro:" line". One, #1925 (`/next` 177.22), failed `fail-on-parent`: its new test passed on the base and had no `// guard-test:` comment. Fixed by hand on 2026-12-14: a `Retro: clean` line on five bodies, a guard-test comment on #1925, and three duplicates closed.

### What went wrong, in order

1. **The gate arrived without its writer.** Spec 203 (RT1c) made `pr-retro.mjs` hold every `loop:pr` and `plot` PR opened on or after `RETRO_FROM` (2026-12-10, `scripts/plan/retro-local.mjs`) to a `Retro:` line when it closes no chunk. `/iterate` names the line only in a bash comment (`skills/iterate.lanes.md` Step 6, "the body ends with a `Retro: clean` line"), and `scripts/loop-land.mjs open` passes the body to `gh pr create` unchecked. The first `/iterate` PR after the date (#1928, 2026-12-13) went red, and so did every one after it.
2. **Nothing fixes a red `verify-gate`.** `.github/workflows/pr-autofix.yml` fires on a failed `workflow_run` of `verify-mechanics`, `verify-mobile`, `verify-prose` or `verify-drift` only. `verify-gate` is a job inside `pr-review.yml`, so a red one never reaches `/fix-ci`, the PR is never labelled `loop:pr-stuck`, and `/march`'s stuck list (`skills/march.lanes.md`) never names it. The PR waits until a person looks.
3. **The jam fed itself.** An `/iterate` fix ticks its AUDIT row only in its own PR, so while the PR is unmerged the row stays open on `main`, and the next tick picks the same row again: #1936 repeated #1928, and #1932 and #1935 repeated #1931. Each duplicate also failed the gate.

### What exists today

- `scripts/pr-retro.mjs --body-file <path>` checks a body before a PR is opened; nothing calls it.
- `scripts/loop-land.mjs open` refuses (exit 64) a wrong branch; it does not read the body.
- `pr-autofix.yml` runs `/fix-ci <run-id> --branch <head>` up to twice a PR, then labels `loop:pr-stuck`; `scripts/loop-pr.test.mjs` pins its filters.
- `node scripts/loop-land.mjs inflight <verb>` says whether a PR is open on `loop/<verb>-*`, not which rows it fixes.

## Design

- **Open with a body the gate passes.** `loop-land.mjs open` runs the same check as `pr-retro.mjs --body-file` (`decideRetro`, imported, with `closes` read from the branch's pending files) before `gh pr create`, and refuses (exit 64) with the gate's own reason when it would fail. It never writes the line for the run: the Retro's outcome is the verb's to say. `/iterate` Step 6, `/critique` and `/digest` say the line is required, not a comment.
- **A red `verify-gate` gets `/fix-ci`.** `pr-autofix.yml` also fires on a failed `pr-review` `workflow_run` whose `verify-gate` job failed, under the same guards (`loop:pr`, same repo, not `main`, two tries, then `loop:pr-stuck`). `/fix-ci` (`skills/fix-ci.md` §3.5) learns the gate's fixable reds: a missing or bad `Retro:` line (edit the PR body with `gh api -X PATCH`, then re-run the failed jobs, since a body edit starts no run), and a `fail-on-parent` red on a test that guards behaviour already holding (a `// guard-test: <reason>` line; a test that should pin the change is made to pin it). Any other `verify-gate` red is left for the two-try cap.
- **One PR per row.** `/iterate`'s pick skips an AUDIT or CRITIQUE row that an open `loop:pr` PR ticks: a new `node scripts/loop-land.mjs rows` lists, for each open `loop:pr` PR, the `### [ ]` → `### [x]` headings its diff ticks in `plan/AUDIT.md` and `plan/CRITIQUE.md`. The pick reads it once per tick.

### Decisions made upfront (do not ask)

- `RETRO_FROM` and the gate's rules do not change; the fix is in the writers and the healer.
- The loop never closes a duplicate PR (D86); the row check stops new ones only.

### Out of scope

- A merge queue or a cap on open loop PRs (T, 2026-12-07: no cap).

## Acceptance

- **A1** `loop-land.mjs open` with a body that has no `Retro:` line, on a branch that closes no chunk, exits 64 naming the missing line and opens nothing; with `Retro: clean`, or on a branch that adds a chunk close carrying `retro:`, it opens the PR. A test drives both through `decideRetro` with a stubbed `gh`.
- **A2** `pr-autofix.yml` fires `/fix-ci` on a failed `pr-review` run whose `verify-gate` job failed on a same-repo `loop:pr` PR, under the existing two-try cap and stuck label; `scripts/loop-pr.test.mjs` pins the trigger and its guards. `skills/fix-ci.md` §3.5 names the two fixable reds (Retro line, guard-test) and the re-run after a body edit.
- **A3** `node scripts/loop-land.mjs rows` prints each open `loop:pr` PR with the AUDIT and CRITIQUE headings its diff ticks; `skills/iterate.md`'s pick skips those rows. A test feeds it a diff that ticks one row and one that ticks none.

## Open questions

1. [T to confirm #1] `loop-land.mjs open` refuses a body without a valid `Retro:` line. Or: it appends `Retro: clean` itself and opens the PR.

## Chunks

Measure: 3 open · 0 closed · next A4

- [ ] **206.1** A loop PR opens only with a body the Retro gate passes · S · closes A1 · needs — · alias: LJ1a
  - `scripts/loop-land.mjs` (`open` imports `decideRetro` from `scripts/pr-retro.mjs`; `closesChunk` reads the branch's pending files), `scripts/loop-land.test.mjs` or `scripts/loop-pr.test.mjs`, `skills/iterate.lanes.md` Step 6, `skills/critique.md`, `skills/digest.md` (the line is required, said as prose, not a bash comment).
  - Measure: the tests pass; `loop-land.mjs open` on a scratch branch with a Retro-less body exits 64 before any push.
- [ ] **206.2** A red verify-gate on a loop PR gets the two-try fix · M · closes A2 · needs — · alias: LJ1b
  - `.github/workflows/pr-autofix.yml` (a `workflow_run` on `pr-review`, gated on the `verify-gate` job's conclusion read with `gh api .../runs/<id>/jobs`), `skills/fix-ci.md` §3.5, `scripts/loop-pr.test.mjs`.
  - Measure: the test pins the trigger, the same-repo and `loop:pr` guards and the cap; a dry run of the gate step on #1936's run (49288502953) says "fix".
- [ ] **206.3** /iterate skips a row an open loop PR already fixes · S · closes A3 · needs — · alias: LJ1c
  - `scripts/loop-land.mjs rows` (reads `pulls/<n>/files` patches for `plan/AUDIT.md` and `plan/CRITIQUE.md`, `-### [ ]` / `+### [x]` pairs), its test, and `skills/iterate.md`'s pick step.
  - Measure: the test passes; run against the 2026-12-13 PR set, #1928 and #1936 name the same row.
