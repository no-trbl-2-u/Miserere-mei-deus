# ADR-0003 — One module per D1 table; the Worker stamps time

- Status: accepted (moved from code comments by `/delete-comments`)
- Date: 2026-11-30
- Code: `backend/src/attempts.ts`, `fights.ts`, `deck-events.ts`, `ballot-verdicts.ts`, `play-runs.ts`, `run-events.ts`

## Decision

- Each D1 table has one module. Rows map between snake_case columns and the
  contract's camelCase shape **in that module and nowhere else**.

| Module | Table | Migration | Row |
|---|---|---|---|
| `attempts.ts` | `puzzle_attempts` | `0001` | one ended `/devpuzzle` attempt |
| `fights.ts` | `fights` | `0002` | one ended fight |
| `deck-events.ts` | `deck_events` | `0002` | one change to a run's deck |
| `ballot-verdicts.ts` | `ballot_verdicts` | `0003`, `status` from `0004` | one ballot save or submit |
| `play-runs.ts` | `play_runs` | `0007` | one run, opened at start, closed once at end |
| `run-events.ts` | `run_events` | `0007` | one thing that happened in a run |

- The Worker, not the client, stamps `received_at`, `started_at` and `ended_at`.
- Every list reads newest first, except run events (run, then `seq`). Each
  list's one optional filter narrows to one layout, enemy, card, ballot, status
  or run; `source` null reads every source.
- **Runs.** Opening is idempotent on the run id: the first open stores the row,
  a later one changes nothing and returns the stored id and start. Closing
  happens once: `closed`, `already-closed` (409) or `unknown` (404). The run id
  is the save's.
- **Run events** post in batches; a batch is stored in one D1 batch, so it lands
  whole or not at all, and each event carries a per-run `seq`. Events: a node
  entered or resolved, a hazard ended, XP, a level, an item.
