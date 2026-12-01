# Comment audit: axiomancer-mechanics/src, slice 1 (2026-12-01)

Run by `/delete-comments` on `NPCs`, `Atlas`, `Log`, `Utils` and `Effects`. 309 comments (each `//` line
counted alone), 799 lines, 26 files, 14 of them tests. After it: 0 comments, and the five folders are under the
ratchet (`scripts/comment-ratchet.json`) with a budget of zero. Each comment is counted once, in its main bucket.

| Category | Comments | Action |
|---|---:|---|
| Tautology | 191 | deleted (section banners, Arrange/Act/Assert, `@param` lists that restate the signature, test arithmetic) |
| Decision Record | 96 | moved to `axiomancer-mechanics/docs/adr/ADR-0009`-`0013`, or already recorded in `docs/logging.md` (logger laws) and `docs/game-model.md` (player VITAE) |
| Excuse | 15 | deleted; 7 items, plotted as cleanup work (below) |
| Stale | 7 | deleted |

## Per file

| File | Total | Taut. | Decision | Excuse | Stale |
|---|---:|---:|---:|---:|---:|
| `Effects/e2e/status-depth.engine.test.ts` | 48 | 39 | 4 | 3 | 2 |
| `Effects/types.ts` | 28 | 10 | 17 | 1 | 0 |
| `Utils/index.ts` | 25 | 23 | 0 | 2 | 0 |
| `Effects/e2e/deprecated-effects.engine.test.ts` | 25 | 10 | 12 | 0 | 3 |
| `Effects/interactions.ts` | 24 | 20 | 1 | 3 | 0 |
| `Log/logger.ts` | 22 | 7 | 15 | 0 | 0 |
| `Utils/rng.ts` | 21 | 12 | 9 | 0 | 0 |
| `Utils/e2e/utils.engine.test.ts` | 20 | 18 | 0 | 2 | 0 |
| `Log/log.types.ts` | 18 | 13 | 5 | 0 | 0 |
| `Effects/index.ts` | 13 | 1 | 11 | 0 | 1 |
| `Atlas/atlas.data.ts` | 11 | 6 | 5 | 0 | 0 |
| `NPCs/types.ts` | 9 | 3 | 4 | 2 | 0 |
| `Log/e2e/logging.engine.test.ts` | 9 | 9 | 0 | 0 | 0 |
| `NPCs/e2e/dialogue.engine.test.ts` | 7 | 5 | 0 | 2 | 0 |
| `NPCs/dialogue.ts` | 5 | 2 | 3 | 0 | 0 |
| `Effects/amplification.registry.ts` | 5 | 2 | 3 | 0 | 0 |
| `NPCs/e2e/dialogue.exits.engine.test.ts` | 3 | 0 | 3 | 0 | 0 |
| `Utils/e2e/rng.engine.test.ts`, `Effects/e2e/effects.engine.test.ts` | 6 | 6 | 0 | 0 | 0 |
| `Utils/rng.test.ts` | 2 | 0 | 1 | 0 | 1 |
| `Effects/e2e/source-id.engine.test.ts` | 2 | 0 | 2 | 0 | 0 |
| `Effects/effects.library.ts`, `Utils/types.ts`, `Log/index.ts`, `Effects/e2e/phase130-constants.engine.test.ts` | 5 | 5 | 0 | 0 | 0 |
| `Effects/e2e/new-effects.engine.test.ts` | 1 | 0 | 1 | 0 | 0 |

## Stale

`Effects/index.ts:13` (the retired Tier 1 stance system), `deprecated-effects.engine.test.ts:27-29` (where the Doom
card sat before promotion), `status-depth.engine.test.ts:103-104` (the "v3 re-pinned" registry),
`Utils/rng.test.ts:34` (the old seed bias, now in ADR-0011).

## A comment that was load-bearing

`Log/logger.ts` had six `catch { /* never throw */ }` blocks. Stripped, they are empty blocks and fail ESLint
`no-empty`. Each is now `catch { return; }` (all six sit at the end of their function) or `catch { continue; }`
(the sink loop), which says the same thing in code. `/delete-comments` now tells the next run to lint.

## Excuses → cleanup work

| # | Was at | What it excused | Fix |
|---|---|---|---|
| M1 | `Utils/index.ts:128`, `Utils/e2e/utils.engine.test.ts:153,162` | `calculateMaxHealth(level, stats)` ignores `level`, "retained for API compatibility". | Drop the parameter; update the three callers (`game.reducer.ts`, `combat.stage-profiles.ts`, `lane-pacing.cli.ts`). |
| M2 | `Utils/index.ts:36` | `deepClone` round-trips through JSON, so it drops `undefined`, functions and symbols and throws on cycles. | `structuredClone`, or name the JSON limits in the function's name. 15 callers. |
| M3 | `NPCs/types.ts:14,80` | The flat `DialogueMap` and `NPC.dialogue` are "retained for older NPC data"; no NPC uses them. | Delete the type and the field. |
| M4 | `Effects/interactions.ts:12-15` | Three of the four interaction result types (`amplify_intensity`, `amplify_duration`, `reduce_resistance`) have no consumer. | Narrow the union to `amplify_damage`. |
| M5 | `NPCs/e2e/dialogue.engine.test.ts:36-37` | The test casts a made-up quest name past the `QuestName` union. | A typed fixture quest, or gate tests that take a plain string. |
| M6 | `Effects/e2e/status-depth.engine.test.ts:232-233,249` | Two tests assert arithmetic they compute themselves ("assume 2 basic attacks"; "no combo needs to fire"). | Delete them, or drive the real engine. |
| M7 | `Effects/types.ts:53` | `damageOverTime.damageType` is "reserved for future immunities" and read only as a UI accent. | Rename it to what it does (an accent), or drop it. |
