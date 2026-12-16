# 208 — The review fixer's Retro route works, the report counts what the gate counts, and a trap a fix round cannot file is read back

> A review-fix round rewrites its Retro only through routes its job can run, the retro report reads a `Retro:` line the way the gate does and says when it could not measure, and a trap a fix round could not file reaches the footgun ladder or `plan/NEEDS_T.md` through `/oversight`.

## Why

### Sources

- **T, 2026-12-16, in session:** "/plot 207.8" for the findings #1959 (207.4) merged with, and "fold the NEEDS_T reader into it". Spec 207 retired the same day, so this is a new spec.
- **The #1959 review (not-pass on both passes, merged by hand with the findings open):** one HIGH, three MEDs, five LOWs, listed under "What exists today".
- **Spec 207.7 (#1968):** a fix round that finds a trap it cannot file keeps `Retro: clean` and adds a `NEEDS_T: <slug> · <trap> → <rule>` line. Nothing reads that line.

### What exists today

- **The HIGH.** `skills/review-fix.md` Step 5 (a marked local block, spec 207 A5) tells the fix round to rewrite the token in "the PR body's `Retro:` line (`gh pr edit`)". The `fix` job in `.github/workflows/pr-review.yml` runs with `pull-requests: read` and denies `Bash(gh pr edit:*)` and `Bash(gh api:*)`, and §2 of the same skill says so. So on a PR that closes no chunk (iterate, critique, plot) the round cannot rewrite the line, and the PR keeps counting as `clean, then a fix round`. `fix-ci --branch` is not affected: `pr-autofix.yml`'s `fix` job has `pull-requests: write` and `--dangerously-skip-permissions`.
- **The same HIGH, again.** The 207.7 text of Step 5 puts the `NEEDS_T:` line in "a body line", which the same job cannot write. The one thing a fix round can write that survives is its commit body.
- **MED.** The "Retro" note's step in `skills/march.lanes.md` (the `Retro:` line paragraph, near line 306) says review-fix cannot edit a PR body and its commit-body line is a note. Step 5 says the opposite. `scripts/loop-pr.test.mjs` pins the old sentence.
- **MED x2.** Of the 207.4 A5 edits only review-fix's is pinned (`scripts/loop-pr.test.mjs`, one regex that runs to the end of the file); the marked local lines in `skills/fix-ci.md`, `skills/iterate.lanes.md`, `skills/critique.md` and `skills/next.md`, and `skills/oversight.md` audit item 10 (where the list is read to T), fail nothing if dropped.
- **LOW.** `scripts/plan/retro-report.mjs` reads a PR body's `Retro:` with a bare `^Retro:` (twice: `cleanThenFix`, `countPrRetros`), narrower than `retroLine` in `scripts/pr-retro.mjs` (bullet, indent, bold), so a body the gate passed can go uncounted. `describeReport` prints `clean, then a fix round: 0` when every per-PR `gh` call failed. `ghLookup`, `fetchPrs` and `main()` have no test. A `clean` close whose PR body was later rewritten to something else still counts, because the close loop sets the `seen` key before the body is read.
- **LOW.** The deviations row for spec 207 (RC1d) in `docs/nexus-deviations.md` names a marked local line in `skills/fix-ci.md` "step 8", which has no marker; the marked line is §3.5 step 6.
- **The reader that is missing.** `retro-report.mjs` already fetches every closed PR (its body) and, for each PR with a `clean`, the PR's commit subjects through `gh`. `plan/AUDIT.md` and `plan/CANDIDATES.md` already hold five open review rows on this script and `pr-retro.mjs` (the cluster row "The Retro tooling's own review MEDs"); this spec closes the `retro-report.mjs` ones among them and leaves the `pr-retro.mjs` ones to their own row.
- **Settle's footgun ladder and `plan/NEEDS_T.md`** are unchanged: a `## Footguns` line in a pending file adds or bumps a footgun; a `NEEDS_T.md` row is T's to delete (D94).

## Design

- **No workflow change; the route is the one the job already has (default for call #1).** A review-fix round is the one verb that cannot touch a PR body, and widening the `fix` job (a `gh api` allow-rule, or `pull-requests: write`) would give an agent that reads a PR's diff a write path to the PR's text. So Step 5 names two cases and no other. A PR that closes a chunk: rewrite the pending close's `retro:` on the branch (the PR's own `plan/pending/<id>.md`; rule 4 gets the one exception). A PR that closes no chunk: leave the body's `Retro:` line, and the retro report lists the PR under `clean, then a fix round`, which `/oversight` already reads to T. Staying `clean` is allowed.
- **A trap the round cannot file goes in the commit body.** The round's one commit ends, above the attempt marker, with `NEEDS_T: <slug> · <trap> → <rule>` for each trap it found and could not file (it touches no `plan/` file but its own PR's pending close, and never writes `footgun` or a `needs-t` token it cannot back). The commit is on the PR, so it survives the merge in the PR's commit list, which the report already fetches. A body line of the same shape, written by any other verb, is read too.
- **One reader, the retro report.** It is where merged PRs' bodies and commits are already read. `retro-report.mjs` lists each `NEEDS_T:` line in the window (PR number, slug, trap, rule, and whether the slug is already a line of `identity/footguns.md`, a row of `plan/NEEDS_T.md` or a slug in a pending file), prints the count, and fails nothing. A line whose slug is filed is marked `filed`; the rest are `unfiled`.
- **Filing is `/oversight`'s move, with T.** Item 10 of its audit reads the unfiled lines to T; for each, T says which half it is. The loop's half (a step, a script or a test can fix it) is filed as a `## Footguns` line in a pending file (`plan/pending/<slug>.md`, `date:` first), so settle counts it and plots the automation at 2 sightings. T's half (a token, a console click) is a row of `plan/NEEDS_T.md` in the format that file's header gives. `/oversight` writes neither a footgun nor a row without T's answer for it (the Retro's step 0 split, D94).
- **The report counts what the gate counts.** `retro-report.mjs` imports `retroLine` from `scripts/pr-retro.mjs` instead of its own regexes, so one definition of a `Retro:` line exists. `cleanThenFix` returns how many PRs it could not read; the printed line says `unmeasured for N PR(s)` and never `0` for them. A `clean` close whose PR body names another outcome is not a clean close.
- **The pins.** Every marked local line of 207.4's A5 (fix-ci, review-fix, iterate.lanes, critique, next) and `skills/oversight.md` audit item 10 is held by a test that fails when the block is dropped, and the review-fix pin is bounded to Step 5.
- **The fix lands in marked local lines only** (kit files `skills/next.md`, `scripts/plan/*.mjs`), each with its row in `docs/nexus-deviations.md`.

### Decisions made upfront (do not ask)

- `fix-ci` keeps `gh pr edit` for the body: its job can run it. Only review-fix changes.
- The `NEEDS_T:` shape stays exactly 207.7's: `NEEDS_T: <slug> · <trap> → <rule>`, slug lowercase-kebab; the reader ignores a line that does not match it.
- The report is read-only: it files nothing and writes no file. Only `/oversight`, with T present, files.
- A review-fix round that finds no trap writes no `NEEDS_T:` line.

### Out of scope

- Widening the `fix` job's tools or token (call #1's alternative).
- The `pr-retro.mjs` review rows (the `pr-retro` half of the cluster row) and the attribution of a close whose `retro:` a review-fix push rewrote (a close that stopped saying `clean` rightly leaves the list).
- A check that fails on an unfiled `NEEDS_T:` line (D213: count first, no new gate).

## Acceptance

- **A1** `skills/review-fix.md` Step 5 names no route the `fix` job cannot run: no `gh pr edit` and no `gh api`. On a PR that closes a chunk it rewrites the pending close's `retro:`; on a PR that closes no chunk it leaves the body's `Retro:` line. Hard rule 4 names the pending close as its one exception. The commit body carries `NEEDS_T: <slug> · <trap> → <rule>` for a trap the round cannot file, and no `Retro:` line.
- **A2** The "Retro" note's `Retro:` paragraph in `skills/march.lanes.md` and `skills/review-fix.md` Step 5 say the same thing, and the test that pinned the old sentence pins the new one.
- **A3** Tests fail when any of these is dropped or mis-edited: the marked local lines of `skills/fix-ci.md`, `skills/iterate.lanes.md`, `skills/critique.md` and `skills/next.md`, `skills/oversight.md` audit item 10, and review-fix Step 5, the last bounded to Step 5 so a commit-body `Retro:` line coming back fails it. The `docs/nexus-deviations.md` row for RC1d names `skills/fix-ci.md` §3.5 step 6, not "step 8".
- **A4** `scripts/plan/retro-report.mjs` reads a PR body's `Retro:` line with `retroLine` from `scripts/pr-retro.mjs`; a bullet, indented or bold line is counted. The report prints `unmeasured for N PR(s)` when `gh` could not read a PR's commits and never `0` for them. A `clean` close whose PR body names another outcome does not count as `clean`.
- **A5** Tests run `ghLookup`, `fetchPrs` and the CLI path against a stubbed `gh` (success, failure, empty output).
- **A6** The retro report lists each `NEEDS_T: <slug> · <trap> → <rule>` line of a merged PR's body and of its commit messages in the window, with the PR number and `filed` or `unfiled` (by the slug's presence in `identity/footguns.md`, `plan/NEEDS_T.md` or a pending file), prints the count, and fails nothing. A line of another shape is ignored.
- **A7** `skills/oversight.md` audit item 10 reads the unfiled lines to T and files each as T answers: a `## Footguns` line in a pending file, or a row of `plan/NEEDS_T.md`; it files neither unasked. A test holds the item, and a pin on a scratch history shows a fix-round commit carrying the line reaching the report as `unfiled`.

## Open questions

1. [T to confirm #1] How a review-fix round rewrites its Retro on a PR with no chunk close. Default: it cannot, so the body line stays and the report lists the PR; the fix job is not widened. Or: the `fix` job gets `pull-requests: write` and a `gh pr edit` allow rule for the body only (a pipeline change T merges, and an agent that reads the diff gains a write path to the PR text).
2. [T to confirm #2] Where the `NEEDS_T:` line lives. Default: the fix round's commit body (the one place its job can write), also read from a PR body. Or: a pending file the round adds (`plan/pending/note-<slug>.md`), which settles into the notes inbox, and rule 4's exception widens to it.

## Chunks

Measure: 7 open · 0 closed · next A8

- [ ] **208.1** The review fixer's Retro route works, and the 207.4 edits are pinned · M · closes A1, A2, A3 · needs — · alias: RC2a
  - `skills/review-fix.md` Step 5 and rule 4 (the marked local block), the `Retro:` paragraph of the "Retro" note in `skills/march.lanes.md`, `scripts/loop-pr.test.mjs` (the review-fix pin and the new pins for the five skills and oversight item 10), `scripts/retro-text.test.mjs` (the `NEEDS_T:` pin now reads "commit body"), the RC1d row of `docs/nexus-deviations.md`.
  - Pipeline path: `skills/review-fix.md` is in `PIPELINE_PATHS` (`scripts/pr-policy.mjs`), so the PR never merges itself; T merges it by hand (T, 2026-10-20).
  - Measure: `node --test scripts/loop-pr.test.mjs scripts/retro-text.test.mjs` passes; deleting the marked block of any of the five skills, or putting `gh pr edit` back in Step 5, fails it.
- [ ] **208.2** The retro report reads a Retro line as the gate does and says when it could not measure · M · closes A4, A5 · needs — · alias: RC2b
  - `scripts/plan/retro-report.mjs` (marked local blocks only; `retroLine` imported from `scripts/pr-retro.mjs`, which is not edited) and `scripts/plan/retro-report.test.mjs` (stubbed `gh` on the `PATH` for `ghLookup`, `fetchPrs` and `main()`), the RC1d row of `docs/nexus-deviations.md` if its wording changes.
  - Measure: the test feeds `- **Retro:** clean` and gets it counted; a lookup that fails for one PR prints `unmeasured for 1 PR(s)`; `node --test scripts/plan/retro-report.test.mjs` passes.
- [ ] **208.3** A trap a fix round could not file reaches the footgun ladder or NEEDS_T through the report and `/oversight` · M · closes A6, A7 · needs 208.1, 208.2 · alias: RC2c
  - `scripts/plan/retro-report.mjs` (a `needsT` block: parse, filed-or-unfiled lookup, `describeReport` lines) and its test, `skills/oversight.md` audit item 10 (marked local lines), a pin in `scripts/loop-pr.test.mjs`, a deviations row for the reader.
  - Measure: a scratch history whose PR has a `fix(review)` commit ending `NEEDS_T: x-slug · a trap → a rule` prints one `unfiled` line; the same slug added to a pending file prints `filed`; on a full clone the report since 2026-12-16 lists any such line a real PR carries.
