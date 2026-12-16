# Harness audit, 2026-12-16: the part plan

> A `/messy` part plan (T, 2026-12-16). T asked whether the agent harness
> works, from its run records and not from its docs; the audit found three
> breaks and six leaks, T filed all nine as one dump, and each theme below
> was checked against the tree by its own agent. Every buildable piece is
> promoted: spec [`209-ha1-harness-audit-fixes.md`](209-ha1-harness-audit-fixes.md)
> (chunks HA1a to HA1l). No skill reads this file; the `[owner]` rows in
> `plan/CANDIDATES.md` § Promoted point here.

## What was read

5,463 telemetry rows from 1,135 sessions (2026-09-24 to 2026-12-16), the
last 500 Actions runs, the 100 newest runs of `pr-resolve` and `pr-review`,
278 commits (a cloud clone is shallow, back to 2026-12-09), the hook table
in `.claude/settings.json`, and the hook tests (187 of 187 pass). Each part
was graded three ways: wired (every reference resolves), fired (a record
shows it ran) and obeyed (the run did what the rule says).

## What holds

- The guard and telemetry hooks pass every test and fire in CI as well as
  in a session.
- All 32 command shims and every workflow name a verb whose file exists.
- `march` ran green in 19 of 20 scheduled runs; the review gate's red runs
  were the gate waiting on a red `verify-root` for that PR.
- Rule 2 (no attribution trailers) is held by `guard.mjs`: 0 trailers in
  278 commits.
- 798 of 804 logged calls have their `-end` row.
- Every path `CLAUDE.md` names exists, and `scripts/check-deadlines.mjs`
  does run in the root `npm test`, through its test file.

## Theme A: the instruction files give two answers, and the rules are not loaded

- **What exists.** The live rule is `docs/truth-sources.md` § "Measured
  truth"; `CLAUDE.md` agrees with it. `plan/bearings.md`, the Truth sources
  table of `AGENTS.md`, `docs/game-model.md` and `docs/card-spec.md` each
  still say no measurement is current. `CLAUDE.md` has no `@` import line,
  so `AGENTS.md` (about 8.7k tokens, the nine standing rules) is in a
  session only when a verb reads it; of the nine, `CLAUDE.md` restates
  rule 8 alone. No lint reads `CLAUDE.md`. The pattern for one exists
  (`scripts/retro-memory-read.test.mjs` pins a reader list across files).
- **Pieces.** HA1a (one answer, and a lint that holds it), HA1b (the
  import, pinned by the same lint).
- **T ruled** (2026-12-16): import all of `AGENTS.md`. Still open: whether
  `plan/bearings.md` is imported too (default no).

## Theme B: the queue files have no budget

- **What exists.** `plan/AUDIT.md` 3137 lines (2146 under Done, oldest
  ticked row 2026-07-08), `plan/CANDIDATES.md` 1955 (Considered 321,
  Rejected 67), `plan/CRITIQUE.md` 1521 (1077 are pass banners), and
  `plan/notes.md` 728 lines that settle appends and nothing reads.
  `/consolidate` runs monthly (last 2026-12-02) and already prunes
  CRITIQUE's Done rows, so the dump was wrong to call CRITIQUE uncurated;
  its banners are the gap. It names neither AUDIT nor CANDIDATES. No lint
  holds a size. `plan/loop-gates.md` has no reader because it is a part
  plan like this one, which is by design.
- **Pieces.** HA1c (a scripted prune into `plan/ARCHIVE-queues.md`, run by
  `/consolidate`), HA1d (a size lint).
- **Open.** The budgets and ages; whether `plan/notes.md` is capped or no
  longer written. The held candidate "Remove, don't tick" is a doctrine
  change for AUDIT rows and stays separate.

## Theme C: the watchers miss a long red

- **What exists.** `pr-resolve` was red on 84 of 100 runs, 2026-12-10 to
  2026-12-16. Until 15:12 UTC on the 16th the cause was two pending closes
  (204.3, 205.2) settle held back; #1975 fixed that, and the next run was
  red for a new one: the pending file of plot 208 quoted spec 99's row
  with its `16 left`, and the same settle run changes that count. The
  settle and the merge scan share a step and an exit code; nothing opens an
  issue. Heartbeat checks the newest run of `march` and `night` and counts
  no streak. `ci-autofix` lists two of the six verify gates.
- **Pieces.** HA1e (heartbeat names a workflow red three runs in a row),
  HA1f (a settle that will not apply reports itself), HA1g (`ci-autofix`
  watches every verify gate on `main`).
- **Done in the plot's own PR, not a chunk.** The stuck pending file is
  re-anchored on the table's end, the way plot 207 anchored its row, and
  the trap is filed as footgun `pending-edit-quotes-count`.
- **Open.** Whether `verify-art-department` joins `ci-autofix`.

## Theme D: dead pointers, and verbs that never run

- **What exists.** Miserere's own files point at `plan/phases/`,
  `skills/plan-a-phase.md` and `plan/steps/01_build_plan.md`, all gone. Kit
  verbs hold 27 `nexus/...` links that resolve only in the kit's repo, and
  name a `brander` agent, a `<content-curator>` placeholder,
  `data/BACKLOG.md` and `plan/MOD_AUDIT.md`. No telemetry row since October
  for `design`, `moderate`, `ship-asset`, `ship-migration`, `vault`,
  `reboot-ready`, `reboot-resume`, `rebooting`. `scout` (last spawn
  2026-10-21) and `playtester` (2026-11-10) are quiet for a reason: content
  comes from T's briefs, and playtester is attended only.
- **Pieces.** HA1h (a lint for the paths a skill names, with an allowlist
  for what the kit owns, and Miserere's own pointers fixed), HA1i (the
  unused verbs hidden from the model).
- **T ruled** (2026-12-16): hide, keep the files; `vault` and the reboot
  verbs stay visible. Still open: whether `ship-data` is hidden too.

## Theme E: the log cannot tell a run from a read

- **What exists.** `verb-read` is written for any read of
  `skills/<verb>.md`, deduped per prompt and not per session, with no check
  that a loop verb opened the tick (the dump said "any read"; the dedupe is
  the finer cause). Only the hook and its test read those rows. The
  matchers still name `SlashCommand` and `MultiEdit`. A read of
  `AGENTS.md` or `plan/bearings.md` leaves no row. Nothing tests that a
  plain sentence reaches the right verb.
- **Pieces.** HA1j (`verb-read` only for a dispatch), HA1k (`memory-read`
  rows; the dead matcher names go), HA1l (routing probes, run by hand).
- **Open.** Whether to spend model usage on the probes.

## T's acts, not loop work

- Issues #1923, #1924 and #1926 were the lock alarm working. T ruled keep
  waiting; the plot resets `since:` on 163.2, 177.3 and 122.2.
- The connectors a cloud session carries (brokerage, cloud, drive) come
  from T's account, not from this repo. Scoping them per environment is a
  setting only T can change.

## Not provable from the records

- Whether a plain chat turn followed a rule: by design a turn that calls no
  verb writes nothing. HA1l is the test that would show it.
- Who pressed merge on a `loop:pr` PR: the merge job and T share an
  account.
- How often an MCP server is called: the hook logs no MCP call.
