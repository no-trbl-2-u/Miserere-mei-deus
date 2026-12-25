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
| A1 | Barnacles capped at 3 in hand | largest pile at the Saint; Saint result | 15 on the Coralback; Saint 0 of 2 | 7, 7, 5 to 6, 3 to 4, 3, 3; Saint 5 of 6 (17 lost with 5 in hand; 19 won at 20 VITAE with 7) | never above 3; Saint 8 of 8 | better: removes the dead hand; makes an easy boss easier | 80 |
| A2 | Fight shows the Barnacle's real text | what the detail says | "minor for now" | "minor for now" | the real rule | works as text; the card face still says ": utility" and still offers a dead APPLY | 85 |
| A3 | Quest lines name the cave, camp and Lighthouse | chapter finished; key or further; ended stuck | 0; 4 of 24; 9 | 5 of 12; 8 of 12; 1 (15) | 7 of 12; 12 of 12; 0 | better, modest; muddied by the lead's help to both halves after 13:00 | 60 |
| A4 | Elites two levels higher | fights costing over 15% of VITAE | 5 of about 42 | 0 of 34 | 2 of 41 (both the Wrecker) | no clear change: elites are no threat at either level | 80 |
| A5 | COMMIT fixed on screen | testers hunting for COMMIT | 23 of 24 | 10 of 12 | 0 of 12 | better; side effect: footer clips the last stat row | 90 |

Read at evidence `5e17721`, 2 h 40 min into series 2. Not final: 17 is preparing a retry; eight testers have no verdict.

## The Saint in series 2

| Half | Fights | Won first try | VITAE left, median | Rounds, median | Largest Barnacle pile |
|---|---|---|---|---|---|
| Unchanged | 6 | 5 | 105 of about 200 (winners: 159, 124, 142, 85, 20) | 10 | 7 |
| Changed | 8 | 8 | 104 of about 210 (174, 138, 125, 110, 98, 97, 93, 84) | 10 | 3 |

Against the provisional yardstick (about 70% wins counting one retry), told players win 13 of 14 on the first try. The Saint has 640 VITAE and no way to stop thorns, leech and stacked VULNERABLE, which did most of the damage in 9 of 14 fights. Fourteen single plays by AI testers: a pattern, not a rate.

## Verdicts in series 2 so far

| Half | Verdicts | Fun | Clarity | Difficulty | Most-named change |
|---|---|---|---|---|---|
| Unchanged | 8 | 6 | 4 | 3 | map and quest direction, 7 of 8 |
| Changed | 8 | 6 | 4.5 | 3 | map and quest direction, 7 of 8; balance 5 of 8 |
| S1, all | 24 | 6 | 4 | 3 | say where to go, 19 of 24 |

The adjustments did not move the scores. In the changed half nobody names Barnacles or COMMIT; balance moves up.

## Knowing how to play (S1 against the S2 unchanged half)

| Measure | S1 (24, about 2 hours) | S2 unchanged (12, 2 h 40 min) |
|---|---|---|
| Finished the chapter | 0 | 5 of 12 |
| Key or further | 4 of 24 | 8 of 12 |
| Defeats | 3 | 1 |
| Saint fights won | 0 of 2 | 5 of 6 |
| Elite fights costing over 15% | 5 of about 42 | 0 of 34 |
| Hunting for COMMIT | 23 of 24 | 10 of 12 |
| Fun, clarity, difficulty (median) | 6, 4, 3 | 6, 4, 3 |

Knowing the rules turns a chapter nobody finished into one most can finish, and removes what little danger there was. It does not make it more fun or clearer by the testers' own scores.

Caution: the lead edited the how-to-play sheet during series 2 (11:26, 12:59, 13:01 UTC), adding the road to the camp and map rules, and sent some stuck testers back. Both halves got it, so the comparison between halves holds; the S1 comparison is partly the sheet.
