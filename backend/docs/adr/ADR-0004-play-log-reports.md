# ADR-0004 — Fixed-SQL play-log reports and their definitions

- Status: accepted (moved from code comments by `/delete-comments`)
- Date: 2026-11-30
- Code: `backend/src/reports.ts`, `backend/src/index.ts` (`handleReport`)

## Decision

- Eight reports: `card-usage`, `card-gaps`, `signature-usage`, `card-vs-bot`,
  `run-summary`, `run-ends`, `run-pacing`, `coverage`.
- **The SQL is fixed on the Worker and never taken from the client.** The query
  string only binds values: `?build=` (binding `?1`, null for every build),
  `?source=` (`?2`, null for every source), `?card=` (`?3`, card-usage only).
- Every number is a count for T to read; nothing grades the game from it. Ad hoc
  questions go to `wrangler d1 execute --remote`. Every body names the source it
  read.
- **Source default.** One table, `REPORT_SPECS` in `reports.ts`, gives each
  report its default and the filters it reads; `index.ts` names no report. An
  absent `?source=` reads `human` (T's play only), except `run-summary`,
  `run-ends`, `run-pacing` and `coverage`, which list each source in its own row
  group and so read every source. `card-vs-bot` ignores `?source=` and
  `?card=`: `human` beside `sim` is the report.
- Fight streams (`events_json`) are unrolled with `json_each`, whose `key` is
  the event's position; a running count of `phase-resolved` events numbers the
  turn ends.

## Definitions

**card-usage**, per card (a fight counts once per card however many copies):
`fightsInDeck` (start deck held it), `drawn` (`hand-drawn`; the fight recorder
stamps the opening hand as the stream's first event), `played` (`card-played`;
`free` top line, `paid` bottom line), `held` (below), `fizzled`
(`effect-fizzled`), `offered`, `picked`, `skipped` (shown, another or none
taken), `removed` (rest site), `transformed` / `transformedInto` (Spare table,
before / after), `upgraded` (the card before).

`held` pairs draws and plays without tracking copies. A copy drawn after `d`
turn ends and played after `p` sat through `p - d`; a copy never played sat
until the fight's last turn end `F`. Summed, the pairing drops out:
`held = Σp − Σd + max(0, draws − plays) × F`, over the matched plays only (a
play with no draw before it is unmatched, below). A scrap (`conviction-gained` with `reason: 'scrap'` and the
scrapped card's `cardId`) ends a copy like a play. A scrap from an older build
has no `cardId`; the report counts those in `scrapsWithoutCard` and leaves them
out of `held`.
A play with no draw before it (a fight from before the recorder stamped the
opening hand) is unmatched: it is left out of `held`, and the report counts the
fights holding one in `drawnUnknownFights`.

**card-gaps**, per enemy: `threats` (phases the foe was not hindered,
`phase-resolved` overwhelmed, named by the threat that fired), `unspentDice`
(live dice — available and not a miss — rolled in a turn that reached its end
and neither spent nor banked, by colour, beside live dice rolled), `defeats`
(per lost fight, the last threat or DoT tick on the player).

**signature-usage**, per signature id (a fight counts once; `?card=` does not
apply): `fightsWorn` (`signatures_json`), `fightsCast`, `casts`
(`signature-cast`), `castsPerFight` (casts / fightsWorn, two places; null when
never worn), `refused` (`ui-signature-refused`).
A fight with a null `signatures_json` is unknown, not worn-none: the report
counts it in `fightsWornUnknown` and it is in no `fightsWorn` or `castsPerFight`.
Caveat: migration 0005 made the column `NOT NULL DEFAULT '[]'`, so no live row
is null and `fightsWornUnknown` reads 0 today; a fight stored before 0005 reads
as worn-none. The count guards a future nullable column, nothing more.

**card-vs-bot**, per card at ONE build: column `human` beside one column per sim
policy (a sim fight's policy is its run's `play_runs.policy_id`, else the one
column `unnamed`; the fight's `solver` is not read; `harness` is not read). Per column: the card-usage counts
fightsInDeck, drawn, played, offered, picked, skipped, transformed,
transformedInto, upgraded, plus rates per fight and per offer (null on a zero
denominator). With no `?build=` the build is the newest holding both a `human`
and a `sim` fight, and the body names it. `human` column first, then policies by
name.

**run-summary**, per source (and policy for `sim`) over `play_runs`: runs, open,
runOver, chapterClear, reset, avgLevel, maxLevel, avgVitaeEnd,
avgNodesResolved, maxNodesResolved, furthestNodeId.

**run-ends**, **run-pacing**, **coverage** read `play_runs` and `run_events`.
Rows are keyed by `source` and `policyId` (null outside `sim`); every id is the
raw logged id so a caller can join to Chapter 1 content.

- run-ends, per end node over CLOSED runs: runs, runOver, chapterClear, avgLevel,
  avgVitaeEnd (one place).
- run-pacing, per node over runs that entered it: runs, avgResolvedBefore
  (nodes resolved before first entering it, by `seq`: the sim has no clock, so
  time is nodes), avgLevel and avgVitae after resolving it (null when no event
  carried one), rests (`rest`), withdrawals (`flee`).
  `resolutionsWithoutStats` counts the node's `node-resolved` events that carry
  no level or VITAE (older builds); `avgLevel` and `avgVitae` leave them out.
- coverage, per kind and id (`runs` distinct, `count` events, `cleared` the part
  that went through): node (node-entered; cleared = node-resolved, except one whose `choice` is `flee`; a resolution with no `choice` counts), quest-step
  (`<questId>/<stepId>` or bare questId; cleared = `turn-in` and `complete`),
  enemy (from `fights`; cleared = victories; policy is its run's), hazard
  (hazard-ended; cleared = `cleared` true), item (item-gained; cleared null).

## Known gaps

Six data-quality workarounds in the report SQL (E1-E6) are listed, with their fixes, in
`docs/comment-audit/backend.md` → Excuses, which is their record of truth. Their cleanup is proposed as
spec 192 in plot PR #1781; until that merges, the audit table is the only place they live.
