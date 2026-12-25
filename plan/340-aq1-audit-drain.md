# 340 — The AUDIT queue drains as fast as it fills

> One `/march` tick a day closes up to twelve AUDIT rows in one PR, the filer stops filing a row again for the test that just closed it, and a truth run files one row for a real drift and none for a moved ledger. The digest says each day whether the queue is draining.

## Why

### Sources

- **T, 2026-12-25:** "Figure out what we can do to clean up the AUDIT file. It's just been getting worse and worse. Do I just need to run iterate? Do I need to plot an audit spec? Is something in the AI harness not working?" Then: "First determine if there's not already a fix spec'd for any, then make sure they're all still accurate, then sweep, then plot".
- **T's answers, 2026-12-25** (asked in session before this spec was written): the drain is a daily sweep tick; review MEDs stay one row per finding; the filer skips a backfill test's echo; the spec sits in table order.
- **T, 2026-11-24** (`AGENTS.md`, "Pull requests"): a `pass` verdict is final for its PR, and its MEDs are filed to `plan/AUDIT.md`, one row per real finding, for `/iterate` to fix in its own PR. This spec keeps that.
- **`plan/CANDIDATES.md`**, three rows this spec takes up: "Review MEDs on passing PRs have a drain" (score 6.0, 2026-12-07), "The truth run tells a moved ledger from a balance drift" (score 7.0, 2026-10-29), and the queue half of "Remove, don't tick" (owner, 2026-10-11), which the weekly prune already does.
- **The sweep of 2026-12-25** (#2365, #2366, #2367, #2368): every open row was checked against `main`, then closed or fixed by hand in one session. Its counts are the measurements below.

### What was measured (2026-12-25, `plan/AUDIT.md` history on `main`)

- Open rows went from 14 on 2026-12-16 to 168 on 2026-12-25.
- About 19 rows were filed a day from 2026-12-17 to 2026-12-25. About 2 a day were closed, outside one hand sweep on 2026-12-24.
- The 168 open rows were 87 review MEDs from 54 merged PRs, 66 measured-drift rows, and 15 others.
- Of the 102 rows that were not drift, checked one by one: 73 still true, 16 already fixed or not reproducible, 13 waiting on a person.
- Of the 73 still true, 39 asked only for a test. 65 were size XS or S.
- All 66 drift rows came from three deliberate changes: three foes' levels re-pinned (28 rows), Chapter 1 paying less experience (14), and the Saint Beneath rebuilt (24). None was a surprise.
- The sweep fixed 55 rows in about 90 minutes with six Sonnet builders, in three PRs.
- #2366 fixed 24 rows. Its review filed 4 new ones on merge, each saying a new test passes on the base. The rows it closed had asked for exactly those tests.
- The loop itself is healthy: `march` ran 12 ticks a day, all green.

### What exists (read in code, 2026-12-25, at 67a5b0e2)

- **`/iterate` fixes one row a tick** (`skills/iterate.lanes.md`, "Top 1 non-`content` finding wins"), and `/march` reaches it only when no chunk is ready and `/expand` is not due (`skills/march.md` §1). With a full roadmap that is almost never.
- **`scripts/pr-file-meds.mjs`** files one row per MED of every merged PR whose verdict is `pass`. It skips a MED only when its `file:line` and its text both already stand in `AUDIT.md` (`alreadyFiled`). It rescans the last 30 merges on each push to `main`, so a reworded row is filed again (footgun `fold-refiles-meds`).
- **A test that passes on the base** is found by the review's `parent-tests` step (`scripts/eval/parent-replay-lib.mjs`). On an added file the `verify-gate` accepts a `// guard-test: <reason>` comment (`guardReason` in `scripts/pr-review.mjs`). On a changed file there is no such way out, and the reviewer writes a `[tests]` MED.
- **`scripts/measured-truth.mjs`** files one `[content]` row and one GitHub issue for every fight, deck and metric past a threshold (`fileDrifts`). `compare` in `scripts/measured-compare.mjs` matches cells by fight, deck and spread and never reads `playerLevel` or `enemyLevel`, though each history line records both.
- **`docs/reports/measured/expected-drift.json`** (99.37, shipped 2026-12-24) keeps a drift a brief named out of AUDIT. It is `[]` today, and all three runs above predate it.
- **`scripts/plan-prune.mjs`** moves a ticked AUDIT row to `plan/ARCHIVE-queues.md` once it is 3 days old, weekly, and `scripts/check-plan-size.mjs` fails the root tests past 2800 lines. This spec changes neither.
- **`/march` lanes** (`skills/march.lanes.md`): a `pre` lane with `when: script <path>` runs when the script exits 0, yields to the Asap lane, and may end the tick. `Lanes off: <name>` in `plan/bearings.md` turns one off.
- **`/iterate` never picks a `content` row** (D88). The loop does not close them either, so each drift row waits for T.

## Design

Nothing in the game changes: no rule, number, card, screen or save field.

### The filer leaves a backfill test alone (340.1)

- A **backfill echo** is a MED that meets all three:
  - its Where is a test file (`.test.` in the name);
  - the merged PR ticked an AUDIT row that names that test file or the file it tests (the same name without `.test`, `.engine.test` or `.screen.test`), by path or by base name, in the row's title or its `detail`;
  - its text says the test passes without the change: `could-not-fail`, `could not fail`, `passes on the base`, `passes on the merge base`, `pass on the base` or `pins existing behaviour`, in any letter case.
- "The PR ticked a row" means the row is `### [ ]` at the merge's first parent and `### [x]` at the merge.
- `scripts/pr-file-meds.mjs` does not file an echo. The job summary counts them: "2 backfill echoes not filed".
- Every other MED is filed as today, one row per finding.
- The review still prints the finding on the PR. Only the second filing stops.
- The four rows #2366's merge filed are closed by this chunk, with that reason.

### The sweep (340.2)

`/iterate sweep` is a new mode in `skills/iterate.lanes.md`. Plain `/iterate` keeps its one fix.

- **The pick is a script**, `node scripts/audit-sweep.mjs pick`, so two ticks agree on it. It prints up to 12 open rows of one area.
  - Never picked: a `content` row; a row with a `- note` line dated in the last 30 days; a row an open PR already ticks; a row whose fix would need a file in `PIPELINE_PATHS` or `CONTENT_PATHS` (`scripts/pr-policy.mjs`), judged from the paths the row names.
  - A row's area comes from the paths it names: `axiomancer-mechanics/` is engine, `axiomancer-mobile/` is mobile, `scripts/`, `skills/`, `.claude/`, `.github/` and `plan/` are loop, anything else is other.
  - The area with the most rows to pick wins. On a tie, the area holding the oldest row.
  - Inside the area: oldest first, and rows from one PR's review stay together.
- **Each row is checked on `main` before anything is fixed.**
  - Already fixed, or not reproducible: ticked, with `- closed <date>: <what shows it>`.
  - Needs a person's word, a browser, a rendered baseline or game writing: left open, with `- note <date>: looked at and left open: <why>`. The note keeps the sweep off the row for 30 days. [T to confirm #1]
  - Still true: fixed.
- **The fixes are built by delegated builders**, as `/next` builds a chunk (`skills/next/build.md`): Sonnet by default, one per workspace touched.
- **A new test must be shown to fail.** The builder breaks the code the test pins, sees the test fail, and restores it. The PR body says so for each new test. This is what a backfill test has in place of failing on the base.
- **A new test file that pins what already holds carries `// guard-test: <reason>`.** The `verify-gate` fails an added test file that passes on the base without it (#2368's first run was red for this). The reason names the rows that asked for the test.
- **One PR**, `loop:pr`, on `loop/iterate-sweep-<date>`. It ticks each fixed row with `- closed <date>: fixed: <what>`. A row's title and `detail` are never reworded.
- The gates are the usual ones for the workspaces touched, plus the root tests.
- A row the sweep could not finish in the tick stays open and unnoted, so the next sweep picks it.

### One tick a day (340.3)

- A new lane in `skills/march.lanes.md`: `audit-sweep`, hook `pre`, `when: script scripts/lanes/audit-sweep-due.mjs`, run `/iterate sweep`, `return: end-tick`.
- The script exits 0 when both hold:
  - no sweep has run this UTC day (no PR, open or merged or closed, from a `loop/iterate-sweep-<today>` branch);
  - `audit-sweep.mjs pick` finds at least 6 rows. Under that, plain `/iterate` is enough. [T to confirm #2]
- The `pre` hook yields to the Asap lane, so Asap work still goes first.
- `Lanes off: audit-sweep` in `plan/bearings.md` turns it off. The bearings' "Loop knobs" gain one line that says the lane exists, what it costs (one of twelve ticks a day) and how to turn it off.
- The two numbers (12 rows, floor of 6) are named constants in the new `scripts/audit-sweep.mjs`.

### A moved ledger is not a drift, and a run files one row (340.4)

- `compare` reads the levels. A cell whose `playerLevel` or `enemyLevel` differs between the two history lines is a **ledger move**, not a drift: no row, no issue. [T to confirm #3]
- `latest.md` and the digest's measured section say it in one line: "ledger moved: N cells changed level between `<a>` and `<b>`".
- The drifts left after that, and after `expected-drift.json`, are filed as **one** `[content]` row and **one** issue for the run.
  - Title: `measured drift: N cells moved, <a> to <b>`.
  - Body: a table of fight, deck, metric, before and after; then the subject lines of the commits in `<a>..<b>` that touched `axiomancer-mechanics/src/`, so the reader sees what could have moved them.
- A run with no drift left files nothing, as today.
- `docs/truth-sources.md` says all three in its measured-truth section: a ledger move, one row per run, and that a change meant to move a fight names it in `expected-drift.json`.

### The digest says whether it drains (340.5)

- `node scripts/audit-flow.mjs` prints: open rows now; rows filed and rows closed on each of the last 7 days; the filed rows split into review MEDs, drift and other. It reads the history of `plan/AUDIT.md` and `plan/ARCHIVE-queues.md`.
- With less than 8 days of history in the clone it prints "not measured" for the days it cannot see. It never guesses.
- `/digest` puts one line of it in the day's DevLog entry (`devlog/entries/`): "AUDIT: 31 open. Last 7 days: 62 filed, 70 closed."
- When more were filed than closed over the 7 days and more than 60 rows are open, the line ends "not draining" and comes first in the entry. [T to confirm #4]

### Decisions made upfront (do not ask)

- One row per finding stays (T, 2026-11-24; confirmed 2026-12-25). The filer folds nothing.
- The sweep runs every day there are 6 rows to pick, not only past a cap (T, 2026-12-25).
- Table order, no Asap entry (T, 2026-12-25).
- `/iterate` still never picks a `content` row (D88). The drift row is still `[content]` and still T's.
- A `pass` verdict stays final. The sweep's own PR is reviewed like any other, and its MEDs are filed like any other, less the echoes.
- The kit's `skills/iterate.md` and `skills/march.md` are not edited. Everything goes in the two lanes files.
- The prune's ages and budgets do not change.
- A sweep PR that touches no pipeline or content path merges on a green review, like any `loop:pr` PR.

### Out of scope

- What the review counts as a MED. 39 of 73 true rows asked only for a test; whether the review should ask less is T's to raise.
- A cap on open rows that stops other work.
- Removing ticked rows at once (the rest of "Remove, don't tick").
- The rows the 2026-12-25 sweep left open with a note. The first sweeps skip them for 30 days; they wait on T, a browser or a baseline.
- The Settings line that still says sound effects are to come. It is filed in `plan/CRITIQUE.md`.

## Contracts

```js
// scripts/pr-file-meds.mjs
/** The AUDIT rows a merge ticked: open at its first parent, ticked at the merge. */
export function tickedRows(auditBefore, auditAfter)   // -> Array<{ title: string, body: string }>
/** Whether a MED only says a test the PR's ticked rows asked for passes on the base. */
export function isBackfillEcho(med, ticked)           // -> boolean

// scripts/audit-sweep.mjs
export const SWEEP_ROWS = 12
export const SWEEP_FLOOR = 6
export const NOTE_DAYS = 30
/** `pick` prints { area, rows: [{ title, date, pr, paths }] }; `--count` prints the number alone. */

// scripts/measured-compare.mjs: compare() returns
// { drifts: Drift[], ledgerMoves: Array<{ key, playerLevel: [a, b], enemyLevel: [a, b] }> }
```

## Acceptance

- **A1** Given the four findings #2366's review raised, word for word, and the rows #2366 ticked, the filer files none of them and its summary counts four echoes.
- **A2** A `[tests]` MED on one of those files with other words is filed. So is a could-not-fail MED on a test file no ticked row names.
- **A3** The four rows filed from #2366 are ticked in `plan/AUDIT.md` with the reason.
- **A4** On a fixture AUDIT file, `audit-sweep.mjs pick` returns rows of one area only, at most 12, oldest first with one PR's rows together, and none that is `content`, noted in the last 30 days, ticked by an open PR, or on a pipeline or content path.
- **A5** The same fixture picked twice gives the same rows in the same order.
- **A6** `skills/iterate.lanes.md` holds the sweep mode: check each row on `main` first, close a stale one with its reason, note one that waits on a person, prove each new test can fail, give an added backfill test file its `guard-test:` reason, never reword a row, one PR.
- **A7** A sweep run on `main` by the build's own tick closes or notes every row it picked, and its PR body names each row and, for each new test, how it was shown to fail.
- **A8** `audit-sweep-due.mjs` exits 0 with 6 rows to pick and no sweep PR today; it exits 1 with 5 rows, and with a sweep PR from today in any state.
- **A9** `skills/march.lanes.md` holds the `audit-sweep` lane, `scripts/plan/lanes.mjs march pre` lists it, and `Lanes off: audit-sweep` drops it.
- **A10** Two history lines that differ only in a cell's `playerLevel`, or only in its `enemyLevel`, give a ledger move and no drift, whatever its win rate did.
- **A11** A run with three drifted cells writes one AUDIT row and opens one issue, with three table lines and the engine commits of the range. A run with none writes no row.
- **A12** Replayed over the three runs of 2026-12-24 that end at `e1cca02`, `a45f47c9f` and `bd100a8` in `docs/reports/measured/history.jsonl`, the new compare files at most one row a run, where the old one filed 28, 14 and 24.
- **A13** `audit-flow.mjs`, on a scratch repository with a known history, prints the open count and each day's filed and closed counts, and "not measured" for a day before the clone's first commit.
- **A14** The digest's entry carries the AUDIT line, and it reads "not draining" only when more were filed than closed and more than 60 are open.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] A row the sweep cannot close because it waits on a person gets a dated note and is skipped for 30 days. Default: yes. Or: also list it in `plan/NEEDS_T.md`; or skip it for good until someone edits it.
2. [T to confirm #2] The sweep runs only when at least 6 rows can be picked. Default: 6. Or: 1, so it runs every day there is anything; or 12, so it runs only for a full batch.
3. [T to confirm #3] A foe whose level changed is a ledger move too, so its fights file no drift row that run. Default: yes, since its old numbers measured a different foe. Or: only the player's level counts, and a re-levelled foe still files.
4. [T to confirm #4] The digest calls the queue "not draining" past 60 open rows with more filed than closed in 7 days. Default: 60. Or: another number; or no warning, the line alone.

## Chunks

Measure: 14 open · 0 closed · next A15

- [ ] **340.1** The filer leaves a backfill test alone · S · closes A1, A2, A3 · needs — · alias: AQ1a
  - Owns: `tickedRows` and `isBackfillEcho` in `scripts/pr-file-meds.mjs`, its test, and the four #2366 rows in `plan/AUDIT.md`. `pr-file-meds.mjs` is a pipeline path, so T merges this one.
- [ ] **340.2** A sweep closes up to twelve rows in one PR · M · closes A4, A5, A6, A7 · needs — · alias: AQ1b
  - Owns: the new `scripts/audit-sweep.mjs` and its test (listed in the root `package.json` `test` script if it sits outside the globs), the sweep mode in `skills/iterate.lanes.md`, and one real sweep as proof. Row shapes to parse are the ones in `plan/AUDIT.md` today; a row with no path is area "other".
- [ ] **340.3** One tick a day goes to the sweep · S · closes A8, A9 · needs 340.2 · alias: AQ1c
  - Owns: the new `scripts/lanes/audit-sweep-due.mjs` and its test, the lane block in `skills/march.lanes.md`, the knob line in `plan/bearings.md`. The lane must not fire `/plot`, `/messy`, `/pilot` or `/heads-down` (`scripts/loop-pr.test.mjs`).
- [ ] **340.4** A moved ledger is not a drift, and a run files one row · M · closes A10, A11, A12 · needs — · alias: AQ1d
  - Owns: `compare`, `fileDrifts`, `auditRowTitle`, `renderAuditRow`, `openDriftIssue` and `renderDigestSection` in `scripts/measured-compare.mjs`, their callers in `scripts/measured-truth.mjs`, both test files, the recipe in `skills/digest.md`, and the measured-truth section of `docs/truth-sources.md`. `splitExpected` and `expected-drift.json` keep their shape.
- [ ] **340.5** The digest says whether the queue drains · S · closes A13, A14 · needs — · alias: AQ1e
  - Owns: the new `scripts/audit-flow.mjs` and its test, an `audit:flow` script in the root `package.json`, and the entry's line in `skills/digest.md`.
