# 199 — A chunk's close says how its Retro went, and a PR that skips it goes red

> Every closing verb is meant to end with a Retro, but the Retro leaves no mark: a clean one is a phrase in a chat report, so "skipped" and "clean" look the same. In the month to 2026-12-06 the loop settled 190 chunk closes and wrote 2 `lessons: retro` commits. This spec makes each close carry a `retro:` line in its pending file, which `plan-check` requires on the PR, and gives the PRs that close nothing a `Retro:` line in their body.

## Why

### Sources

- **`plan/AUDIT.md`, the open `[process]` row "Closing ticks skip the Retro" (R11 watch, 2026-10-31).** `/iterate` looked at it on 2026-11-22 and left it open: a guard needs the retro's outcome recorded where a lint can read it first. T triaged it to `/plot` on 2026-12-06.
- **Re-measured 2026-12-06 on `origin/main`** (history fetched back to 2026-10-25; the checkout is shallow):
  - `git log origin/main --since=2026-11-06 --grep='^lessons: retro'`: **2** commits, both on 2026-11-06 (`plot 155`, `fix-ci 4`), none since. The window 2026-10-25 to 2026-11-06 held **38**.
  - Chunk closes settled in the same window (`plan/ARCHIVE.md` lines added since 2026-11-06, spec-complete lines left out): **190**. Pending close files added to `plan/pending/` in it: **137**.
  - Of those 137, **48** name a footgun (`footguns:` with a slug, or a `## Footguns` section) and **2** mention a retro at all. The other **89** left no trace, and nothing tells a clean retro from one that never ran.
  - The prefix this row counted no longer matches what closers write (`plan: close N`, `plan: settle N`), which is why a commit-pair lint would pass on nothing.

### What exists today

- **The Retro** is `skills/march.md` §3 "Retro", which now lives in `skills/march.lanes.md` notes ("### Retro"). Step 5 says "retro: clean" is valid and needs no commit; a lesson is a `lessons: retro <verb> <N>` commit or an edit to `plan/lessons.md`, and a trap is a pending file's `footguns:` or `## Footguns`.
- **`skills/next.md` Step 6** says the same and puts "retro: clean" in the run report. The report is chat, not the repo.
- **Which closing paths end with no mark.** All of them share one cause (no artifact for a clean outcome); they differ in where the Retro is meant to run:
  - *`/next` and `/ship-a-chunk` via a `loop:pr` PR* (the bulk, 190 closes): Retro in Step 6, clean outcome written nowhere. The pending close is the one file such a PR always carries.
  - *`/heads-down`*: each iteration is a full `/next`, so the same. `skills/heads-down.md` does not mention the Retro.
  - *`/pilot`*: workers run `/next` and the lead's digest is "not a lessons log" (`skills/pilot.md` Step 5), so the Retro is each worker's alone, unchecked.
  - *`/review-fix`* (`skills/review-fix.md`): **no Retro step at all**; the loop-pr test's list of verbs that must name it (`scripts/loop-pr.test.mjs`, "each run the Retro") leaves it out.
  - *`/fix-ci`*: has the step (Step 8, "plan-only; push `main`") but a fix of red `main` is a direct push (D84), so there is no PR to carry a mark.
  - *`/iterate`, `/critique`, `/plot`*: the step exists and "rides the PR"; a clean outcome again leaves nothing.
  - *The merge-job settle on `main`* (`scripts/pr-settle.mjs`, from `pr-resolve`'s scan): runs after the merge, so a missing field found there cannot be fixed by the author. It is the wrong place to enforce; `plan-check` on the PR is the right one.
- **The pending close** is `plan/pending/<chunk id>.md`, parsed by `scripts/plan/pending.mjs` (a kit file with `// Miserere:` local lines, such as `absorb:`). `plan-check` reads every pending file through `settledView` (`scripts/plan/settled.mjs`), and runs in the root `npm test` and in `pr-review.yml`, so a problem in a pending file fails the PR before the merge job settles it.
- **Telemetry** (`telemetry/`, the `tick-end` row) is hook-owned, per session, and a clean Retro writes nothing there either. It records that a tick ended, not what its Retro found, so it is not the place.

## Design

- **One record, in the file the PR already carries.** A chunk's pending close gains a front-matter key `retro:`. Its value is `clean`, or a comma list of what the Retro filed:
  - `lesson:<slug>`: the run added or bumped that lesson in `plan/lessons.md` (in the same PR).
  - `footgun`: the run named a trap, in `footguns:` or `## Footguns` of the same file.
  - `needs-t:<slug>`: the trap is only T's to fix and sits in `plan/NEEDS_T.md` (D94).
  - `clean` stands alone.
- **Checked where it can still be fixed.** A new local module, `scripts/plan/retro-local.mjs` (Miserere's, the way `retire-local.mjs` is), holds the rules; `settledView` calls it, so `plan-check` fails the PR. Rules, for a pending file that has `close:`:
  - missing `retro:` fails, for a file dated on or after `retroFrom`; an earlier date passes (so a PR cut before this lands is not stranded);
  - `clean` together with `footguns:` or `## Footguns` is a contradiction and fails;
  - `footgun` with neither fails; a `lesson:` or `needs-t:` slug that is not in `plan/lessons.md` or `plan/NEEDS_T.md` fails.
- **Settle on `main` never blocks on it.** `parsePending` accepts the key and checks its grammar only (a malformed value is an error, as any front-matter line is). A missing or unproven `retro:` is a `plan-check` failure, not a parse error: when settle meets one on `main` (an attended push, a PR cut before `retroFrom`) it prints a warning and still settles, because a close the author can no longer fix must not be stranded.
- **A PR with no close gets a body line.** Iterate, critique, plot and review-fix PRs carry no chunk close. A new `scripts/pr-retro.mjs` reads the PR body for a `Retro:` line (same value grammar) on every `loop:pr` and `plot` PR whose diff holds no pending close, and `pr-review.yml` runs it beside `plan-check`. `nexus-sync` and telemetry-only PRs are exempt.
- **The skills name it.** The pending-close template in `skills/next/land.md`'s Miserere block shows `retro:`; the Retro notes (`skills/march.lanes.md`, step 5) say a clean Retro is recorded as `retro: clean`, not left to the report; `skills/review-fix.md` gains the Retro step it never had (the PR body's `Retro:` line); `skills/heads-down.md` and `skills/pilot.md` say each worker's close carries it.
- **A measure, from git.** Settle deletes a pending file, so the record lives in the commit that added it. `scripts/plan/retro-report.mjs --since <date>` counts closes added to `plan/pending/` and how many carry each outcome, so the AUDIT row's number can be re-taken at any time.

### Decisions made upfront (do not ask)

- **The field, not telemetry and not a commit pair.** The pending close is the only artifact every shipping PR already has, it is parsed by a tool that fails the PR, and a `retro:` value is a fact a lint can read. A clean Retro writing nothing is the whole bug.
- **`retroFrom` is a date in `retro-local.mjs`**, set by 199.1's builder to the day after its PR merges. It is a constant, not a config key, because `scripts/plan/config.mjs` is the kit's file.
- **Edits to the kit's `scripts/plan/pending.mjs` and `settled.mjs` are `// Miserere:` lines** (the key in `KEYS`, the grammar call, the `settledView` hook), with a row in `docs/nexus-deviations.md` as the `absorb:` row has.
- **Direct pushes are out of scope** (a fix of red `main`, D84, and attended sessions at T's word). They have no PR to carry a mark. `skills/fix-ci.md` Step 8 keeps its `lessons: retro` commit; the gap is named, not hidden.
- **No new `plan/` file and no ladder change.** What counts as a lesson, the 2x rule and the caps stay as `plan/lessons.md` states them; this spec only records that the step ran.

### Out of scope

- Whether a recorded `clean` is true. The check proves the Retro was answered, not that the answer was honest; the adversarial review reads the diff for what a clean Retro missed.
- Rewriting the Retro's steps (0 to 5). Only where its outcome is written changes.

## Acceptance

- **A1** `retro:` is a front-matter key `parsePending` accepts: `clean`, or a comma list of `lesson:<slug>`, `footgun` and `needs-t:<slug>`. `clean` with anything else, an unknown token or an empty value is a named error. A file without the key still parses.
- **A2** `plan-check` fails a pending file that has `close:` and a `date:` on or after `retroFrom` but no `retro:`, naming the file; the same file dated before `retroFrom` passes. Settle on `main` warns about it and still settles.
- **A3** `plan-check` fails `retro: clean` on a file that also has `footguns:` or `## Footguns`, `retro: footgun` on one that has neither, and a `lesson:` or `needs-t:` slug that is not in `plan/lessons.md` or `plan/NEEDS_T.md`.
- **A4** Tests pin A1 to A3, including that the pending files on `main` when the chunk lands still pass, and `plan/pending/README.md` documents the key and `docs/nexus-deviations.md` has its row.
- **A5** `skills/next/land.md`'s Miserere block, the Retro notes in `skills/march.lanes.md`, `skills/review-fix.md`, `skills/heads-down.md` and `skills/pilot.md` each name where the outcome is recorded, and `scripts/loop-pr.test.mjs` pins that `review-fix` runs the Retro like the other closing verbs.
- **A6** `scripts/pr-retro.mjs` fails a `loop:pr` or `plot` PR dated on or after `retroFrom` that closes no chunk and has no `Retro:` line in its body, and passes a PR that closes a chunk with `retro:`, a `nexus-sync` PR and a body with the line. `pr-review.yml` runs it. A test over the decision function pins each case.
- **A7** `scripts/plan/retro-report.mjs --since <date>` prints the closes added to `plan/pending/` since that date and how many carry `clean`, a lesson, a footgun, a `needs-t`, or no `retro:`; a test runs it over a fixture repo. Its first run, over the window since 2026-11-06, is the baseline written under the AUDIT row; a later re-measure that shows no close without a `retro:` is what closes the row.

## Open questions

1. Hard fail or a one-week warning? Default: fail at once from `retroFrom` (a PR that forgets is told by the check and fixes it in one push; a warning would let the habit stay unrecorded). Alternative: warn for the first week and fail after. `[T to confirm #1]`
2. Cover the PRs that close nothing (199.3), or only chunk closes? Default: both, since iterate, critique, plot and review-fix are four of the six paths. Alternative: closes only, and look again after a fortnight. `[T to confirm #2]`
3. Should attended pushes and a fix of red `main` also need a mark? Default: no; they have no PR to carry it and T is present for them. Alternative: a `Retro:` trailer on those commits, checked by the commit hook. `[T to confirm #3]`

## Chunks

Measure: 7 open · 0 closed · next A8

- [ ] **199.1** A chunk's pending close carries `retro:`, and `plan-check` fails a close without it · M · closes A1, A2, A3, A4 · needs — · alias: RT1a
  - `scripts/plan/pending.mjs` (the key and grammar), `scripts/plan/retro-local.mjs` (new: `retroFrom` and the checks), `scripts/plan/settled.mjs` (the `settledView` hook), `scripts/plan/settle.mjs` (the warning on `main`), `plan/pending/README.md`, `docs/nexus-deviations.md`, and tests beside them.
  - The close of 199.1 itself carries `retro:`, and `retroFrom` is the day after its PR merges.
  - Measure: `node scripts/plan-check.mjs` is green on `main`'s pending files; the new tests pass; a scratch pending close without `retro:` dated after `retroFrom` fails it by name.
- [ ] **199.2** The skills say where the Retro's outcome is written · S · closes A5 · needs 199.1 · alias: RT1b
  - `skills/next/land.md` (Miserere block and template), `skills/march.lanes.md` (Retro step 5), `skills/review-fix.md` (a Retro step), `skills/heads-down.md`, `skills/pilot.md`, and `scripts/loop-pr.test.mjs`.
  - Measure: `node --test scripts/loop-pr.test.mjs` passes with `review-fix` in the verbs that name the Retro.
- [ ] **199.3** A loop or plot PR that closes no chunk carries a `Retro:` line in its body · M · closes A6 · needs 199.1 · alias: RT1c
  - `scripts/pr-retro.mjs` and its test, a step in `.github/workflows/pr-review.yml` beside `plan-check`, and the PR-body templates in `skills/march.lanes.md` notes ("Landing a change") and `skills/plot.md` §7.3 gain the line. Held to T's call 2: if T answers "closes only", this chunk is dropped.
  - Measure: the decision test passes; a dry run over the last twenty merged `loop:pr` and `plot` PRs lists which would have failed.
- [ ] **199.4** A report counts the closes by Retro outcome from git, and the AUDIT row carries its baseline · S · closes A7 · needs 199.1 · alias: RT1d
  - `scripts/plan/retro-report.mjs` and its test; the close annotates the `plan/AUDIT.md` row "Closing ticks skip the Retro" with the report's baseline over the window since 2026-11-06 and leaves the box, which a later `/iterate` ticks once a fortnight after `retroFrom` shows no close without a `retro:`.
  - Measure: the report over the window since 2026-11-06 runs and prints the baseline (190 settled closes, 2 retro commits).
