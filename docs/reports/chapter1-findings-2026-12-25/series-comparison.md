# Series comparison

What each adjustment did, series by series: better, worse or no clear change, with confidence. Filled in as each series completes. Single plays by AI testers show friction and patterns, not true win rates.

## Design

| Series | Game | Testers | Told how to play | Status |
|---|---|---|---|---|
| S1 | today's game (build `aeb0cd5`) | 24, about 2 hours each | no | complete, evidence `4dd810e` |
| S2 unchanged half | today's game | 12, odd numbers | yes | started 11:23 UTC |
| S2 changed half | today's game + A1 to A5 (`adjustments/series-2.md`) | 12, even numbers | yes | started 11:23 UTC |
| S3 | to be written in `adjustments/series-3.md` after S2 | 24 | yes | not started |

Two comparisons, kept apart:

1. S1 against the S2 unchanged half: what knowing how to play does. Same game, different briefing.
2. S2 unchanged half against S2 changed half: what the adjustments do. Same briefing, different game.

## S1 baseline (the numbers S2 is read against)

| Measure | S1 | Source |
|---|---|---|
| Testers who left quest step 1 | 6 of 24 | F16 |
| Testers who took the boss quest | 3 of 24 | F16 |
| Saint fights played out | 2 (both lost, both with a hand of Barnacles) | F37 |
| Card fights, defeats | about 330, 3 | F03 |
| Defeats caused by a hand of Barnacles | 3 of 3; 2 more forced reloads | F37 |
| Largest Barnacle count seen in hand | about 15 | F37 |
| Elite fights, won first try | about 42, all | F14 |
| Elite fights costing more than 12% of VITAE | 6 of about 42 | F14 |
| Hazard tries cleared | 21 of about 110 | F05 |
| Testers who could not find COMMIT | 23 of 24 | F09 |
| Verdict medians: fun, clarity, difficulty | 6, 4, 3 | README |
| Verdicts naming "say where to go" in their top three | 19 of 24 | README |

## Adjustments

| # | Adjustment | Measure | S1 | S2 unchanged | S2 changed | Verdict | Confidence |
|---|---|---|---|---|---|---|---|
| A1 | Barnacles capped at 3 in hand | locks; largest pile; Saint outcome | 5 locks; 15; Saint 0 of 2 | no lock; largest 2; no Saint fight yet | no lock; largest 3; Saint 1 of 1 (08, first try, 194 to 93) | better, on one fight; the unchanged half has not met the Saint | 55 |
| A2 | Fight shows the Barnacle's real text | what the detail says | "minor for now" | "minor for now" (19) | the real rule (20, 22) | works as text; the card still offers a dead APPLY in both halves | 85 |
| A3 | Quest lines name the cave, camp and Lighthouse | testers past step 1; with the key or further | 6 of 24; 3 | 6 of 12; 3 | 7 of 12; 5 | small gain; early lead (2 against 5 at 50 minutes) closed | 45 |
| A4 | Elites two levels higher | fights that cost over 12% of VITAE | 6 of about 42 | 0 of 16 | 3 of 20 (02, 10, 20; two on the Wrecker) | slight; elites still no threat | 55 that it is not enough |
| A5 | COMMIT fixed on screen | testers hunting for COMMIT | 23 of 24 | 10 of 12 | 0 of 12 | better; side effect: footer clips the last stat row | 90 |

Read at evidence `2965330`, 1 h 45 min into series 2. Nothing here is final.

## Knowing how to play (S1 against the S2 unchanged half)

Same game, different briefing.

| Measure | S1 (24, about 2 hours) | S2 unchanged (12, 1 h 45 min) |
|---|---|---|
| Past quest step 1 | 6 of 24 (25%) | 6 of 12 (50%) |
| Holding the key or further | 4 of 24 | 3 of 12 |
| Defeats | 3 | 0 |
| Elite fights costing over 12% | 6 of about 42 | 0 of 16 |
| Hunting for COMMIT | 23 of 24 | 10 of 12 |

Knowing the rules doubles progress through the quest and makes fights even safer. It does not fix COMMIT, hazards, or the map (one unchanged run already ended stuck at step 1).

Caution: the lead edited the how-to-play sheet twice during series 2 (12:59 and 13:01 UTC), adding that sealed nodes exist and that testers can walk back. Both halves read the same sheet, so the comparison between halves holds; progress after 13:00 is partly the sheet.
