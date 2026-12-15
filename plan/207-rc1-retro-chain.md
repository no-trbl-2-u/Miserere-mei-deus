# 207 — The Retro learns: one memory, read back, and a report that counts right

> Every closing verb's Retro files what bit into one list that the next build reads, a fix round on a pull request rewrites the Retro it proved wrong, every pull request that closes no chunk says how its Retro went, and the report counts every close.

## Why

### Sources

- **T, 2026-12-14, in session:** "Let's audit the 'retro' system we have in place", then `/plot` on all of the audit's findings, and "plot the retro addition to plot PRs".
- **The audit (2026-12-14, `origin/main` at `8501fe94`, history read back to 2026-10-25).** It followed the Retro from the closing verb to the next tick's read. T answered its three calls in session; they are recorded under Design.

### What the audit measured

1. **Every Retro says `clean`.** Since spec 203 landed (2026-12-06), 16 chunk closes carry `retro:`: 13 `clean`, 3 `footgun`, 0 `lesson:<slug>`, 0 `needs-t:<slug>`. The 9 merged loop and plot pull requests opened since 2026-12-10 that close no chunk (#1927 to #1939) all say `Retro: clean`. Before the gate, 0 of 135 closes carried a line, so the record itself works.
2. **The token is written before the checks run.** 204.4 wrote `retro: clean` in its first commit (`66cbff19`); its pull request #1909 then took two `fix(ci)` rounds on the feature map. 204.5 (#1911) hit the same red the next day. `/iterate` and `/critique` open the pull request (Step 6, and the `Retro:` line `loop-land.mjs open` requires) before their Retro step (Step 7.5 and Step 6.5). `/review-fix` writes its Retro into a commit body that nothing reads.
3. **`/next` never names a lesson.** `skills/next.md` Step 6 writes `retro: clean` or a footgun; nothing in it routes to `plan/lessons.md`. The last new or bumped lesson is dated 2026-11-12. `plan/reflexes.md` has not changed since at least 2026-10-25.
4. **`plan/lessons.md` is full.** 40 of 40 open rows (`MAX_OPEN` in `scripts/check-lessons.mjs`), full since 2026-10-23 (`plan/CANDIDATES.md` rows of that day say so). 23 rows are seen 3 times or more; the promotion log holds one entry (2026-10-21). 17 open rows are seen twice or more, against the ladder's own "seen twice: automated in the same tick". `/consolidate` ran on 2026-12-02 (`fe64543b`) and touched no row.
5. **Nobody reads it back.** `plan/reflexes.md` says every skill's Step 0 loads it; only `skills/bug.md` names it. No skill reads `plan/lessons.md` by its `@domain` anchor. `identity/footguns.md` says "Read the Open lines before building"; `skills/next.md` Step 0 reads `plan/bearings.md` and `plan/ARCHIVE.md` and names neither list.
6. **The report miscounts.** `scripts/plan/retro-report.mjs` walks `git log -- plan/pending/` with git's default history simplification, so a close added on a merged side branch whose file main has since deleted is dropped: it saw 12 of 22 closes since 2026-12-06, and 205 of 289 pending files since 2026-11-06. On a shallow clone (every cloud session) it printed 638 settled lines for 223 with no warning. Its `lessons: retro commits` count reads a commit prefix last used on 2026-11-06. The open AUDIT row "Closing ticks skip the Retro" exits on this report.
7. **The wording drifted.** Six skills, and the headers of `plan/lessons.md` and `plan/reflexes.md`, send the reader to `skills/march.md` §3 "Retro"; that file has no such section (the text is the "Retro" note in `skills/march.lanes.md`). `/messy` opens a `plot` pull request and never names the `Retro:` line the gate requires of it. `/oversight`, `/digest`, `/expand`, `/triage` and `/consolidate` carry the line only as a comment in a code block, with no Retro step. The token list is copied into eight files. `PHASE_CANDIDATES` is named 15 times; the file is `plan/CANDIDATES.md`. The Retro note's own header lists the retired `ship-a-phase` and omits `next`.

The sample is small: 16 closes and 9 body lines over 8 days. Items 3 to 7 do not depend on it.

### What exists today

- **D206** (2026-12-06): a close carries `retro:`, a loop or plot pull request that closes no chunk carries `Retro:`; `scripts/plan/retro-local.mjs` (grammar, `RETRO_FROM`), `scripts/pr-retro.mjs` (the `verify-gate` step), `scripts/loop-land.mjs open` (refuses a body the gate would fail, 206.1).
- **Settle's footgun ladder** (`scripts/plan/settle.mjs`): a pending file's `footguns:` sighting bumps a line of `identity/footguns.md`; a new `## Footguns` line adds one; an open line that reaches 2 sightings gets an `automate <slug>` chunk in spec 99 and an Asap entry; single sightings move to Watch to keep Open at 30. `identity/footguns.md` holds 30 Open, 9 Watch and 18 Guarded lines in the row shape `plan/lessons.md` uses.
- **Spec 206** (206.2 and 206.3 open): a red `verify-gate` on a `loop:pr` pull request gets the two-try `/fix-ci`. This spec changes nothing of it.

## Design

- **One memory (T, 2026-12-14; D?retro-one-memory).** What a Retro learns is a line of `identity/footguns.md`, filed through a pending file like every other footgun, so settle counts it, keeps Open in budget and plots the automation at 2 sightings. `plan/lessons.md` retires and its rows move. `plan/reflexes.md` stays as the short list read in full. The `lesson:<slug>` token retires; `plan/NEEDS_T.md` and `needs-t:<slug>` stay as they are (D94).
- **Read back.** Every verb that builds or closes reads the Open lines of `identity/footguns.md` and all of `plan/reflexes.md` where it orients. A test holds the list of verbs, so a new verb cannot skip it.
- **Count first, no new gate (T, 2026-12-14; D?retro-count-first).** A fix round on a pull request (`/fix-ci --branch`, `/review-fix`, a verb's own in-tick fix after its watch) runs the Retro again and rewrites the token: the branch's pending close when the pull request closes a chunk, else the `Retro:` line of its body. The report lists every `clean` whose pull request took a fix round, and `/oversight` reads that list to T. Nothing fails on it.
- **Every pull request (T, 2026-12-14; D?retro-every-pr).** A same-repo pull request that closes no chunk carries a `Retro:` line whatever its labels, so an attended session's pull request is held to it too. Telemetry-only and `nexus-sync` pull requests stay exempt, and a direct push still has nothing to carry a line.
- **One text.** The Retro procedure is one section; every file that opens a pull request or writes a pending close points at it by its real path, and the token list is stated there and in `plan/pending/README.md` only.
- **The report.** `--full-history`, a refusal on a clone too shallow for the window, the body lines counted beside the closes, and the dead commit-prefix count gone.

### Decisions made upfront (do not ask)

- The Retro text stays where it is, the "Retro" note of `skills/march.lanes.md`; references are repointed, the text is not moved to a new file.
- A date constant beside `RETRO_FROM` starts each new rule (the wider gate of 207.3, the retired `lesson:` token of 207.6), set to the day after that chunk's pull request opens, so an open pull request is never stranded. A close or body dated before it is read by the old rule, and the report still counts an old `lesson:<slug>`.
- The wider gate lands after its writers: 207.3 needs 207.2. Its failure message names the line to add and the re-run (`gh api -X POST repos/<owner>/<repo>/actions/runs/<id>/rerun-failed-jobs`), since a body edit starts no run. `pr-review.yml`'s triggers do not change.
- A fix round may leave `clean` in place (a red leg that was infrastructure noise); the report lists it either way.
- A fix round is a commit on the pull request whose subject starts `fix(ci)` or `fix(review)`; 207.4 reads the two prefixes from what `/fix-ci` and `/review-fix` write and pins them in a test.
- The moved rows go through pending `## Footguns` lines and settle; no run writes `identity/footguns.md` by hand.
- A guarded lesson moves as guarded when the hook, test or lint it names is on main, else as a watch line. Moved guarded lines are not re-proved by spec 150's trap-put-back run, and the `identity/footguns.md` header says so in one line.
- Slugs are kept, so the five `lesson \`<slug>\`` cites in `skills/` stay true; a slug already in `identity/footguns.md` is merged into that line.
- `scripts/lessons-merge.mjs` stays as the merge driver of `plan/NEEDS_T.md`. What is left of `scripts/check-lessons.mjs` lints `plan/reflexes.md` and `plan/NEEDS_T.md`.
- A kit file (`skills/next.md`, `skills/next/land.md`, `plan/pending/README.md`, `scripts/plan/*.mjs`) is changed only in marked local lines, each with its row in `docs/nexus-deviations.md`.

### Out of scope

- A check that fails a `clean` Retro (D?retro-count-first).
- Healing a red `verify-gate` (spec 206).
- The automations the moved rows may later earn: settle plots each one when its line is next seen.

## Acceptance

- **A1** `node scripts/plan/retro-report.mjs --since <day>` counts a pending close that was added on a merged side branch and that main no longer holds; exits 2, naming the fetch to run, on a clone whose history does not reach `<day>`; prints the `Retro:` body lines of the window's merged pull requests by outcome (skipped with a one-line note when `gh` is missing or `--no-prs` is given); prints no `lessons: retro commits` line. A test builds that side-branch history in a scratch repo, and a second one a shallow clone.
- **A2** No file under `skills/`, `.claude/commands/` or `plan/` says `skills/march.md` §3 "Retro". Every `skills/` and `.claude/commands/` file that opens a pull request or writes a pending close names the Retro section by its real path. The token list is written out in that section and in `plan/pending/README.md` and nowhere else. `skills/next.md` Step 6 names every token a close may carry. A test in the root `npm test` holds all four.
- **A3** `/messy` and `/lane-creator` say their pull request's body ends with the `Retro:` line, as `/plot` does. `/oversight`, `/digest`, `/expand`, `/triage` and `/consolidate` each have a Retro step in place of the comment. `/iterate` and `/critique` run the Retro before the pull request opens and look again after the watch. The Retro section names the verbs that exist, and no `skills/` file names `PHASE_CANDIDATES`.
- **A4** `scripts/pr-retro.mjs` fails a same-repo pull request opened on or after the new date that closes no chunk and has no valid `Retro:` line, whatever its labels; a telemetry-only pull request and a `nexus-sync` one pass. `AGENTS.md` says an attended pull request's body ends with the line. Tests cover an unlabelled pull request on each side of the date and both exemptions.
- **A5** `skills/fix-ci.md` (`--branch`) and `skills/review-fix.md` end a fix round on a pull request by running the Retro and rewriting the token, the pending close's `retro:` on the branch or the body's `Retro:` line, and `/iterate`, `/critique` and `/next` do the same after an in-tick fix. `/review-fix` no longer writes a `Retro:` line into a commit body.
- **A6** The report prints `clean, then a fix round: N` and names each close or pull request behind the count. `/oversight`'s audit runs the report over the days since the last oversight and reads the list to T when N is above 0. No workflow step fails on it.
- **A7** Each of `/next`, `/ship-a-chunk`, `/iterate`, `/critique`, `/plot`, `/messy`, `/bug`, `/fix-ci`, `/review-fix`, `/pilot` and `/heads-down` says, where it orients, to read the Open lines of `identity/footguns.md` and all of `plan/reflexes.md`. A test holds the list. The header of `plan/reflexes.md` says which verbs read it.
- **A8** The Retro section files what bit through a pending file: a `footguns:` sighting or a `## Footguns` line, in the chunk's close or, for a pull request that closes no chunk, a `plan/pending/<slug>.md` of its own. From the new date the grammar is `clean`, `footgun`, `needs-t:<slug>`: `lesson:<slug>` is refused in a close and in a body, and a body that says `footgun` must come with a pending file in the same pull request that names one. Tests cover each refusal and an old `lesson:` close still read.
- **A9** Every row of `plan/lessons.md` is a line of `identity/footguns.md`, merged into a named line, or dropped with its reason; the pull request's body lists all three groups. `plan/lessons.md` is gone, and outside history (`plan/ARCHIVE.md`, `plan/AUDIT.md`, `plan/CANDIDATES.md`, `devlog/`, `telemetry/`) nothing on main names it. `plan/bearings.md`, `AGENTS.md`, `skills/consolidate.md` and the headers of `identity/footguns.md` and `plan/reflexes.md` state the one-memory rule. The lint, the post-write guard and the merge driver cover `plan/reflexes.md` and `plan/NEEDS_T.md` only. `npm test` passes.

## Open questions

1. [T to confirm #1] The 17 open lessons seen twice or more. Default: duplicates are merged, a row whose trap is gone is dropped by name, and each row left arrives as a watch line with its count, so the move plots no automation; a row's next sighting brings it to Open and plots its automation by settle's own rule. Or: each arrives open and gets its `automate <slug>` chunk on the Asap lane now (up to 17).
2. [T to confirm #2] How a rule enters `plan/reflexes.md` once the Retro no longer promotes. Default: only at `/oversight`, with T, for an Open footgun that no test, hook or lint can hold. Or: the file is frozen at its three rules.
3. [T to confirm #3] "The retro addition to plot PRs" is read as: `/messy`'s and `/lane-creator`'s plan pull requests carry the `Retro:` line that `/plot`'s already does (A3). Or: T meant something else, said on the pull request.

## Chunks

Measure: 9 open · 0 closed · next A10

- [ ] **207.1** The Retro report counts every close · S · closes A1 · needs — · alias: RC1a
  - `scripts/plan/retro-report.mjs` (`--full-history` on both `git log` walks, the shallow check from `git rev-parse --is-shallow-repository` and the oldest reachable commit's date, the body lines from `gh api repos/<owner>/<repo>/pulls?state=closed`, `--no-prs`), `scripts/plan/retro-report.test.mjs`. One dated line on the AUDIT row "Closing ticks skip the Retro" restates its baseline from the fixed report.
  - Measure: both tests pass; on a full clone `--since 2026-12-06 --ref 8501fe94` reports 22 closes (13 clean, 3 footgun, 6 with no line, all dated before `RETRO_FROM`).
- [ ] **207.2** One Retro text, and every closing verb points at it · M · closes A2, A3 · needs — · alias: RC1b
  - The "Retro" note of `skills/march.lanes.md` (header, `PHASE_CANDIDATES`, the token list); `skills/critique.md`, `fix-ci.md`, `iterate.lanes.md`, `pilot.md`, `plot.md`, `bug.md`, `heads-down.md`, `ship-a-chunk.md`, `messy.md`, `oversight.md`, `digest.md`, `expand.md`, `triage.md`, `consolidate.md`, `.claude/commands/lane-creator.md`; `skills/next.md` Step 6 and `skills/next/land.md` in marked local lines (`docs/nexus-deviations.md`); the Retro order in `/iterate` and `/critique`; a test beside `scripts/loop-pr.test.mjs`.
  - Measure: the test fails on main at `8501fe94` for each of A2's four rules and passes on the branch; `grep -rn 'march.md. §3 "Retro"' skills .claude plan/reflexes.md` is empty.
- [ ] **207.3** Every pull request that closes no chunk carries a Retro line · S · closes A4 · needs 207.2 · alias: RC1c
  - `scripts/pr-retro.mjs` (`decideRetro` drops the label test from the new date; the failure message), `scripts/plan/retro-local.mjs` (the date), `scripts/loop-land.mjs`'s `retroCheck` if it reads labels, `scripts/pr-retro.test.mjs`, `AGENTS.md`, D206's text through `## Edit`.
  - Measure: the tests pass; `node scripts/pr-retro.mjs --dry-run --count 30` names the merged unlabelled pull requests that would have failed (#1922 is one).
- [ ] **207.4** A fix round runs the Retro again, and the report lists a clean that took one · M · closes A5, A6 · needs 207.1, 207.2 · alias: RC1d
  - `skills/fix-ci.md` §3.5 and step 8, `skills/review-fix.md` Step 5, the after-watch steps of `skills/iterate.lanes.md`, `skills/critique.md` and `skills/next.md` (marked local lines); `scripts/plan/retro-report.mjs` (each counted close or body line joined to its pull request's commit subjects) and its test; `skills/oversight.md`'s audit step.
  - Measure: the test feeds a `clean` close whose pull request has a `fix(ci)` commit and gets N = 1; on a full clone the report over 2026-12-06 to 2026-12-14 names 204.4 (#1909).
- [ ] **207.5** Every building and closing verb reads the memory where it orients · S · closes A7 · needs — · alias: RC1e
  - The eleven skill files of A7 (kit files in marked local lines), the header of `plan/reflexes.md`, a test beside `scripts/loop-pr.test.mjs` holding the list.
  - Measure: the test fails on main at `8501fe94` (`skills/next.md` names neither file) and passes on the branch.
- [ ] **207.6** The Retro files into footguns.md, and the lesson token retires · M · closes A8 · needs 207.2 · alias: RC1f
  - The Retro section's steps 1 to 3, `scripts/plan/retro-local.mjs` (`TOKEN`, `slugErrors`, the date), `scripts/pr-retro.mjs` (a body's `footgun` checked against the pull request's pending files), `scripts/plan/retro-report.mjs` (an old `lesson:` still counted), their tests, `plan/pending/README.md`'s `retro:` bullet, D206's text through `## Edit`.
  - Measure: the tests pass; a scratch close dated after the new date with `retro: lesson:x` fails `plan-check`, and one dated before it passes.
- [ ] **207.7** The lessons rows move into footguns.md, and lessons.md retires · M · closes A9 · needs 207.6 · alias: RC1g
  - The 78 rows as `## Footguns` lines of this chunk's pending close (call #1 decides the 17); `plan/lessons.md` deleted; `scripts/check-lessons.mjs` and its test, `.claude/hooks/guard.mjs`, `.gitattributes`, `.claude/settings.json`, `scripts/pr-resolve.mjs` `MERGE_DRIVERS`; `plan/bearings.md`, `AGENTS.md`, `skills/consolidate.md`, `docs/nexus-deviations.md`, the headers of `identity/footguns.md` and `plan/reflexes.md`.
  - Before writing the close, run settle on a scratch copy with the pending file: it must take the lines, plot no `automate` chunk under call #1's default, and leave Open at or under 30 and Watch at or under 60. If settle refuses a watch line seen twice or more, stop and report; do not lower a count to pass.
  - Measure: `npm test` passes; `git grep -l 'lessons\.md' -- . ':!plan/ARCHIVE.md' ':!plan/AUDIT.md' ':!plan/CANDIDATES.md' ':!devlog' ':!telemetry' ':!scripts/eval/fixtures'` is empty; the pull request body's three lists add up to 78.
