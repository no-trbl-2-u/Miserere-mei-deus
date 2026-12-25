# Series comparison

What each adjustment did, series by series: better, worse or no clear change, with confidence. Filled in as each series completes. Single plays by AI testers show friction and patterns, not true win rates.

## Design

| Series | Game | Testers | Told how to play | Status |
|---|---|---|---|---|
| S1 | today's game (build `aeb0cd5`) | 24, about 2 hours each | no | complete, evidence `4dd810e` |
| S2 unchanged half | today's game | 12, odd numbers | yes | started 11:23 UTC |
| S2 changed half | today's game + A1 to A5 (`adjustments/series-2.md`) | 12, even numbers | yes | started 11:23 UTC |
| S3 fixes-only half | today's game + K1 to K6 (`adjustments/series-3.md`), build `2c68260` | 12, even numbers | yes | started 16:40 UTC |
| S3 danger half | the same + D1, D2, build `c7e3b65` | 12, odd numbers | yes | started 16:40 UTC |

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

## Adjustments (series 2, final)

| # | Adjustment | Measure | S1 | S2 unchanged (12) | S2 changed (12) | Verdict | Confidence |
|---|---|---|---|---|---|---|---|
| A1 | Barnacles capped at 3 in hand | Saint first try; defeats; largest pile | 0 of 2; 3; 15 | 6 of 10; 3 (all with 5 or more Barnacles); 7 | 11 of 11; 0; 3 | better | 90 |
| A2 | Fight shows the Barnacle's real text | what the detail says; testers who still try to play it | "minor for now" | "minor for now"; 5 | the rule; 4 | better as text, not enough: the card still offers APPLY | 80 |
| A3 | Quest lines name the cave, camp and Lighthouse | finished; ended stuck on the map; verdicts naming "finding the way" | 0; 9; 19 of 24 | 9; 2 (15, 23); 11 of 12 | 11; 1 (24); 11 of 12 | better, modest: testers quote it, and still lose time where it names nothing | 60 |
| A4 | Elites two levels higher | VITAE lost per elite, median; fights over 15%; rounds | about 3%; 5 of 42; 2 to 22 | 0%; 0 of 42; 8 | 2.5%; 3 of 42; 8 | no clear change | 85 |
| A5 | COMMIT fixed on screen | testers hunting for COMMIT | 23 of 24 | 10 of 12 | 0 of 12 | better; clips the last stat row | 95 |

Read at evidence `87a6d8f`, series 2 complete. Twelve single plays a side by AI testers: patterns, not rates.

Series 3 keeps A1, A2, A3 (extended) and A5 (corrected), drops A4, adds two signposting changes for all 24 and two danger changes for the odd-numbered half. See `adjustments/series-3.md`.

## The Saint in series 2

| Half | Reached | Won first try | Defeats | Stalled | VITAE left when won first try, median | Largest Barnacle pile |
|---|---|---|---|---|---|---|
| Unchanged | 10 | 6 | 3 (05, 13, 17) | 1 (09) | 133 of about 200 | 7 |
| Changed | 11 | 11 | 0 | 0 | 125 of about 210 | 3 |

Against the provisional yardstick (about 70% counting one retry): unchanged 8 of 10 within two tries; changed 11 of 11 on the first. The cap removes the only thing that beat anyone. Without it the Saint is near the yardstick, by a cause players called unfair ("unfair", 13; "unfair stretch", 03).

## Verdicts in series 2

| Half | Fun | Clarity | Difficulty | Finding the way | Fight balance | Barnacles |
|---|---|---|---|---|---|---|
| Unchanged (12) | 6 | 4 | 3 | 11 | 6 | 4 |
| Changed (12) | 6 | 4.5 | 3 | 11 | 9 | 0 |
| S1 (24) | 6 | 4 | 3 | 19 | 8 | 4 |

Medians, then the number of verdicts naming each theme in their top three. The adjustments took Barnacles and COMMIT off the list; they did not move the scores.

## Knowing how to play (S1 against the S2 unchanged half)

| Measure | S1 (24, about 2 hours) | S2 unchanged (12, about 3 hours) |
|---|---|---|
| Finished the chapter | 0 | 9 of 12 |
| Ended stuck on the map | 9 | 2 |
| Defeats | 3 | 3 |
| Saint first try | 0 of 2 | 6 of 10 |
| Elite fights over 15% of VITAE | 5 of about 42 | 0 of 42 |
| Hazard tries cleared | 21 of about 110 | about 3 of 58 |
| Hunting for COMMIT | 23 of 24 | 10 of 12 |
| Fun, clarity, difficulty (median) | 6, 4, 3 | 6, 4, 3 |

Knowing the rules turns a chapter nobody finished into one most finish, and makes fights safer still. It does not teach hazards, find COMMIT, or raise the scores.

Caution: S2 ran an hour longer than S1. The how-to-play sheet included the road to the camp from 11:25 UTC and gained map rules at 13:00; the lead reports that several testers saw the later lines only after their runs ended. Both halves had the same sheet.

## Series 3 (started 16:40 UTC)

Set-up, from the evidence README: one how-to-play sheet for both halves, not edited once testers start. It keeps the map rules and says where the key and the last step are turned in, and leaves out the road to the camp. So K3 (quest lines) can be measured against series 2; K5 (far-node wording) cannot; K6 (turn-in place) is blurred. The danger comparison, odd against even, is clean.

### Series 3, interim read at evidence `1f3c880` (2 h 20 min in; not final)

Read through a Sonnet digest (17 pictures opened by it). D = odd numbers, danger changes; E = even numbers, fixes only.

| Measure | D (odd, 12) | E (even, 12) | Read |
|---|---|---|---|
| Saint, first try | 3 of 4 (05, 17, 21; 13 lost in 61 rounds) | 8 of 8 | no gain in danger; one very long loss |
| Largest THORNS seen | 44 | 99 | D1 does cap thorns |
| Elite VITAE lost, median | 3.6% | 1.1% | no real change |
| Defeats in about 380 fights | 1 | 0 | |
| Testers who say thorns or leech felt weak | 0 | 0 | D testers still call both too strong |
| Ended stuck | 0 | 0 | |

- D13 (10 cards, leech and healing, no burst, no thorns) fought the Saint for 61 rounds, relighting LEECH each time it ran out, and died with the Saint at 45. This is the stall F46 describes, made longer by D2. One fight.
- Finding the way: nobody stuck so far. The sea cave is found from the quest line by most ("past the wreck and the moored ship, through the sea cave"). The keep road still costs 15 to 40 minutes (03, 07, 12, 14, 16, 19, 21, 23): "Ready to turn in at The Keep Gate" names a place testers cannot find (F47). The new far-node tip is understood but shows for about a second and covers the quest line.
- Level up: COMMIT is in view; the MIND row is still cut and no scroll bar shows in the web build (K4's second part did not take effect there).
- One tester (16) shows a CHAPTER COMPLETE screen, which counts against F45.

## Series 3, final (evidence `75b64d9`, complete 20:17 UTC)

All 24 played K1 to K6. D = odd numbers, also D1 (THORNS fades by a quarter a round) and D2 (LEECH lasts 2 turns). E = even numbers.

| Measure | D (12) | E (12) | Read |
|---|---|---|---|
| Finished the chapter | 11 | 11 | 13 lost to the Saint; 20 lost on the keep road |
| Saint, first try | 11 of 12 | 11 of 11 | yardstick is about 70% with one retry: far too safe |
| Saint, VITAE lost by winners (median) | about 19% | about 19% | no change |
| Saint, rounds (median, wins) | 14 | 12 | slightly longer |
| Defeats | 3 (all 13, round limit) | 0 | F48 |
| Largest THORNS seen | 44 | 99 | D1 works as built |
| Elite fights; median VITAE lost | 37; 2.1% | 39; 1.0% | yardstick is about a third |
| Elites over 15% of VITAE | 5 | 2 | 3 of the 5 are one tester (07) |
| Fights of 12 rounds or more | 20 of 199 | 11 of 201 | longer, not harder |
| "Too long" in the top three | 3 | 0 | |
| "Too easy" in the top three | 7 | 7 | |
| Noticed the changed card text | 0 | - | |
| Fun, clarity, difficulty (median) | 7, 4, 3 | 6.5, 5, 3 | |
| Hazards cleared of tried (hand count) | about 8 of 46 | about 10 of 47 | |

Verdict on the danger changes: D1 and D2 made fights longer and added no danger. One slow deck was pushed past the hidden 60-round limit. Do not keep D2. D1 alone is unproven: it halves the largest thorns and nobody felt it.

## The three series side by side

| Measure | S1 (24, untold, today's game) | S2 unchanged (12) | S2 changed (12) | S3 (24, K1 to K6) |
|---|---|---|---|---|
| Finished | 0 | 9 | 11 | 22 |
| Ended lost on the map | 9 | 2 | 1 | 1 |
| Saint first try | 0 of 2 | 6 of 10 | 11 of 11 | 22 of 23 |
| Defeats | 3 | 3 | 0 | 3 (one tester, round limit) |
| Hunting for COMMIT | 23 | 10 | 0 | 0 |
| Finding the way in top three | 19 | 11 | 11 | 23 |
| Fun, clarity, difficulty | 6, 4, 3 | 6, 4, 3 | 6, 4.5, 3 | 7, 4.5, 3 |

Read: each fix removed the thing it aimed at (Barnacle lock, COMMIT hunt, dead end at step 1). None moved clarity or difficulty. With the blockers gone, every tester reaches the keep road and the map becomes everyone's complaint.

Caution: 2 single runs per deck family per half. These are patterns, not win rates.
