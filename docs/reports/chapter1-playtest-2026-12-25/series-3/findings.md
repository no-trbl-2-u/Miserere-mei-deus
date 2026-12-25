# Chapter 1 playtest, series 3 findings

24 AI testers, one play each, web build. Self-reported; they show friction and patterns, not true win rates. Series 2 is in [../series-2/findings.md](../series-2/findings.md), series 1 in [../findings.md](../findings.md).

| Half | Testers | Build | Changes |
|---|---|---|---|
| K+D | odd | `c7e3b65b` | K1 to K6, D1, D2 (plus text to match D1 and D2) |
| K | even | `2c68260c` | K1 to K6 |

K1 Barnacle cap 3; K2 real Barnacle text; K3 quest lines name the route; K4 level-up COMMIT fixed, plus scrollbar; K5 new tooltip on far map nodes; K6 "Ready to turn in at <place>"; D1 THORNS fades by a quarter; D2 LEECH 2 turns.

One mechanics test fails on the series build from K1 on: "Saint Beneath is winnable and not free" (bot win rate 0.90, bound under 0.9).

## 1. Finish table

| Measure | K+D (odd) | K (even) | All |
|---|---|---|---|
| Finished | 11 of 12 | 11 of 12 | 22 of 24 |
| Not finished | [13](testers/13-saver/verdict.md) | [20](testers/20-readability/playstyle.md) | 2 |
| Boss defeats | 3 (all 13) | 0 | 3 |
| Other fight defeats | 0 | 0 | 0 |

| Tester | How it ended |
|---|---|
| 13 (saver) | Lost to the Saint Beneath 3 times, each on the 60th END, at 188, 152 and 188 VITAE before the last END. A turn cap is apparent; no screen read stated one |
| 20 (readability) | Stopped at quest 3, level 9: could not find the way back to the Keep Gate. Sent back once, then stopped again, against the brief (under 6 hours, not every node tried) |

## 2. K against K+D

| Score (1 to 10) | K+D mean / median | K mean / median |
|---|---|---|
| Fun | 6.4 / 7 | 6.4 / 6.5 |
| Clarity | 4.3 / 4 | 4.7 / 5 |
| Difficulty | 3.4 / 3 | 2.8 / 3 |

| From the CSV | K+D | K |
|---|---|---|
| Fight rows | 203 | 201 |
| Fights per tester, median | 16.5 | 16.5 |
| Non-boss fights: rounds, mean / median | 7.0 / 6 | 6.1 / 6 |
| Non-boss fights: VITAE lost, mean / median | 3.1 / 0.5 | 3.6 / 2 |
| Elite fights (38 and 39): rounds, mean / median | 7.6 / 7 | 6.2 / 6 |
| Elite fights: VITAE lost, mean / median | 6.0 / 4 | 2.8 / 2 |
| Saint wins (11 rows each): rounds, mean / median | 15.4 / 13.5 | 12.9 / 12 |
| Saint wins: VITAE lost, mean / median | 59 / 45 | 73 / 67 |
| Hours, median | 2.6 | 2.3 |

How computed:

- Scores: the 12 `verdict.md` files in each half. Where difficulty was split, the fight score is used.
- Fights: `all-fights.csv` without hazard rows. Unreadable values are left out of that figure. One K+D Saint row has no round count.
- VITAE lost is before minus after; it goes negative when a fight ends higher than it began.
- Hours: first to last timestamp in each `log.jsonl`, pauses and send-backs included.

D1 and D2, observed only:

- Rounds run longer in K+D, and elites took more VITAE. Saint wins took less. Samples are small and personas differ between halves.
- No odd tester reports noticing a THORNS fade or a shorter LEECH. Some still call Rose Wrap THORNS "permanent" (05, 19) or LEECH uncapped (03, 13).
- Both halves still name THORNS or LEECH engines as what wins.

## 3. What each change appears to have done

Confidence is in the verdict as written. All 24 had K1 to K6, so these rest on tester reports and on series 2, not on a control half.

| Change | Verdict | Confidence |
|---|---|---|
| K1 Barnacle cap 3 | Cap appears to hold; dead turns remain | 60 |
| K2 Barnacle text | Rule shows in the card detail; the card face does not carry it | 85 |
| K3 Quest lines name the route | Helped testers who read the full line; the search remains | 55 |
| K4 COMMIT and scrollbar | Fixed | 95 |
| K5 Far-node tooltip | **UNMEASURED**: the sheet explains "This path is sealed" | none |
| K6 "Ready to turn in at <place>" | **Blurred**: the sheet names the Keep Gate and the river bridge | none |

| Change | For | Against |
|---|---|---|
| K1 | No defeat tied to a Barnacle hand (series 2 had 2). Two screenshots of 10's worst hands show [3](testers/10-reckless/shots/105-boss-all-barnacle-hand.webp) [Barnacles](testers/10-reckless/shots/104-boss-t6-barnacles.webp). 06, 07, 11 report at most 3 | 10, 13, 16, 17 write of up to 4 or 5. I saw no screenshot showing more than 3; other shots were not all checked |
| K2 | [Detail states the rule](testers/22-cards-and-shop/shots/025-fight1-barnacle-detail.webp); [18](testers/18-reads-everything/ux.md) calls it exact | Face reads ": utility" (19, 20, 22). 07, 09, 11, 14, 15 say the card does not teach the rule. APPLY still offered |
| K3 | 11, 16, 21 quote the line and followed it; all 24 reached the Fishermen's Camp | Map banner cuts the line off (16, 20, 21, 23). Slow camp search still reported: 03, 11, 13, 15, 16, 18, 20, 22 |
| K4 | 0 of 24 report COMMIT hidden (series 2 today build: 10 of 12) | MIND row clipped behind the COMMIT bar or a panel edge (19, 20). A committed point was lost on reload once ([22](testers/22-cards-and-shop/bugs.md)) |
| K6 (note only) | | The place is named, but testers still could not find the road to the Keep Gate (section 4) |

## 4. Most repeated findings, all 24

Counts are from each tester's notes (my reading, so treat as approximate).

| Finding | Count | Testers |
|---|---|---|
| Ordinary fights and elites pose little danger | 24 | all |
| Timed hazard: clock, die drops, APPLY or the result is unclear or unforgiving | 24 | all |
| Fanned hand overlaps; the neighbouring card is picked up | 22 | 01-11, 13-15, 17-24 |
| Releasing a dragged card can play it at once, with no APPLY | 22 | 01, 02, 04-07, 09-24 |
| Map does not show where the quest goes | 20 | 01-05, 07, 09-11, 13-16, 18-24 |
| Boss XP jumps many levels after the last fight that could use them | 20 | 02-11, 14-19, 21-24 |
| Momentum wheel: order or what counts is not taught | 18 | 03, 04, 06-09, 11-13, 15-20, 22-24 |
| Road to the Keep Gate hard to find | 17 | 01, 03, 04, 07, 09-12, 14, 16, 18-24 |
| Barnacles fill the hand, dead turns | 17 | 02, 03, 05-08, 10, 11, 13-18, 20, 22, 24 |
| Walking back is one road per tap | 16 | 02, 03, 05, 06, 08-11, 13-15, 17, 20-23 |
| "Previous session crashed" banner or the audio `play()` error behind it | 15 | 04, 06-09, 11, 12, 15-17, 19-23 |
| No visible SCRAP target | 13 | 05, 06, 08, 09, 13, 14, 16-21, 24 |
| Barnacle rule not on the card, or APPLY on it does nothing | 12 | 01, 07, 09-11, 14-16, 19, 20, 22, 24 |
| Hazard reads "0% OF THE GOAL" with one meter largely filled | 11 | 01, 05, 07, 08, 10, 11, 18, 20, 21, 23, 24 |
| FREE line hidden or unlabeled on card faces | 10 | 01, 02, 07, 11, 15, 18-20, 22, 24 |

## 5. Against series 2

| Measure | S2 today / adjusted | S3 K+D / K |
|---|---|---|
| Finished | 9 / 11 of 12 | 11 / 11 of 12 |
| Boss defeats | 3 (three testers) / 0 | 3 (one tester) / 0 |
| Median fun | 6 / 6 | 7 / 6.5 |
| Median clarity | 4 / 4.5 | 4 / 5 |
| Median difficulty | 3 / 3 | 3 / 3 |
| Median hours | 2.7 / 2.4 | 2.6 / 2.3 |
| Median fights | 17.5 / 16.5 | 16.5 / 16.5 |
| Rounds per fight, mean (all fights) | 7.7 / 7.3 | 8.2 / 6.5 |
| VITAE lost per fight, mean (all fights) | 7.4 / 8.8 | 8.9 / 7.2 |

- Series 2 fight rows were recomputed from its CSV the same way, hazard rows left out.
- Not comparable: anything about finding the camp. Series 2 testers' sheet named the road; series 3's does not.
- Finding counts are not compared one to one: series 2 and 3 group reports differently.
- Still at the top in both: hazards, little danger, hand overlap, no pointer on the map.

## 6. Bugs reported (unverified)

None of these was reproduced or checked against the code.

| Report | Testers |
|---|---|
| Defeat on the 60th END against the Saint, no cause shown | [13](testers/13-saver/bugs.md) |
| Crash banner after a plain reload (audio `play()` rejection) | 04, 06-09, 11, 12, 15-17, 19-23 |
| A reward pays gear already held | 01, 06, 09, 11, 21, 24 |
| Elite UPGRADE INSTEAD plus HOLD lands on the Book of Deeds | 02, 18, 19, 22 |
| Map stops answering taps or does not redraw | 04, 08, 09, 19, 22 |
| Card drags silently ignored (TANGLE, raised dice tray, after a surge) | 07-09, 19 |
| Browser Back from the crash report lands on character select, X dead | 06, 19, 21, 22 |
| Reload on reward, rest, cache, cutscene, hazard or quest screens leaves a dead screen or loses the event | [23](testers/23-breaker-reload/bugs.md) |
| Smith work lost on reload; browser Back discards it | 23, 12 |
| Browser Back skips or leaves a fight | 16, 23 |
| Smith upgrade says it charged but the money stays | [14](testers/14-spender/bugs.md) |
| Hazard APPLY half covered by the hand at 390x844 | [22](testers/22-cards-and-shop/bugs.md) |
| Barnacle can be staged and takes a die | 16, 20, 22, 24 |
| Developer note ("trial card, sub-lane") on card detail | 18, 20, 22 |
| Internal id `grey-ward` in a shop refusal | 08, 13 |
| Saint shows 640 VITAE; `docs/game-model.md` says 320 at level 8 | 01, 05, 19 |
| Chapter-complete screen: seen by 15 and 16; reported missing by 04, 05, 06, 10, 17, 18, 24 | cause unknown |

## Limits

| Limit | Detail |
|---|---|
| Small n | 12 a half, one play each, personas differ between halves |
| Self-reported | Scores, rows and findings are the testers' own; many rounds are hand counts |
| Not blind | All read the rules sheet and `docs/game-model.md`; the sheet leaves out the road to the camp |
| Web build | Cannot judge touch feel, sound or phone speed; drag and timer trouble may be the driver |
| Win rates | Friction and patterns only, not true win rates |
| Rule breaches | Several map taps per command, self-reported: odd 03, 07, 11, 15, 21, 23; even 06 (one `for` loop). 07 also queued some next-turn drags before seeing the hand |
| Send-backs | At least 11, 20 and 22 were sent back after stopping early |
