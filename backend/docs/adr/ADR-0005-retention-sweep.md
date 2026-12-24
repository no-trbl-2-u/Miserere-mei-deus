# ADR-0005 — The nightly retention sweep

- Status: accepted (moved from code comments by `/delete-comments`)
- Date: 2026-11-30
- Code: `backend/src/retention.ts`, `backend/src/index.ts` (`scheduled`)
- Design decision: `identity/decisions/2026.md` D3

## Decision

- A `sim` or `harness` row older than `RETENTION_DAYS` (14) leaves D1. A `human`
  row never does; `ballot_verdicts` is never read.
- A run's age is `play_runs.started_at`. An old run goes **whole** in one
  `db.batch`: its `run_events`, `fights`, `deck_events` and `puzzle_attempts`
  rows, then its `play_runs` row last, so a run is never part-deleted.
- Run-less and orphan rows (no `play_runs` row for their `run_id`) go by
  `received_at`, table by table, after the whole runs.
- `feedback` rows belong to no run: `sim` and `harness` ones go by
  `created_at`, last, under the same row and batch caps.
- The cutoff is an ISO string in `toISOString()` shape, never SQL `datetime()`,
  so the comparison is text against text.
- Work is capped: runs per batch, rows per batch (a run's children plus itself),
  batches per cron run across both phases. Runs are taken oldest first while
  the row budget holds; the first run always goes, however big. What is left
  waits for the next night; the cron's one log line says how much went.
- A batch selects every old run up to and including the last chosen in
  `(started_at, run_id)` order, so its statements bind two values however many
  runs there are: **D1 caps bound parameters at 100.**
- `limits` is injectable so a test can make batches tiny. A second run right
  after finds nothing.
