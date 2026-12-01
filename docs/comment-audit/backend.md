# Comment audit: backend/src (2026-11-30)

Run by `/delete-comments backend/src`. 112 comments (each `//` line counted alone), 350 lines, 15 files.
After it: 0 comments; `backend/src` is under the ratchet (`scripts/comment-ratchet.json`) with a budget of zero.

Each comment is counted once, in its main bucket. The two file headers (`index.ts:1`, `reports.ts:1`) were
mostly decision record but held stale and excuse lines too; those lines are listed under Stale and Excuses.

| Category | Comments | Action |
|---|---:|---|
| Decision Record | 50 | moved to `backend/docs/adr/ADR-0001`-`0005` |
| Tautology | 60 | deleted (any extra fact one held is in the ADRs) |
| Excuse | 2 whole, plus 4 inside the `reports.ts` header (6 items) | deleted; plotted as cleanup work (below) |
| Stale | 0 whole; 11 lines inside other comments | deleted |

## Decision Records → ADR

| Was at | ADR |
|---|---|
| `index.ts:1` header (routes, auth, caps, `?source=`, CORS, cron), `index.ts:107-139,269-303,330` | ADR-0001 |
| `auth.ts:3,14` (fail closed, tester opt-in), `env.ts:1-11`, `http.ts:15` (413 before parse), `cors.ts:1-54` | ADR-0001 |
| `contract.ts:1-4` (import by path, not the barrel), `ballot.ts:1,12-14,26,48` (ownership, `/v1/`, draft/final, caps) | ADR-0002 |
| `attempts.ts:1`, `fights.ts:1`, `deck-events.ts:1`, `ballot-verdicts.ts:1`, `play-runs.ts:1,53,93`, `run-events.ts:1` (one module per table, Worker stamps time, idempotent open, single close, atomic batch) | ADR-0003 |
| `reports.ts:1` header (fixed SQL, definitions, `held` formula), `reports.ts:332,343,529,606-717,795`, `index.ts:311` (source defaults) | ADR-0004 |
| `retention.ts:1,25,33,91,99-100,137` (whole-run batches, text cutoff, caps, D1's 100-parameter limit) | ADR-0005 |

## Stale

`index.ts:1` and `reports.ts:1` phase lists (BE1a, BE2a, BE2f, BV1a, BV1b, BV2a, SM1a, SM1c, SM1h, SM2e, LR1g),
`ballot.ts:1,26` (BV1a, BV2a), `retention.ts:1` (chunk 135.7, SM2g), `index.ts:311` (SM1h, SM2e),
`env.ts:6` ("behaves as it did before it existed"), `reports.ts:1` ("fights posted before that missed it",
"stored before migration 0005"). The `check-comments` history rows never covered `backend/`, so these were
never caught.

## Tautology

`attempts.ts:43,75`, `ballot-verdicts.ts:35,64,66,70`, `ballot.ts:19,21,23,39,41,43,46,75`, `cors.ts:32,42,54`,
`deck-events.ts:43,75`, `env.ts:4,11`, `fights.ts:56,96`, `index.ts:110,127,132,269,272,275`, `play-runs.ts:117`,
`reports.ts:179,197,206,212,214,248,250,263,284,299,307,325,329,642,787,819,857`,
`retention.ts:16,19,23,27,46,50,56,69,87,120,179`, `run-events.ts:32,45`.

## Excuses → cleanup work

Each papers over a data or design gap. This table is their record of truth. Their cleanup is proposed as spec 192, chunks DQ1a-DQ1d, in plot PR #1781 (`plan/192-dq1-report-data-cleanup.md` once it merges).

| # | Was at | What it excused | Fix |
|---|---|---|---|
| E1 | `reports.ts:33-34` | A `scrap` event carries no card id, so `card-usage.held` counts a scrapped card as held to the fight's end. | Put the card id on the scrap event; count it in `held`. |
| E2 | `reports.ts:16-18,32-33` | Fights posted before the recorder stamped the opening hand have no opening `hand-drawn`; a play with no prior draw counts from turn 0, so `drawn` and `held` read low for old builds. | Exclude or flag pre-stamp builds in `card-usage`, or backfill. |
| E3 | `reports.ts:52-53` | A fight stored before migration 0005 has no `signatures_json`, so it reads as "worn none" and deflates `fightsWorn`. | Treat a null `signatures_json` as unknown, not none. |
| E4 | `reports.ts:93-94` | A `node-resolved` event from an older build carries no level or VITAE; `run-pacing` silently skips it. | Report the skipped count, or require the fields once old rows age out. |
| E5 | `reports.ts:59-60,223` | A sim fight's column is its run's `policy_id`, **else** its `solver`: two id spaces mixed in one column set, for runs that named no policy. | Stamp a policy on every sim run; drop the `solver` fallback. |
| E6 | `index.ts:311` | Reports disagree on what an absent `?source=` means (`human` vs every source), a special-case list inside the route handler. | One rule for every report, or the default declared on each report's definition in `reports.ts`. |
