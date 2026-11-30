# 192 — The play-log reports stop guessing around gaps in the data

> Six workarounds in the Worker's reports, found by the comment audit of `backend/src`, become fixes: a scrapped card is counted by name, rows from older builds are reported as unknown instead of read as zero, every sim run names its policy, and each report says its own `?source=` default.

## Why

### Sources

- **T, 2026-11-30:** ran the comment-audit prompt on `backend/src` ("Collect them all and plot a spec for cleanup"). The audit is `docs/comment-audit/backend.md`; its Excuses table (E1-E6) is this spec's task list. The comments that explained each workaround were deleted, so this spec is now the only record of them.

### What exists today

- **E1, scrap.** `card-usage.held` pairs draws and plays by count. A scrap fires `conviction-gained` with `reason: 'scrap'` (`axiomancer-mechanics/src/Combat/combat.engine.ts`) and no card id, so a scrapped card counts as held until the fight's last turn end.
- **E2, opening hand.** Fights posted before the app's fight recorder stamped the opening hand as `hand-drawn` carry no draw for it; a play with no prior draw counts from turn 0, so `drawn` and `held` read low for those builds.
- **E3, signatures.** A fight stored before migration `0005` has a null `signatures_json`; `signature-usage` reads it as "wore none", so `fightsWorn` reads low.
- **E4, run pacing.** A `node-resolved` event from an older build carries no level or VITAE; `run-pacing` skips it without saying how many it skipped.
- **E5, sim columns.** `card-vs-bot` names a sim column by the run's `play_runs.policy_id`, else the fight's `solver`, mixing two id spaces. `axiomancer-mobile/lib/runLog.ts` posts `policyId: null` when none is set.
- **E6, source defaults.** `handleReport` in `backend/src/index.ts` holds a list of four report names that default an absent `?source=` to every source; the rest default to `human`. The rule lives in the route handler, not with the reports.
- **Decided context:** `docs/adr/0004-play-log-reports.md` (the reports' definitions), `identity/decisions/2026.md` D3 (human rows are kept for good, so old-build rows never age out).

## Design

- **Name the scrapped card.** The scrap event carries the card's id. `held` stops at the scrap. A scrap from a build before the id shows as unknown (below).
- **Unknown is a count, not a zero** [T to confirm #1]. Where a row predates a field, the report counts it in a named `unknown` figure beside the number it would have changed (`drawnUnknownFights`, `fightsWornUnknown`, `resolutionsWithoutStats`, `scrapsWithoutCard`) and leaves it out of that number. Nothing is backfilled or deleted.
- **Every sim run names its policy** [T to confirm #2]. The sim always posts a `policyId`; `card-vs-bot` reads only `play_runs.policy_id`. A stored sim run with none lands in one column named `unnamed`.
- **Each report declares its default.** `reports.ts` holds, per report name, its `?source=` default (`human` or `all`) and whether it reads `?source=` and `?card=` at all. `handleReport` reads that table; the name list in `index.ts` goes. The answers for every current URL are unchanged.

### Decisions made upfront (do not ask)

- `/v1/` paths and shapes stay; new figures are added fields, never renamed or removed ones (`docs/adr/0002-api-contracts.md`).
- The reports are measurements, not gated baselines (D57).
- No comment explains a fix; `backend/src` is under the comment ratchet at zero.

### Out of scope

- New reports, or a report UI.
- Deleting or rewriting stored `human` rows.

## Acceptance

- **A1** A scrap event carries the scrapped card's id; `card-usage.held` ends a scrapped copy at its scrap; a fixture fight with one draw, one scrap and no play reads `held` as the turn ends before the scrap, and an old-shape scrap counts in `scrapsWithoutCard`.
- **A2** `card-usage` reports `drawnUnknownFights`: fights with a play that has no draw before it. Their opening plays are left out of `drawn` and `held`. A fixture pins both shapes.
- **A3** `signature-usage` reports `fightsWornUnknown` for a null `signatures_json` and leaves those fights out of `fightsWorn` and `castsPerFight`.
- **A4** `run-pacing` reports `resolutionsWithoutStats` per node beside `avgLevel` and `avgVitae`.
- **A5** The sim posts a non-null `policyId` on every run (a test fails a run opened without one); `card-vs-bot` reads no `solver`; a stored sim run with no policy lands in the `unnamed` column.
- **A6** One table in `reports.ts` gives each report its `?source=` default and the filters it reads; `index.ts` names no report; a test walks every report name and pins today's default for each.

## Open questions

1. Old rows: reported as `unknown` counts (default), or left out of the reports altogether by build? `[T to confirm #1]`
2. A stored sim run with no policy: one `unnamed` column (default), or its `solver` kept as a fallback? `[T to confirm #2]`

## Chunks

Measure: 6 open · 0 closed · next A7

- [ ] **192.1** A scrapped card is counted by name · M · closes A1 · needs — · alias: DQ1a
  - Engine event field, the app's fight recorder passes it through, the `held` SQL, fixtures. Touches `src/Combat/**`: run the mobile verify (AGENTS.md cross-package checklist).
  - Measure: the A1 fixture passes and `card-usage` shows `scrapsWithoutCard`.
- [ ] **192.2** Rows from older builds count as unknown · M · closes A2, A3, A4 · needs — · alias: DQ1b
  - `reports.ts` SQL and its tests only; `docs/adr/0004-play-log-reports.md` gains the three figures.
  - Measure: the three `unknown` figures appear in their reports on the test D1.
- [ ] **192.3** Every sim run names its policy · S · closes A5 · needs — · alias: DQ1c
  - The sim's run opener, its test, and the `card-vs-bot` SQL.
  - Measure: `card-vs-bot` on the test D1 has no column named after a solver.
- [ ] **192.4** Each report declares its own `?source=` default · S · closes A6 · needs — · alias: DQ1d
  - `reports.ts` table, `handleReport` reads it, test over every report name; ADR 0001 and 0004 updated.
  - Measure: `index.ts` contains no report name; every existing report test passes unchanged.
