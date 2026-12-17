# 211 — A vetoed or cut candidate passes the queue lint and reaches the archive, and every marked kit edit is in the deviations list

> The next veto or stale cut of a candidate no longer turns the root suite red, such a row moves to the archive when it is old enough, and a local edit to a kit script cannot land without its line in the deviations list.

## Why

### Sources

- **T, 2026-12-17, in session, at the end gate of the `/pilot` run that built spec 210** (nineteen chunks, PRs #2011 to #2030): asked what to plot of the run's twelve open review findings and one missing deviations row, T answered "/plot the 2 urgent (Recommended)". The other eleven findings stay as rows in `plan/AUDIT.md` for `/iterate`.
- **The review of PR #2027** (chunk 210.3), filed as the `plan/AUDIT.md` row `check-plan-queues.mjs:190` (`(PR #2027 review, 2026-12-17)`).
- **The pilot's own finding:** two of the run's chunks edited a kit script without a row in `docs/nexus-deviations.md` (210.4 before its fix, 210.8 as merged).

### What exists today (verified 2026-12-17 on `origin/main` at 4df3f11d7)

- **A stale cut already fails the queue lint, and since PR #2027 it fails six times.** Reproduced: `cutStale` (`scripts/plan/promote.mjs`) on the first Pending row of the live `plan/CANDIDATES.md`, then `lintQueue` (`scripts/check-plan-queues.mjs`) on the result, gives six findings where the untouched file gives none. One is older than the pilot: `headerFault` knows only `### [ ]|[x] [owner]? [score N]? <title>`, so the header `### [rejected <date>] [score N] <title>` that `cutStale` writes "does not match" (the lint as it stood before PR #2027 gives this one finding). Five are new: `undatedFinished` treats every column-0 `- ` line under `## Rejected` or `## Considered` as its own item, and the moved row's bullets (`- proposed scope`, `- conflicts`, …) name no date.
- **A veto writes the same shape.** `rejectCandidate` rewrites the row's header to `### [vetoed <date> (#<issue>)] …` and moves the row, bullets unchanged, under `## Rejected`.
- **Nothing has fired it yet.** `plan/CANDIDATES.md` holds no `### [rejected` or `### [vetoed` row today, and `## Rejected` is an empty heading since 210.3's one pass. The cap cut runs inside `/expand`'s promote pass (`promote.mjs`, `--write`), and `march` is disabled, so the first attended `/expand` or veto fires it. `scripts/check-plan-queues.mjs` runs in the root `npm test`, so every pull request goes red from then on.
- **The prune would never move such a row.** `pickCandidates` in `scripts/plan-prune.mjs` picks a column-0 `- ` item and its indented lines. It would archive the dated `- reason: stale: below cap cut <date>` bullet alone and leave the heading and the other bullets behind for good.
- **No test runs the writers' output through the lint or the prune.** `cutStale` and `rejectCandidate` are named in no `*.test.mjs` file. `scripts/plan-prune.test.mjs` and `scripts/check-plan-queues.test.mjs` use hand-written list items only.
- **`/expand` is told to write an undated note.** `skills/expand.md` §5: "Others get a one-line note under `## Considered (below threshold)`". The dated-item rule now fails such a note unless it happens to name a date.
- **The settled view's footgun check has no deviations row.** `scripts/plan/settled.mjs` (a kit file) gained the block that applies a pending file's footgun edits and calls `footgunsRefusal` in PR #2013 (chunk 210.8). The lines carry a `// Miserere:` marker. `docs/nexus-deviations.md` names `settled.mjs` twice, for the absorb retire and for `retro:`, and never for this block, so a kit sync that takes nexus's `settled.mjs` has no line telling it to keep the check.
- **Nothing ties a marker to the list.** Seven scripts carry `// Miserere:` lines today (`scripts/plan/settle.mjs`, `settled.mjs`, `pending.mjs`, `state.mjs`, `retire-local.mjs`, `scripts/claims.mjs`, `scripts/cloud/quota.mjs`), and each is named somewhere in the deviations list. No test fails when a new one is not: 210.4's first push had an unmarked, unlisted edit to `scripts/plan/state.mjs`, caught by hand.

## Design

- **A vetoed or cut row is one item, dated by its heading (A1, A2).** Under `## Rejected` the lint accepts the two headers the writers produce, `### [rejected <YYYY-MM-DD>] …` and `### [vetoed <YYYY-MM-DD> (#<N>)] …`, and nowhere else in the file. Such a row is one finished item: its date is the heading's, and its bullets are part of it, never items of their own. A column-0 list item that sits outside a heading row is judged as today. `[T to confirm #1]` Default: the lint and the prune read the heading, and `scripts/plan/promote.mjs` (a kit file) is not edited. Or: the two writers stamp a date on every bullet they move, which needs marked kit edits and a deviations row.
- **The prune moves the whole row (A3).** `pickCandidates` takes a heading row under `## Rejected` as one block, heading to the line before the next `### ` or `## `, and `blockDate` reads the heading's date first. A row younger than the candidates age stays. `restore` puts it back byte for byte.
- **The writers' real output is the fixture (A1, A3).** The tests call `cutStale` and `rejectCandidate` on a small CANDIDATES text and feed the result to `lintQueue` and to the prune, so a change to either writer's shape fails here.
- **`/expand` dates its Considered note (A4).** The line in `skills/expand.md` §5 says the note carries the pass's date as `YYYY-MM-DD`.
- **The deviations row, and a test that asks for one (A5, A6).** `docs/nexus-deviations.md` gains a row for the settled view's footgun check, in the shape of the `state.mjs` row beside it. A test lists every script under `scripts/plan/`, `scripts/cloud/`, and `scripts/claims.mjs` and `scripts/plan-check.mjs`, that carries a `// Miserere:` line, and fails when the deviations list names neither its path nor its file name.

## Acceptance

- **A1** A `plan/CANDIDATES.md` text after `cutStale` moved a Pending row, and one after `rejectCandidate` moved a Promoted row, each give zero findings from `lintQueue`; `scripts/check-plan-queues.test.mjs` builds both with the real writers.
- **A2** The lint still fails a column-0 item under Rejected or Considered that sits outside a heading row and names no date, fails a `### [rejected …]` or `### [vetoed …]` header whose date is missing or malformed, and fails either header outside `## Rejected`.
- **A3** The prune moves a cut row and a vetoed row, heading and bullets as one entry, to `plan/ARCHIVE-queues.md` when the heading's date is past the candidates age, leaves a younger one whole, and `restore` returns the file byte for byte; `scripts/plan-prune.test.mjs` builds the rows with the real writers.
- **A4** `skills/expand.md` tells `/expand` to write its Considered note with the pass's date, and a note of that shape passes the lint in a test.
- **A5** `docs/nexus-deviations.md` has a row naming the `// Miserere:` lines of `scripts/plan/settled.mjs` that apply a pending file's footgun edits and call `footgunsRefusal`, with spec 210 (HA2h) as its source and the test that pins it.
- **A6** A test fails when a script under `scripts/plan/` or `scripts/cloud/`, or `scripts/claims.mjs` or `scripts/plan-check.mjs`, carries a `// Miserere:` line and `docs/nexus-deviations.md` names neither its path nor its file name; it passes on today's seven files.

## Open questions

1. `[T to confirm #1]` Where the date comes from for a vetoed or cut row. Default: the lint and the prune read the heading's date and the kit's `scripts/plan/promote.mjs` is untouched. Or: the writers date every bullet (marked kit edits, one more deviations row).

## Chunks

Measure: 6 open · 0 closed · next A7

- [ ] **211.1** A vetoed or cut candidate row passes the queue lint and reaches the archive · M · closes A1, A2, A3, A4 · needs — · alias: HA3a
  - `headerFault` and `undatedFinished` in `scripts/check-plan-queues.mjs` and `scripts/check-plan-queues.test.mjs`; `pickCandidates` and `blockDate` in `scripts/plan-prune.mjs` and `scripts/plan-prune.test.mjs`; one line of `skills/expand.md` §5. `scripts/plan/promote.mjs` is read, never edited. The close ticks the `plan/AUDIT.md` row `check-plan-queues.mjs:190`.
  - `scripts/check-plan-queues.mjs` is a pipeline path (`PIPELINE_PATHS` in `scripts/pr-policy.mjs`): the merge job holds this chunk's PR for T's merge. Say so in the PR body.
  - Run `npm run verify -w axiomancer-mobile` once: a mobile test reads the queue files (`axiomancer-mobile/state/exploration-maps/__tests__/node-blurb-event.test.ts`).
  - Measure: a scratch copy of the live `plan/CANDIDATES.md` after `cutStale` on its first Pending row gives zero lint findings (six today).
- [ ] **211.2** The settled view's footgun check is in the deviations list, and a test holds every marked kit script to it · S · closes A5, A6 · needs — · alias: HA3b
  - One row in `docs/nexus-deviations.md` beside the `state.mjs` row; one new test file under `scripts/` (the root suite's glob picks it up). The test file guards text that already holds for today's seven files, so it carries a `// guard-test:` comment with its reason.
  - Measure: the test fails on a scratch copy of the deviations list with every `claims.mjs` mention removed.
