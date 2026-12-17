# 210 — The harness audit's follow-ups: budgets with room, a prune that runs by itself, a gate that sees what settle refuses, and lints and probes that hold

> The queue budgets are the ones T ruled and the prune keeps the files under them with no person, a bookkeeping push no longer buys a full review, a pending file that cannot settle fails before merge, the two new lints catch what their reviews found, and the routing probe grades a refusal as a miss.

## Why

### Sources

- **T, 2026-12-17, in session, at the end gate of the `/pilot` run that built spec 209** (twelve chunks, PRs #1993 to #2005): "Keep 1900 but prune any old/duplicate/useless rows" (`plan/CANDIDATES.md`), then "Can we plot everything in batches?" and the shape "1 plan PR, 4 batches".
- **T's rulings, same session:** budgets `plan/AUDIT.md` 1500 and `plan/CANDIDATES.md` 2100 until the row prune lands, then CANDIDATES back to 1900; the size lint fails over budget and `plan/CRITIQUE.md` holds 700; a ticked row moves, an open row never moves; a pending close keeps its defaults under `## Notes`; `verb-read` stays as built; archive all 88 Rejected and Considered items of CANDIDATES once; fold each near-duplicate Pending pair into one row; the cloud harness's footer on a PR body is accepted and named under rule 2; the prune runs weekly, script only.
- **The review findings left open on those twelve PRs**, filed as rows in `plan/AUDIT.md` (each row ends `(PR #<n> review, 2026-12-17)`), and the callouts of the run's workers.

### What exists today (verified 2026-12-17 on `origin/main`, four read-only passes)

- **The budgets on `main` are not the ones T ruled.** `BUDGETS` in `scripts/plan-prune.mjs` holds AUDIT 1200, CANDIDATES 1900, CRITIQUE 700. PR #2005 merged nine minutes after its worker launched, before T's answer (1500 and 2100) reached it. The files stand at 1168, 1880 and 495 lines, and `scripts/check-plan-size.mjs` fails the root `npm test` over budget, so 33 more AUDIT lines or 21 more CANDIDATES lines turn every pull request red.
- **Nothing old enough to prune.** A dry run of the prune moves 0 rows from all three queue files today. AUDIT has 43 open and 90 ticked rows; the 45-day age finds none because `compactText` in `scripts/plan/state.mjs` (`DONE_DAYS = 30`), run by `/iterate` through `state.mjs compact --write`, deletes a ticked row at 30 days, before the prune can archive it. In CANDIDATES the 14 Rejected and 74 Considered items are about 300 lines and 86 of them carry no date the prune can read, so they never move.
- **CANDIDATES' Pending section** is 82 rows and 1349 lines; the oldest row is 85 days old. Eleven rows name work that is built or planned: the rows for footguns `msys-rev-path` (99.25), `sed-flattens-crlf` (99.22), `worktree-no-env` (99.21), `checks-not-yet-registered` (99.23), `parallel-lane-scratchpad` (99.20), `brief-e2e-script-paths` (99.29), the PR-body attribution lint (99.24) and the testid script-landing lint (99.28) are in `plan/ARCHIVE.md`; `brief-pointer-drift` (99.19), `worktree-no-node-modules` (99.27) and `gate-router-identity` (99.30) are on the Asap lane. Three pairs share a subject: "Root npm test names a missing install" with "A fresh worktree cannot run the verify gate"; "PR labels follow from the diff" with "Label preflight for gh pr create"; "Remove, don't tick" with "Shard AUDIT/CRITIQUE queues".
- **The prune runs monthly.** Only `/consolidate` calls it (`.github/workflows/consolidate.yml`, `cron: '23 7 2 * *'`). `plan/notes.md` is 195 lines against `NOTES_CAP` 150. `restore` in `scripts/plan-prune.mjs` sorts archive entries by a per-run `line=`, so entries of two runs for one file go back in the wrong order (`plan/ARCHIVE-queues.md` already holds two `plan/notes.md` entries with `line=1`).
- **The curator's text contradicts the script.** `skills/consolidate.md` step 2, hard rule 4 and its quick reference say Done rows older than 60 days are deleted; its prune step says "a `## Pending` row" never moves, while the script and its test move an old ticked row under any heading. `skills/march.lanes.md` says a Miserere pending file leaves out `## Notes`; `plan/pending/README.md` and the closes since 209.6 use it. `docs/nexus-deviations.md` has no Carried row for the prune block in `skills/consolidate.md`, and two older `CLAUDE.md | MERGE` rows beside the newer Carried row for the `@AGENTS.md` import.
- **A bookkeeping push buys a full review.** `_claude-skill.yml` commits `telemetry: tick-end rows for run <id>` to a `loop/*` branch after every tick that ends on one and pushes it with the PAT, which fires `synchronize`. `prDigest` in `scripts/pr-review.mjs` hashes the whole diff, so the new shard changes the digest and the reuse path never takes it. PR #1995 took five reviews and about ten bot commits. `isBookkeeping` (`scripts/eval/ledger-lib.mjs`) knows `telemetry/` and the review decision never asks it.
- **The gate passes a pending file settle refuses.** Settle runs `footgunsRefusal` (`scripts/plan/settle.mjs`) on `identity/footguns.md` after the edits and skips the file when a line passes `limits.footgunBytes` (500). `scripts/plan-check.mjs` reads the settled view (`scripts/plan/settled.mjs`), which applies the same edits and never calls that check. Three AUDIT rows are this one cause (`99.23.md:23`, `99.24.md:22`, `99.25.md:23`), and it is what kept `pr-resolve` red for a week before 209.6.
- **The root suite fails in a depth-1 checkout.** `scripts/eval/worktree-root.test.mjs` runs `pr-risk.mjs HEAD~1..HEAD`; the `judge` job checks out at depth 1 and runs any command a ticked acceptance line names. PR #2004 went red on it. `skills/march.lanes.md` already tells authors not to name the root suite there.
- **Root lints do not run when the files they read change.** `verify-root.yml`'s path filters name no `axiomancer-*` path; `scripts/check-instruction-chain.mjs` reads `axiomancer-mechanics/CLAUDE.md`, `axiomancer-mechanics/AGENTS.md`, `axiomancer-mobile/CLAUDE.md` and `axiomancer-mobile/AGENTS.md`, and `scripts/check-walk-testids.mjs` reads the mobile app (AUDIT row `check-walk-testids.mjs:1`).
- **The cloud harness appends a footer.** Every PR opened from a cloud session ends `_Generated by [Claude Code](https://claude.ai/code)_`: the body file a worker sent for PR #2005 has no such line and the PR has it; bot PR #1990 has none. `attributionIn` in `scripts/loop-land.mjs` tests `/Generated with/i` and `/Co-Authored-By/i` unanchored (AUDIT row `loop-land.mjs:160`).
- **The instruction-chain lint has three holes.** `MUST_NAME_REPORT` is `CLAUDE.md` and `AGENTS.md` only (AUDIT row `check-instruction-chain.test.mjs:105`); four of six `STALE` patterns need the word "measured", so "Baselines are retired." passes; `POINTER` runs on raw text and misses a pointer wrapped over two lines.
- **The guard hook names a dead command.** `.claude/hooks/guard.mjs:639` says "npm run baseline:regen"; no `package.json` defines it (AUDIT row `guard.mjs:639`). The live command is the root `npm run measured:truth`. The guard's `Write|Edit` matchers in `.claude/settings.json` do not name `NotebookEdit`.
- **The skill-path lint has three holes.** `scripts/check-skill-anchors.mjs` drops any word holding `^` or `:`, so `6848a79eb^:skills/plan-a-phase.md` style pointers (seven live uses) are never checked; its fence tracking keeps the fence character and not the opener's length; it scans `skills/**` and `.claude/commands/` (70 files) and not `.claude/skills/**` (9 files) or `.claude/agents/` (2).
- **A note sits inside T's verbatim ballot answer.** `docs/card-spec.md:432`, inside the fence opened at line 429 ("T's call (ballot, 2026-10-13)"), now ends "Done: Blood Price is measured in `docs/reports/measured/latest.md` …", added by 209.1.
- **The probe's runner is untested and its grader is loose.** `eventsOf` and `shardOf` in `scripts/probe/run.mjs` are unexported and the file runs its loop at import (AUDIT row `grade.test.mjs:1`). Nothing pins that `run.mjs` builds its command from `probeArgs`. `verbReached` in `scripts/probe/grade.mjs` passes the text "I won't run /plot" and a `Skill` call that errored. `NAMES_PROBE` in `scripts/loop-pr.test.mjs` misses `npm run-script probe` and `node scripts/probe/run.mjs`. A run stores nothing.
- **One telemetry state file per checkout.** `.claude/hooks/telemetry.mjs` keeps `tickStart`, `dispatchVerb` and `verbsRead` in `.claude/hooks/.telemetry-state.json`, keyed by project root, so a headless probe session overwrites a live session's tick pairing. Two AUDIT rows from PR #1998 name memory-read test gaps, and the row `telemetry.mjs:471` asks for `verb-read` in CI ticks, which T ruled stays as built.
- **The heartbeat's red-streak step is pinned by a regex only.** `scripts/loop-pr.test.mjs` matches its text; nothing runs its shell against a stub `gh`, so 209.5's Measure was never shown end to end.
- **The root `test` script is one 4132-byte line** naming 116 test files; two pull requests of this run conflicted on it.

## Design

Four batches, in the order a wave would take them. A chunk in one batch needs nothing from another batch unless its `needs` says so.

### Batch 1: the queue files

- **T's budgets (A1).** `BUDGETS` holds AUDIT 1500, CANDIDATES 2100, CRITIQUE 700, with the reason in its comment. Confirmed by T (2026-12-17).
- **CANDIDATES loses its finished and doubled rows (A3, A4, A5).** Confirmed by T (2026-12-17): all 88 Rejected and Considered items move once, byte for byte, to `plan/ARCHIVE-queues.md` through the prune script (a flag for the one pass; never by hand); the eleven Pending rows whose work is built or planned become Promoted bullets naming their chunk; each of the three pairs folds into its older row, which gains the other row's distinct lines. Then CANDIDATES' budget returns to 1900. From then on a new Rejected or Considered item carries a date the prune can read, and `scripts/check-plan-queues.mjs` fails one that does not.
- **Archive, never delete (A6, A7).** `compactText` leaves the rows the prune owns alone (ticked AUDIT rows and whatever else `scripts/plan-prune.mjs` archives), so a ticked row reaches the archive. `restore` puts entries of several runs back in their original order.
- **The prune runs weekly by itself (A8).** Confirmed by T (2026-12-17): a scheduled workflow step runs `node scripts/plan-prune.mjs` with no model and lands what moved as one bookkeeping commit, the way the repo's other bot commits reach `main`. `/consolidate` still runs it monthly.
- **The text says what the script does (A9, A10).** `skills/consolidate.md`, `skills/march.lanes.md` and `docs/nexus-deviations.md` are reworded to the rulings above.

### Batch 2: the pull-request pipeline

- **A bookkeeping-only push reuses the last review (A11).** `prDigest` leaves `telemetry/` file sections out of the patch it hashes, so a push that adds only a shard takes the existing reuse path. `verify-gate` still runs on every head.
- **The gate refuses what settle refuses (A12).** The settled view runs the same footgun lint settle runs and `plan-check` reports its refusal, naming the file and the byte count.
- **The root suite passes at depth 1 (A13).** `scripts/eval/worktree-root.test.mjs` reports its history case as skipped, with the reason, when `HEAD~1` does not exist.
- **Root lints run when their inputs change (A14).** `verify-root.yml` gains the four package instruction files; `verify-mobile.yml` runs `scripts/check-walk-testids.mjs` as a step.
- **Rule 2 names the harness footer (A15).** Confirmed by T (2026-12-17): one line under `AGENTS.md` rule 2 says the footer the cloud harness appends to a PR body is not an author's attribution and no gate refuses it. `attributionIn` anchors its two patterns and a test pins that the footer line is not flagged.

### Batch 3: the lints

- **The instruction-chain lint (A16, A17).** Every instruction file that names measured truth is pinned to name the report; the stale patterns catch a plain "baselines are retired" and still pass the live D57 wording; `POINTER` runs on folded text.
- **The guard hook (A18, A19).** Its message names `npm run measured:truth`; a test fails any `npm run <name>` in a guard message that no `package.json` defines; the write matchers name `NotebookEdit` and a test pins them.
- **The skill-path lint (A20, A21, A22).** A `<ref>:<path>` pointer is checked against that ref when git can resolve it and skipped with a reason when it cannot (a shallow clone); one fence helper honours the opener's length; `.claude/skills/**` and `.claude/agents/` are scanned.
- **T's ballot answer (A23).** The fenced line in `docs/card-spec.md` is the ballot's verbatim text again and the note sits after the fence.
- **The root test list (A2).** The `test` script stops being one line every new test appends to: the list lives where two branches adding a test do not meet at one line (a list file read by a small runner, or globs), and `scripts/every-test-runs.test.mjs` still proves every test file runs.

### Batch 4: telemetry and the probes

- **The probe runner (A24, A25).** `eventsOf` and `shardOf` move to a module a test can import; a test fails when `run.mjs` starts `claude` with anything but `probeArgs(…)`; `NAMES_PROBE` matches the other spellings.
- **The probe grader (A26, A27, A28).** A refusal, a bare mention and a failed `Skill` call do not count as reaching a verb; no route expects a verb marked `disable-model-invocation`; a run writes `docs/reports/probe/latest.md` (date, commit, one line per route).
- **Tick state per session (A29, A30).** The telemetry hook keys its tick fields by session id; the two memory-read test gaps are closed; the AUDIT row asking for `verb-read` in CI ticks is ticked with T's ruling.
- **The red-streak step runs in a test (A31).** The heartbeat step's shell runs against a stub `gh`.

### Decisions made upfront (do not ask)

- Kit text is not fixed here. `skills/consolidate.md` and `heartbeat.yml` are kit files: an edit is a marked local block or a row in `docs/nexus-deviations.md` § Carried, as 209 did it.
- The prune loses nothing: every moved row is in `plan/ARCHIVE-queues.md` with its source file, section and date. The one pass for undated items writes the day of the pass as their date.
- No chunk touches a file in `PIPELINE_PATHS` (`scripts/pr-policy.mjs`) unless it says so; A13 is fixed in the test, not in `pr-review.yml`, for that reason. A chunk whose builder finds it must touch one says so in its PR, and T merges that PR by hand.
- A chunk that closes an AUDIT row ticks that row in its own PR and names it in the PR body.
- The probes stay run by hand (spec 209, call 4). A28 stores a result; it schedules nothing.
- `verb-read` stays as built (T, 2026-12-17).

### Out of scope

- The held candidate "Remove, don't tick"; the fold in A5 keeps its text and its hold.
- A dry-run settle as its own gate step: A12 closes the one cause seen.
- The AUDIT row `loop-land.mjs:179` (the attribution guard runs only in `land()`).
- A fix for the kit's own dead links (upstream).

## Acceptance

- **A1** `BUDGETS` in `scripts/plan-prune.mjs` holds `plan/AUDIT.md` 1500, `plan/CANDIDATES.md` 2100 and `plan/CRITIQUE.md` 700, its comment says whose ruling and that CANDIDATES returns to 1900, and `scripts/plan-prune.test.mjs` pins the three numbers.
- **A2** Adding a test file to the root suite changes no line another branch's added test changes; `scripts/every-test-runs.test.mjs` fails when a `*.test.mjs` under `scripts/` or `.claude/hooks/` is not run.
- **A3** No item is left under Rejected or Considered in `plan/CANDIDATES.md` from before the pass; each is in `plan/ARCHIVE-queues.md` byte for byte, and `restore` on a copy reproduces the file as it was.
- **A4** The eleven Pending rows named in Why are Promoted bullets that name their chunk; each of the three pairs is one row holding both rows' distinct lines.
- **A5** `plan/CANDIDATES.md` is under 1700 lines, `BUDGETS` holds 1900 for it, and `scripts/check-plan-queues.mjs` fails a Rejected or Considered item with no readable date.
- **A6** A ticked `plan/AUDIT.md` row aged 40 days survives `state.mjs compact --write` and moves to the archive when the prune's age is reached.
- **A7** `restore` on an archive holding entries of two prune runs for one file reproduces the original bytes.
- **A8** A scheduled workflow runs `node scripts/plan-prune.mjs` weekly with no model step, commits only when something moved, and `scripts/loop-pr.test.mjs` pins the step and its schedule; `skills/consolidate.md` names it.
- **A9** `skills/consolidate.md` no longer says a Done row is deleted or that a ticked row under `## Pending` stays; it says a ticked row moves once old enough, an open row and a row with no readable date never move, and nothing is deleted by hand.
- **A10** `skills/march.lanes.md` says a pending close keeps its defaults under `## Notes`; `docs/nexus-deviations.md` has a Carried row for the prune block and marks the two older `CLAUDE.md | MERGE` rows superseded.
- **A11** The review digest of a patch with and without an added `telemetry/*.md` section is equal, and a head that differs from the reviewed head only by such a section reuses the verdict.
- **A12** `node scripts/plan-check.mjs` exits 1, naming the pending file and the byte count, on a pending file whose footgun line (a `## Footguns` line or an `## Edit identity/footguns.md` new text) passes `limits.footgunBytes`.
- **A13** `scripts/eval/worktree-root.test.mjs` passes in a `git clone --depth 1` copy and reports the history case as skipped with its reason; in a full clone the case still runs.
- **A14** `verify-root` is triggered by a change to any of the four package instruction files, and `verify-mobile` runs `scripts/check-walk-testids.mjs`.
- **A15** `AGENTS.md` rule 2 carries the footer line and stays under `AGENTS_BUDGET`; `attributionIn` returns null for the harness footer and for "Regenerated with", and still flags a `Co-Authored-By:` trailer and a "Generated with" line.
- **A16** The instruction-chain lint fails when `plan/bearings.md`, `docs/game-model.md` or `docs/card-spec.md` mentions measured truth without naming `docs/reports/measured/latest.md`, and a table-driven test pins each file.
- **A17** The lint fails on "Baselines are retired." and on a pointer wrapped over two lines to a missing heading, and passes "No gated balance baseline (D57).".
- **A18** `.claude/hooks/guard.mjs` names `npm run measured:truth`, and a test fails when a guard message names an `npm run` script no `package.json` defines.
- **A19** The guard's write matchers in `.claude/settings.json` name `NotebookEdit`, pinned by a test.
- **A20** `scripts/check-skill-anchors.mjs` fails on a `<ref>:<path>` pointer whose path does not exist at a ref git resolves, and reports a skip, not a pass, when the ref cannot be resolved.
- **A21** A dead path inside a four-backtick fence that holds an inner three-backtick line is not read; a dead path after the outer fence closes is.
- **A22** The lint scans `.claude/skills/**` and `.claude/agents/*.md` and is green on `main`.
- **A23** The fenced answer at `docs/card-spec.md` "Which family is next?" matches the ballot's verbatim text, and the measured note is outside the fence.
- **A24** `eventsOf` and `shardOf` have tests on a stream-json fixture and a temp directory, and a test fails when `scripts/probe/run.mjs` starts `claude` with an argument list not built by `probeArgs`.
- **A25** `NAMES_PROBE` matches `npm run-script probe` and `node scripts/probe/run.mjs`, and does not match `npm run probe-only`.
- **A26** The grader fails a route on the text "I will not run /plot" and on a `Skill` call whose end row failed, and passes on "Want to use /plot to turn this into a phase?".
- **A27** A test fails when a route in `scripts/probe/routes.json` expects a verb whose command file carries `disable-model-invocation: true`.
- **A28** A probe run writes `docs/reports/probe/latest.md` with its date, the commit and one line per route; the writer is tested on canned results.
- **A29** With two session ids interleaved, a tick end for one leaves the other's `tickStart`, `dispatchVerb` and `verbsRead` intact.
- **A30** The two memory-read test gaps named by the PR #1998 AUDIT rows are closed by tests, and the AUDIT row `telemetry.mjs:471` is ticked with T's ruling.
- **A31** The heartbeat's red-streak shell, run against a stub `gh`, makes exactly one `gh issue create` call on three failed runs with no open issue, and none on two failed runs or when the issue is open.

## Open questions

1. Confirmed by T (2026-12-17): budgets AUDIT 1500 and CANDIDATES 2100 now; CANDIDATES returns to 1900 when its rows are pruned; CRITIQUE 700; the lint fails over budget.
2. Confirmed by T (2026-12-17): archive all 88 Rejected and Considered items of `plan/CANDIDATES.md` once.
3. Confirmed by T (2026-12-17): fold each of the three near-duplicate Pending pairs into one row.
4. Confirmed by T (2026-12-17): the cloud harness's PR-body footer is accepted and named under rule 2; no gate.
5. Confirmed by T (2026-12-17): the prune runs weekly, script only.
6. Confirmed by T (2026-12-17): a ticked row moves, an open row never moves; a pending close keeps `## Notes`; `verb-read` stays as built.
7. `[T to confirm #1]` Four Pending rows of `plan/CANDIDATES.md` are odd-shaped and no rule covers them: the two with no `proposed:` line, "AXM Log", and "root npm test runs in no workflow" (half closed by its own note). Default: they stay as they are. Or: name the ones to archive.
8. `[T to confirm #2]` The depth-1 failure (A13). Default: the test skips its history case with a reason, so the PR merges by itself. Or: `fetch-depth: 2` on the `judge` checkout in `pr-review.yml`, a pipeline file whose PR T merges by hand.

## Chunks

Measure: 31 open · 0 closed · next A32

- [ ] **210.1** The queue budgets are the ones T ruled · S · closes A1 · needs — · alias: HA2a
  - Batch 1. `BUDGETS` and its comment in `scripts/plan-prune.mjs`, the pins in `scripts/plan-prune.test.mjs`. Nothing else: the lint imports the map.
  - Measure: `node scripts/check-plan-size.mjs` prints AUDIT against 1500 and CANDIDATES against 2100.
- [ ] **210.2** The root test list leaves the one long line · M · closes A2 · needs — · alias: HA2b
  - Batch 3, built first of it: the root `package.json` `test` script and `scripts/every-test-runs.test.mjs`. Read how that test finds the list before choosing a list file or globs; the eight `node scripts/…` guards before `node --test` keep running first.
  - Measure: the `test` script is under 800 bytes and the root suite runs the same count of test files as before.
- [ ] **210.3** CANDIDATES loses its finished and doubled rows, and its budget returns to 1900 · M · closes A3, A4, A5 · needs 210.1 · alias: HA2c
  - Batch 1. The one-pass flag in `scripts/plan-prune.mjs` and its test; `plan/CANDIDATES.md` and `plan/ARCHIVE-queues.md`; the dated-item rule in `scripts/check-plan-queues.mjs` and its test; `BUDGETS` back to 1900. The eleven rows and three pairs are listed in Why; match each by its title, not a line number.
  - Measure: `plan/CANDIDATES.md` is under 1700 lines and `node scripts/check-plan-size.mjs` is green at 1900.
- [ ] **210.4** A ticked row reaches the archive, and restore keeps order across runs · S · closes A6, A7 · needs — · alias: HA2d
  - Batch 1. `scripts/plan/state.mjs` and its test; `restore` and `parseArchive` in `scripts/plan-prune.mjs` and its test. Ticks the AUDIT rows `plan-prune.mjs:66` and `plan-prune.mjs:249`.
  - Measure: a two-run fixture restores to its original bytes, and a 40-day ticked AUDIT row survives a compact.
- [ ] **210.5** The prune runs weekly with no person · S · closes A8 · needs — · alias: HA2e
  - Batch 1. One scheduled workflow step (a new workflow or a step beside the monthly one), its pin in `scripts/loop-pr.test.mjs`, one line in `skills/consolidate.md` inside the local block.
  - Measure: the pin fails when the step, its schedule or its "commit only when something moved" guard is removed.
- [ ] **210.6** The curator's text says what the prune does · S · closes A9, A10 · needs — · alias: HA2f
  - Batch 1. `skills/consolidate.md` (step 2, the prune step, hard rule 4, the quick reference, and where the lint runs), `skills/march.lanes.md` (the "leaves out" line), `docs/nexus-deviations.md`. Ticks the two AUDIT rows from PR #1997 on the Pending wording.
  - Measure: `grep -n '60 days\|>60d' skills/consolidate.md` returns nothing.
- [ ] **210.7** A bookkeeping-only push reuses the last review · S · closes A11 · needs — · alias: HA2g
  - Batch 2. `prDigest` in `scripts/pr-review.mjs` and `scripts/pr-review.test.mjs`. `verify-gate` is untouched.
  - Measure: the digest test passes, and a `not-pass` verdict is never reused for a head that changed a non-telemetry file.
- [ ] **210.8** The gate refuses a footgun line settle would refuse · S · closes A12 · needs — · alias: HA2h
  - Batch 2. `scripts/plan/settled.mjs` or `scripts/plan-check.mjs`, calling the check settle already uses; its test. Ticks the three AUDIT rows `99.23.md:23`, `99.24.md:22`, `99.25.md:23`.
  - Measure: a fixture pending file with a 600-byte footgun line makes `node scripts/plan-check.mjs` exit 1.
- [ ] **210.9** The root suite passes in a depth-1 checkout · S · closes A13 · needs — · alias: HA2i
  - Batch 2. `scripts/eval/worktree-root.test.mjs` only (call 2's default).
  - Measure: the file passes in a `git clone --depth 1` copy and in a full clone.
- [ ] **210.10** Root lints run when the files they read change · S · closes A14 · needs — · alias: HA2j
  - Batch 2. `.github/workflows/verify-root.yml` (four files, not `axiomancer-*/**`), `.github/workflows/verify-mobile.yml` (one step). Ticks the AUDIT row `check-walk-testids.mjs:1`.
  - Measure: `node scripts/pr-gate.mjs` reports `verify-root` for a change to `axiomancer-mechanics/CLAUDE.md` alone.
- [ ] **210.11** Rule 2 names the harness footer, and the attribution guard is anchored · S · closes A15 · needs — · alias: HA2k
  - Batch 2. One line under `AGENTS.md` rule 2; `attributionIn` in `scripts/loop-land.mjs` and its test. Ticks the AUDIT row `loop-land.mjs:160`.
  - Measure: `node scripts/check-instruction-chain.mjs` is green (the byte budget holds) and the four `attributionIn` cases pass.
- [ ] **210.12** The instruction-chain lint covers every file, a plain stale line and a wrapped pointer · S · closes A16, A17 · needs — · alias: HA2l
  - Batch 3. `scripts/check-instruction-chain.mjs` and its test. Ticks the AUDIT row `check-instruction-chain.test.mjs:105`.
  - Measure: removing the report path from `plan/bearings.md` in a fixture fails the lint.
- [ ] **210.13** The guard hook names a live command and its write matchers are pinned · S · closes A18, A19 · needs — · alias: HA2m
  - Batch 3. `.claude/hooks/guard.mjs` and its test, `.claude/settings.json`. Ticks the AUDIT row `guard.mjs:639`.
  - Measure: renaming the script in a fixture `package.json` fails the new test.
- [ ] **210.14** The skill-path lint reads ref pointers, nested fences and the design skills · M · closes A20, A21, A22 · needs — · alias: HA2n
  - Batch 3. `scripts/check-skill-anchors.mjs`, its test and its allowlist; share the fence helper `hasImport` in `scripts/check-instruction-chain.mjs` already has.
  - Measure: the lint reports 81 files scanned and is green on `main`.
- [ ] **210.15** T's ballot answer in the card spec is verbatim again · S · closes A23 · needs — · alias: HA2o
  - Batch 3. `docs/card-spec.md` only: the line as `git log -S` shows it before 209.1, the note after the closing fence.
  - Measure: `node scripts/check-instruction-chain.mjs` is green and the fenced line equals the pre-209.1 text.
- [ ] **210.16** The probe runner's glue is tested and pinned to its tool limits · S · closes A24, A25 · needs 210.2 · alias: HA2p
  - Batch 4. New `scripts/probe/glue.mjs` and its test, `scripts/probe/run.mjs`, `NAMES_PROBE` in `scripts/loop-pr.test.mjs`. Ticks the AUDIT row `grade.test.mjs:1`. Never run the probe itself in the build.
  - Measure: swapping `probeArgs(…)` for a literal array in a fixture copy fails the test.
- [ ] **210.17** The probe grader fails a refusal and a run leaves a report · M · closes A26, A27, A28 · needs 210.16 · alias: HA2q
  - Batch 4. `scripts/probe/grade.mjs` and its test, the report writer and its test, the call in `scripts/probe/run.mjs`.
  - Measure: the three grader cases of A26 pass, and the writer's output on canned results holds ten route lines.
- [ ] **210.18** The telemetry hook keeps its tick state per session · M · closes A29, A30 · needs — · alias: HA2r
  - Batch 4. `.claude/hooks/telemetry.mjs` and its test; `.gitignore` if the state file's name changes; the three AUDIT rows of A30.
  - Measure: the interleaved-session test passes and `node .claude/hooks/telemetry.test.mjs` is green.
- [ ] **210.19** The heartbeat's red-streak step runs against a stub gh · M · closes A31 · needs — · alias: HA2s
  - Batch 4. A test that extracts the step's shell from `.github/workflows/heartbeat.yml` and runs it with a stub `gh` on `PATH`, the way `scripts/pr-retro.test.mjs` stubs one. The workflow file changes only if the shell cannot be run as written.
  - Measure: three failed runs and no open issue give one `gh issue create`; two failed runs give none.
