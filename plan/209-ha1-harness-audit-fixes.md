# 209 — The harness audit's fixes: one answer per rule, memory that stays small, watchers that see a long red, and a log that tells a run from a read

> Every session loads the standing rules, the instruction files give one answer on measured truth, the plan's queue files have a size budget and a scripted prune, the watchers name a workflow that stays red, dead pointers in the verbs fail a lint, and the invocation log separates a dispatched verb from a file someone read.

## Why

### Sources

- **T, 2026-12-16, in session:** an audit of the agent harness from its run records (5,463 telemetry rows, 500 Actions runs, 278 commits, the hook tests), then "Messy all 9, then plot fixes for all bundled how you see fit". The part plan with every theme's evidence is `plan/harness-audit.md`.
- **T's three rulings, same session:** `CLAUDE.md` imports all of `AGENTS.md`; the verbs that never run are hidden from the model and their files kept; the three locks past their time keep waiting.

### What exists today (verified 2026-12-16 on `origin/main`)

- **Two answers on measured truth.** `docs/truth-sources.md` § "Measured truth" and `CLAUDE.md` send a balance question to `docs/reports/measured/latest.md` and its commit stamp. `plan/bearings.md` (the "No governing objective function" bullet) says no measured baseline exists; the Truth sources table of `AGENTS.md` says measured baselines are retired and none is current; `docs/game-model.md` and `docs/card-spec.md` each hold one line of the same age. Every verb reads `plan/bearings.md` at its first step, so the loop gets the old answer.
- **The standing rules are not loaded.** `CLAUDE.md` names `AGENTS.md` with a markdown link. Claude Code loads another file only from an `@path` line, and reads a root `AGENTS.md` by itself only when no `CLAUDE.md` exists. Of the nine standing rules only rule 8 is restated in `CLAUDE.md`. No lint reads `CLAUDE.md`.
- **Queue files with no budget.** `plan/AUDIT.md` 3137 lines (2146 under `## Done`, 215 ticked rows, the oldest from 2026-07-08), `plan/CANDIDATES.md` 1955 lines (321 under Considered, 67 under Rejected), `plan/CRITIQUE.md` 1521 lines (1077 of them pass banners above `## Pending`), `plan/notes.md` 728 lines that settle appends and nothing reads. `skills/consolidate.md` prunes `bearings.md`, CRITIQUE's Done rows, footguns and reflexes; it names neither AUDIT nor CANDIDATES. `scripts/check-plan-queues.mjs` checks row shape, never size.
- **A workflow can stay red for a week unseen.** `pr-resolve` failed 84 of 100 runs from 2026-12-10 to 2026-12-16, each time because a pending file would not settle. The settle and the merge scan share one step and one exit code. `heartbeat.yml` looks at the newest run of its watch list (`march night` by default) and counts no streak. `ci-autofix.yml` lists `verify-mechanics` and `verify-mobile`; `verify-root`, `verify-prose`, `verify-drift` and `verify-art-department` have no first responder on `main`. An open candidate in `plan/CANDIDATES.md` (the one that put the root `npm test` in CI) asked for `verify-root` to join that list; the workflow was added and the list was not.
- **Dead pointers in live verbs.** `skills/march.lanes.md` names `skills/plan-a-phase.md` and `plan/steps/01_build_plan.md`; `plan/bearings.md` and `skills/review.md` name `plan/phases/`; none exists. 27 lines in kit verbs link `nexus/...` files that live only in the kit's own repo; kit verbs also name a `brander` agent, a `<content-curator>` placeholder, `data/BACKLOG.md` and `plan/MOD_AUDIT.md`. No lint checks a path a skill names. Spec 99's 99.19 guards brief anchors, not skills.
- **Verbs the model sees and never runs.** No telemetry row since October for `design`, `moderate`, `ship-asset`, `ship-migration` (kit verbs for a design round trip, a moderation queue, brand assets and a database, none of which Miserere runs), nor for `vault` and the three reboot verbs (rare by design). Only `.claude/skills/pitch/SKILL.md` carries `disable-model-invocation: true`.
- **The log cannot tell a run from a read.** `.claude/hooks/telemetry.mjs` writes `verb-read` for any read of `skills/<verb>.md`, deduped per prompt, with no check that a loop verb opened the tick; an attended audit that read seven verb files logged nine verb runs. Nothing but the hook and its test reads those rows. The matchers in `.claude/settings.json` still name `SlashCommand` and `MultiEdit`, which are no longer tool names (0 `slash-command` rows in the whole log). A read of `AGENTS.md` or `plan/bearings.md` leaves no row. No test shows that a plain sentence from T reaches the right verb; `scripts/skill-tune/` and `scripts/eval/` test drafting and the reviewer, not routing.

## Design

- **One answer, held by a lint (A1, A2).** The stale lines are rewritten to say what `docs/truth-sources.md` says: read `docs/reports/measured/latest.md`, name its stamp, and answer "not measured" only for what it does not cover. D57 stays as written (a measurement, not a gate). A new `scripts/check-instruction-chain.mjs`, in the root `npm test`, fails when one of the instruction files says no measurement exists, or when `CLAUDE.md` or `AGENTS.md` drops the report's path.
- **`CLAUDE.md` imports `AGENTS.md` (A3). Confirmed by T (2026-12-16): import the whole file.** One `@AGENTS.md` line; the link sentence stays for a reader. The cost is about 8.7k tokens in every session, taken knowingly. The same lint pins the import line and a byte budget for `AGENTS.md`, so the cost cannot grow unseen. `plan/bearings.md` is not imported `[T to confirm #6]`.
- **A scripted prune, never a model's judgment (A4, A5).** `scripts/plan-prune.mjs` moves, byte for byte, rows that are finished and old out of the queue files into `plan/ARCHIVE-queues.md` (append-only, exempt from every budget): ticked AUDIT rows, CANDIDATES rows under Rejected and Considered, CRITIQUE pass banners, and the oldest lines of `plan/notes.md` `[T to confirm #2]`. An open row, a Pending row and a row with no date it can read never move. `/consolidate` runs it as one step; a dry run prints the counts.
- **A size lint (A6).** `scripts/check-plan-size.mjs`, in the root `npm test`, holds a line budget per queue file `[T to confirm #1]` and says "run /consolidate" when one is passed. It lands after the first prune, so it is green on the day it merges.
- **Watchers that see a long red (A7, A8, A9).** Heartbeat gains one shell step that opens a deduped issue when a named workflow's newest three completed push runs on `main` all failed (default list: `pr-resolve`). The `pr-resolve` scan reports a settle that would not apply as its own output and its own deduped issue naming the pending file; the run stays red and the merge scan still runs. `ci-autofix` watches every `verify-*` workflow that runs on a push to `main`, held by a test that reads the workflow files `[T to confirm #3]`.
- **A lint for paths a skill names (A10, A11).** `scripts/check-skill-anchors.mjs`, in the root `npm test`, fails on a path in `skills/` or `.claude/commands/` that does not exist. An allowlist file names what the kit owns and Miserere will not fix here (the `nexus/` links, `brander`, `<content-curator>`, `data/BACKLOG.md`, `plan/MOD_AUDIT.md`), each with its reason. The pointers in Miserere's own files are fixed in the same chunk.
- **Hidden, not deleted (A12). Confirmed by T (2026-12-16): hide the verbs that never run, keep their files.** `disable-model-invocation: true` on the command files of `design`, `moderate`, `ship-asset` and `ship-migration`, and of `ship-data` `[T to confirm #5]`. Typing the verb still runs it. `vault` and the reboot verbs stay as they are. `/march` dispatches by reading `skills/<verb>.md`, so the loop is not affected.
- **`verb-read` means a dispatch (A13).** The hook writes `verb-read` only in a tick a loop verb's slash prompt opened; any other read of a verb file writes `skill-file-read`, once per verb per session. Rows already written are never edited.
- **Memory loads leave a row (A14).** A read of `AGENTS.md`, `plan/bearings.md`, `plan/reflexes.md` or `identity/footguns.md` writes `memory-read`, once per file per session, with no `-end` row. `SlashCommand` and `MultiEdit` leave the matchers; `Task` stays, because the action in `_claude-skill.yml` is pinned only to a major version and may still send it.
- **Routing probes, run by hand (A15) `[T to confirm #4]`.** About ten plain sentences in `scripts/probe/routes.json`, each with what must happen (a verb offered or run, a file read first, a question asked before a write). `scripts/probe/run.mjs` runs each in a headless session and grades the shard it wrote. Only the grader is tested in `npm test`, on canned shards. Never in `/march`, never in a loop tick.

### Decisions made upfront (do not ask)

- Kit text is not fixed here. A dead pointer inside a kit verb goes on the allowlist with its reason and is reported upstream; an edit to a kit file is a marked local block or a row in `docs/nexus-deviations.md` § Carried.
- The prune loses nothing: every moved row is in `plan/ARCHIVE-queues.md` with its source file, section and date, and putting it back reproduces the source bytes.
- No watcher softens a red. A8 adds a signal beside the failing step; it never changes the exit code or what settle writes.
- The three "Lock past max_age" issues were the lock alarm working. T ruled keep waiting; the plot's pending file sets each lock's `since:` (and 122.2's `until:` to its deadline Item's date).
- The `--allowedTools` grant in `_claude-skill.yml` is not touched.
- `scout` and `playtester` stay: scout is reachable and unused because content comes from T's briefs (D88, D99); playtester is attended only.

### Out of scope

- The held candidate "Remove, don't tick" (a doctrine change for AUDIT rows). 209.3 prunes what is ticked; it does not change how a row closes.
- A fix for the kit's own dead links (upstream).
- Running the routing probes on a schedule.
- Repository settings: the `NEXUS_HEARTBEAT_*` variables are T's to set; the new step's default needs none.

## Acceptance

- **A1** None of `plan/bearings.md`, `AGENTS.md`, `docs/game-model.md` and `docs/card-spec.md` says that no measured baseline exists or that none is current; each line that spoke of it names `docs/reports/measured/latest.md` and its stamp, and D57's "a measurement, not a gate" is kept. `docs/truth-sources.md` and everything under `docs/reports/` are unchanged.
- **A2** `scripts/check-instruction-chain.mjs` runs in the root `npm test`. Its test plants a "no measured baseline" line in a copy of each instruction file and sees it fail, and sees it fail when `CLAUDE.md` or `AGENTS.md` omits the report's path.
- **A3** `CLAUDE.md` holds one `@AGENTS.md` import line. The lint fails when the line is gone and when `AGENTS.md` passes its byte budget (set at its size on the day plus a tenth). `docs/nexus-deviations.md` § Carried records that Miserere's `CLAUDE.md` imports the rules file.
- **A4** `node scripts/plan-prune.mjs` moves to `plan/ARCHIVE-queues.md`, byte for byte and with source file, section and date: ticked `plan/AUDIT.md` rows older than the AUDIT age, `plan/CANDIDATES.md` rows under Rejected and Considered older than the CANDIDATES age, `plan/CRITIQUE.md` pass banners older than the banner age, and `plan/notes.md` lines past its cap. `skills/consolidate.md` runs it in a marked local step, and `plan/AUDIT.md`, `plan/CANDIDATES.md` and `plan/CRITIQUE.md` on `main` are under their budgets after the chunk's own run.
- **A5** A fixture test shows: the same input gives the same output; `--dry-run` writes nothing and prints a count per file; no Pending row, unticked row or row without a readable date moves; cutting the moved text from the archive and pasting it back gives the source's original bytes.
- **A6** `scripts/check-plan-size.mjs` runs in the root `npm test`, fails when a queue file passes its line budget, names the file, its count and "run /consolidate", and exempts `plan/ARCHIVE.md` and `plan/ARCHIVE-queues.md`. Its test is red on a fixture one line over.
- **A7** `heartbeat.yml` has a step that, for each workflow in its streak list (default `pr-resolve`), opens one issue "Heartbeat: <workflow> red 3 runs in a row" when the newest three completed push runs on `main` all failed, and none while an issue of that title is open. A test in `scripts/loop-pr.test.mjs` fails without the step. The step writes nothing but the issue.
- **A8** A `pr-resolve` scan whose settle is refused or turns the plan lints red sets a step output and a summary line naming the pending file, and a following step opens one deduped issue with that name. A scan that fails for another reason leaves the output unset. The exit code and what settle writes to `main` are unchanged; tests cover both cases and are red at the merge base.
- **A9** `ci-autofix.yml` lists every `verify-*` workflow that has a push trigger on `main`, less the ones a named exemption list excludes. A test reads the workflow files and fails when one is missing from both. `.github/workflows/README.md` names the list.
- **A10** `scripts/check-skill-anchors.mjs` runs in the root `npm test` and fails on a backticked or linked repo path in `skills/` or `.claude/commands/` that does not exist and is not on the allowlist. Each allowlist entry carries a reason; its test plants a dead path and sees it fail.
- **A11** `skills/march.lanes.md`, `plan/bearings.md` and `skills/review.md` name no `plan/phases/`, `skills/plan-a-phase.md` or `plan/steps/01_build_plan.md` as a file to read; where the history matters the line names the git ref. The lint is green with nothing on the allowlist but kit-owned entries.
- **A12** The command files of `design`, `moderate`, `ship-asset`, `ship-migration` (and `ship-data` unless T rules no) carry `disable-model-invocation: true`. A test lists them, checks each still has its `skills/<verb>.md`, and fails when a hidden verb is dispatched by a workflow or by `skills/march.md`. `docs/nexus-deviations.md` § Carried has the row.
- **A13** In `.claude/hooks/telemetry.test.mjs`: a plain prompt that reads `skills/next.md` writes `skill-file-read` and no `verb-read`; a `/march` tick that reads `skills/critique.md` writes one `verb-read`; the same verb read in three plain prompts of one session writes one `skill-file-read`. `CLAUDE.md`'s telemetry paragraph names the new row.
- **A14** A first read of `AGENTS.md` in a session writes one `memory-read` row naming it and a second writes none; a read of another docs file writes none. The matchers in `.claude/settings.json` hold neither `SlashCommand` nor `MultiEdit` and still hold `Task`; the hook tests pass.
- **A15** `scripts/probe/grade.test.mjs` runs in the root `npm test` on canned shards: a "let's add..." sentence passes only with a `/plot` or `/messy` offer or run; a pasted `BALLOT:` passes only when a question comes before any ledger write; a balance question passes only with a read of `docs/reports/measured/latest.md`. `npm run probe` runs the live sessions and is named in no workflow and no `skills/` file.

## Open questions

1. `[T to confirm #1]` The budgets. Default: `plan/AUDIT.md` 1200 lines, `plan/CANDIDATES.md` 900, `plan/CRITIQUE.md` 500; ages 45 days (AUDIT ticked rows, CRITIQUE banners) and 90 days (CANDIDATES Rejected and Considered).
2. `[T to confirm #2]` `plan/notes.md`. Default: keep writing it, cap it at its newest 150 lines, older lines to the archive. Or: settle stops writing it (the note stays in the pending file's git history only).
3. `[T to confirm #3]` `verify-art-department` in `ci-autofix`. Default: exempt, with the reason written in the list (a Python toolchain `/fix-ci` has not been shown to reproduce); `verify-root`, `verify-prose` and `verify-drift` join.
4. `[T to confirm #4]` The routing probes spend model usage, about ten headless sessions a run. Default: build them, run by hand only. Or: skip 209.12.
5. `[T to confirm #5]` Hide `ship-data` too. Default: yes (Miserere has no data layer, `plan/bearings.md`); `bootstrap` stays visible.
6. `[T to confirm #6]` Import `plan/bearings.md` into `CLAUDE.md` as well. Default: no; it is about 9.5k tokens more and every verb reads it at its first step.
7. Confirmed by T (2026-12-16): `CLAUDE.md` imports all of `AGENTS.md`.
8. Confirmed by T (2026-12-16): the verbs that never run are hidden and their files kept.
9. Confirmed by T (2026-12-16): locks 163.2, 177.3 and 122.2 keep waiting; each `since:` is reset.

## Chunks

Measure: 15 open · 0 closed · next A16

- [ ] **209.1** One answer on measured truth, held by a lint · M · closes A1, A2 · needs — · alias: HA1a
  - `plan/bearings.md` (the "No governing objective function" bullet), `AGENTS.md` (the Measured baselines row of the Truth sources table), `docs/game-model.md` and `docs/card-spec.md` (one line each; check each against `docs/reports/measured/latest.md` before rewriting), new `scripts/check-instruction-chain.mjs` and its test, the root `package.json` test list. The wording of the message in `.claude/hooks/guard.mjs` that names a "Measured truth" section only if it no longer points at a section that holds the rule.
  - It changes text agents take as rules: label the PR `review:rules-change`, so T merges it.
  - Measure: `node --test scripts/check-instruction-chain.test.mjs` passes; putting "no measured baseline" back in `plan/bearings.md` fails `node scripts/check-instruction-chain.mjs`.
- [ ] **209.2** `CLAUDE.md` imports `AGENTS.md`, and the lint pins it · S · closes A3 · needs 209.1 · alias: HA1b
  - `CLAUDE.md` (one `@AGENTS.md` line under the link sentence), `scripts/check-instruction-chain.mjs` and its test (the import line, the byte budget), `docs/nexus-deviations.md` § Carried. Label `review:rules-change`.
  - Measure: the lint fails with the import line removed; a fresh session's context holds the nine standing rules without reading a file.
- [ ] **209.3** A scripted prune for the queue files, run by `/consolidate` · M · closes A4, A5 · needs — · alias: HA1c
  - New `scripts/plan-prune.mjs` and `scripts/plan-prune.test.mjs` (fixtures), new `plan/ARCHIVE-queues.md`, a marked local step in `skills/consolidate.md`, the root test list. Its own first run rides in the PR as edits to `plan/AUDIT.md`, `plan/CANDIDATES.md`, `plan/CRITIQUE.md` and `plan/notes.md` (each merges by its driver or by union; no pending file can carry a move this size, so say so in the PR body).
  - Must not touch a row's text, `/critique`'s header lines, or how `/iterate` ticks a row.
  - Measure: `node scripts/plan-prune.mjs --dry-run` on `main` prints the counts; after the run `wc -l` of the three queue files is under the budgets of call #1.
- [ ] **209.4** A size lint for the queue files · S · closes A6 · needs 209.3 · alias: HA1d
  - New `scripts/check-plan-size.mjs` and its test, the root test list, one line in `skills/consolidate.md` naming the lint.
  - Measure: the lint is green on `main` after 209.3 and red on a fixture one line over.
- [ ] **209.5** Heartbeat names a workflow red three runs in a row · S · closes A7 · needs — · alias: HA1e
  - `.github/workflows/heartbeat.yml` (one step, shell only, in a marked local block: the file is a kit file), `scripts/loop-pr.test.mjs`, `docs/nexus-deviations.md` § Carried.
  - Measure: the test fails without the step; a dispatch of heartbeat on a branch where the streak list names a workflow with three red runs opens one issue and a second dispatch opens none.
- [ ] **209.6** A settle that will not apply reports itself · M · closes A8 · needs — · alias: HA1f
  - `scripts/pr-resolve.mjs` (the scan's settle report), `scripts/pr-settle.mjs`, `.github/workflows/pr-resolve.yml` (the output and the issue step), `scripts/pr-resolve.test.mjs` (footgun `settle-import-copy-list`: a new import joins `COPIED_SCRIPTS` in the same commit).
  - Pipeline path: `pr-resolve.yml` and `pr-settle.mjs` are in `PIPELINE_PATHS` (`scripts/pr-policy.mjs`), so the PR never merges itself; T merges it by hand.
  - Measure: a scratch repo with a pending file whose old text is gone sets the output and names the file; a scan that fails on a merge leaves it unset.
- [ ] **209.7** `ci-autofix` watches every verify gate on `main` · S · closes A9 · needs — · alias: HA1g
  - `.github/workflows/ci-autofix.yml` (the `workflows:` list and a comment naming the exemption), `.github/workflows/README.md`, `scripts/loop-pr.test.mjs`. The open candidate in `plan/CANDIDATES.md` that asked for `verify-root` in this list is named in the close, for `/expand` to tick.
  - Measure: the test fails at the merge base for `verify-root`, `verify-prose` and `verify-drift`, and passes after.
- [ ] **209.8** A lint for the paths a skill names, and Miserere's own dead pointers fixed · M · closes A10, A11 · needs — · alias: HA1h
  - New `scripts/check-skill-anchors.mjs`, its test and its allowlist file, the root test list; `skills/march.lanes.md` (the carried v1 block's two pointers), `plan/bearings.md` (two `plan/phases/` lines), `skills/review.md` (line 4; a pipeline path, so T merges). Spec 99's 99.19 guards brief anchors: share its path-resolving helper if 99.19 has landed, never fork it.
  - Measure: `node scripts/check-skill-anchors.mjs` is green on the branch; deleting an allowlist entry for a `nexus/` link turns it red and names the file and line.
- [ ] **209.9** The verbs that never run are hidden from the model · S · closes A12 · needs — · alias: HA1i
  - `.claude/commands/design.md`, `moderate.md`, `ship-asset.md`, `ship-migration.md` (and `ship-data.md` per call #5): one frontmatter line each. A test beside `scripts/loop-pr.test.mjs`'s shim checks. `docs/nexus-deviations.md` § Carried (frontmatter has no local marker). `skills/*.md` bodies unchanged.
  - Measure: a fresh session's skill list names none of the hidden verbs; `/design` typed by hand still loads `skills/design.md`.
- [ ] **209.10** `verb-read` is written only for a dispatch · S · closes A13 · needs — · alias: HA1j
  - `.claude/hooks/telemetry.mjs` (the tick remembers the slash prompt that opened it; `skill-file-read` for the rest, deduped per session), `.claude/hooks/telemetry.test.mjs`, the header of the hook, `CLAUDE.md`'s telemetry paragraph. Rows already in `telemetry/` are never edited.
  - Measure: `node .claude/hooks/telemetry.test.mjs` passes with the three new cases, each red at the merge base.
- [ ] **209.11** Memory loads leave a row, and the dead matcher names go · S · closes A14 · needs 209.10 · alias: HA1k
  - `.claude/hooks/telemetry.mjs` and its test (`memory-read`), `.claude/settings.json` (drop `SlashCommand` and `MultiEdit`, keep `Task`), `scripts/telemetry-view.mjs` only if it filters by event name, `CLAUDE.md`'s telemetry paragraph.
  - Measure: the hook tests pass; `grep -c "SlashCommand\|MultiEdit" .claude/settings.json` prints 0; a session that reads `AGENTS.md` twice shows one `memory-read` row in its shard.
- [ ] **209.12** Routing probes: ten sentences, a grader, a hand-run runner · M · closes A15 · needs 209.10 · alias: HA1l
  - New `scripts/probe/routes.json`, `scripts/probe/run.mjs`, `scripts/probe/grade.mjs` and `scripts/probe/grade.test.mjs`, the root test list (the grader's test only), an `npm run probe` script. `scripts/loop-pr.test.mjs` gains a check that no workflow and no `skills/` file names `npm run probe`.
  - Skipped if T answers call #4 "skip": the close then says so and A15 leaves with it.
  - Measure: `node --test scripts/probe/grade.test.mjs` passes on the canned shards; one hand run of `npm run probe` prints a pass or fail per sentence.
