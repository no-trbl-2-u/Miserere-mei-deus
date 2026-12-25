# Morning walk-through

Every change suggested so far, most valuable first. For each: what was seen, the change, what the series said, and a recommendation: keep, drop, or your call. The adjustments ran only on series branches; nothing here is in the game. To undo one on a series branch, revert its one commit.

Status: series 1 and 2 read in full. Series 3 results will be added under each item.

How the series ran:
- Series 1 (S1): 24 testers, not told how to play. Nobody finished.
- Series 2 (S2): 24 told how to play. Odd numbers on today's game, even numbers with A1 to A5. 20 finished.
- Series 3 (S3): all 24 get the kept fixes; odd numbers also get two danger changes. See `adjustments/series-3.md`.

## At a glance

| # | Change | Series 2: unchanged half | Series 2: changed half | Recommendation | Confidence |
|---|---|---|---|---|---|
| A1 | Barnacles capped at 3 in hand | Saint 6 of 10 first try, 3 defeats | Saint 11 of 11, no defeat | keep, and decide how hard the Saint should be | 90 |
| A5 | COMMIT fixed on screen at level up | 10 of 12 hunted for it | 0 of 12 | keep, with the scroll bar shown | 95 |
| A3 | Quest lines say where to go | 9 of 12 finished | 11 of 12 finished | your call: the wording is yours | 60 |
| A2 | Fight shows the Barnacle's real text | "minor for now" | the rule | keep; the card needs more than text | 80 |
| A4 | Elites two levels higher | elites cost 0% of VITAE | 2.5% | drop | 85 |
| K5 | A far node says "no road from here", not "sealed" | new in S3 | understood; shows about a second; covers the quest line | keep, make it stay | 70 |
| K6 | "Ready to turn in" names the place | new in S3 | quoted by 6 who still could not find the place | keep; not enough alone | 85 |
| D1 | THORNS fades by a quarter a round | new in S3, odd half | largest thorns 44 against 99; no change in danger | your call, lean drop | 55 |
| D2 | LEECH lasts 2 turns, not 3 | new in S3, odd half | longer fights; one deck hit the 60-round limit three times | drop | 70 |

## A1. Barnacles capped at 3 in hand

- Seen: [S2 13, six Barnacles and nothing else, six dice unusable](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/13-saver/shots/145-barnacle-softlock.webp); [S2 17, five Barnacles, VITAE 33](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/17-genre-expert/shots/148-boss-turn-dire-33vitae.webp); [S1 22, seven](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e446b9f/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/shots/250-boss-six-barnacles-54hp.webp); [S1 13 dying to the Coralback with about fifteen](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e446b9f/docs/reports/chapter1-playtest-2026-12-25/testers/13-saver/shots/162-fight10-defeat.webp).
- Why it happens: the hand is 5; a Barnacle holds a slot and only falls off when a body die pays for a card; Barnacles are added with no limit. Five Barnacles means no card to pay for.
- Change: at most 3 Barnacles in hand (one constant, two call sites in the engine).
- Series 2: every defeat in both series (6) came with five or more Barnacles in hand. With the cap: no defeat, never more than 3, Saint won 11 of 11 on the first try. [With the cap a dead turn passes](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/08-elementalist-b/shots/062-fight-saint-danger.webp).
- What it costs: the Saint loses the only thing that beat anyone. Without the cap he sits near your 70% yardstick, by a cause testers called unfair. With it he is too easy.
- Recommendation: keep the cap. Then decide where the Saint's danger should come from instead; D1 and D2 in series 3 are one try at that. Finding F37, pitch P15.
- S3 result (all 24): never above 3 in hand; Saint 22 of 23 on the first try. Keep. The Saint is now too safe (yardstick about 70%).

## A5. COMMIT fixed on screen at level up

- Seen: [S1, 0 of 4 points left to place, no button in view](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e446b9f/docs/reports/chapter1-playtest-2026-12-25/testers/10-reckless/shots/151-bug-ascend-commit-invisible.webp); [S2 changed half, COMMIT in view](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/06-merciful-b/shots/034-levelup-ascend.webp).
- Why it happens: COMMIT is the last item inside a scrolling sheet with the scroll bar hidden.
- Change: the COMMIT row moves out of the scroll area to a fixed footer.
- Series 2: 10 of 12 hunted for it without the change, 0 of 12 with it. Side effect in the picture above: the footer cuts the last stat row, and MAX VITAE and RESET are below it with no sign the list scrolls. No tester noticed.
- Recommendation: keep, and show the scroll bar (K4 in series 3) or let the list end above the footer. Finding F09, pitch P02.
- S3 result (all 24): nobody hunts for COMMIT. The scroll bar did not show in the web build and the MIND row is still cut ([19 shot 112](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/19-small-phone/shots/112-levelup-ascend.webp)). Keep; finish the row.

## A3. Quest lines say where to go

- Seen: [S1, the errand unchanged after the Wreck](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e446b9f/docs/reports/chapter1-playtest-2026-12-25/testers/18-reads-everything/shots/131-quest-after-wreck.webp); [S2 changed half, the errand naming the cave and camp](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/20-readability/shots/047-memoir-book.webp); [S2 unchanged half, the same errand without it](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/21-navigation/shots/009-quest-memoir.webp).
- Change: two objective lines get one plain clause each. Test wording, not canon.
- Series 2: finished 11 of 12 against 9 of 12. Testers who found the cave quote the new line. Two who quote it still lost 40 minutes: the cave is reached from The Moored Ship, which the line does not name. Finding the way is still the top complaint of 11 of 12 in each half.
- Recommendation: your call. The text helps and is not enough; the map needs to point (pitch P03). If you keep a text fix, write the line yourself and name the ship. Finding F16.
- S3 result (with the ship named): nobody ended at step 1 (S1: 18; S2: 2). 11 cite the line. Keep, confidence 80. The wording is yours to write.

## A2. Fight shows the Barnacle's real text

- Seen: [S1, "This effect — minor for now." in the boss fight](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e446b9f/docs/reports/chapter1-playtest-2026-12-25/testers/04-blood-price-b/shots/163-fight-boss-barnacle.webp); [S2 changed half, the rule shown](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/22-cards-and-shop/shots/053-fight1-barnacle-detail.webp); [and the card still offering APPLY](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/22-cards-and-shop/shots/055-bug-barnacle-apply-offered.webp).
- Change: print the card's own description when it has one.
- Series 2: works as text. Four testers who had the rule still dragged the card or put dice on it: the rule sits in the row for a die, on a card that takes none, and APPLY is still offered.
- Recommendation: keep. The Barnacle then needs a face that says "spend a body die on another card" and no APPLY; that is fight-screen design, yours to call. Finding F23, pitch P06.

## A4. Elites two levels higher

- Change: sea cave elites level 5 to 7, lighthouse path 7 to 9, keep causeway 8 to 9.
- Series 2: 42 elite fights a side, all won. Median VITAE lost 0% against 2.5%; rounds the same. Two fights bit, both the Wrecker. It also broke two pinned tests on the series branch.
- Recommendation: drop. Elites are safe because of what the player's cards do, not because of their level. Finding F14.

## K5 and K6. The map's words (new in series 3, all testers)

- Seen: ["This path is sealed. I will not say for how long." on a node that is only far away](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/10-reckless/shots/110-map-wreck-south.webp); [The Paid Key, "Ready to turn in", no place named](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/14-spender/shots/094-map-pan-east.webp).
- Series 2: four runs ended stuck on these words; seven testers went to the wrong place to turn in; 2 to 13 minutes from the Saint's death to the chapter end.
- Change: the far-node tip says there is no road from here; "Ready to turn in" adds "at The Keep Gate" or "at The River Bridge".
- S3 result: the "no road" tip is read and understood, but it shows for about a second and covers the quest line. "Ready to turn in at The Keep Gate" is quoted by 6 testers who then lost 15 to 40 minutes looking for the gate. Keep both; they do not replace a mark on the map (P03) or the windmill road fix (F47).

## D1 and D2. Danger (new in series 3, odd-numbered testers only)

- Seen: [thorns at 149 with a hand of seven Barnacles, Saint at 20](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/01-defender-a/shots/150-combat-turn-boss-20-vitae-95.webp); [S1, thorns at 70](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e446b9f/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/shots/251-boss-thorns-x70-panel.webp).
- Series 2: thorns reached 134 to 180 and won fights the player could not act in; leech ended elite fights above where they began. Fight balance is in the top three of 15 of 24 verdicts.
- Change: THORNS fades by a quarter each round instead of by 1; each LEECH lasts 2 foe turns instead of 3.
- Recommendation: none yet. This is the open question, and the sizes are guesses (confidence 45 and 40).
- S3 result: Saint 11 of 12 (changed) against 11 of 11; winners lose about 19% of VITAE in both; 20 fights of 12 rounds or more against 11. No tester noticed the new card text. Tester 13 lost three times at the hidden 60-round limit ([13 shot 130](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/13-saver/shots/130-saint-defeat-screen.webp); F48). Drop D2. D1 is your call: it works as built and nobody felt it.

## Not adjusted, still worth your attention

Ranked in the README's pitch table. New from series 2:
- The keep road is drawn through the windmill but does not join it (F47): seven to nine testers, 10 to 60 minutes each.
- No chapter-end screen; the Saint pays 1,280 XP and takes the player from level 8 to 15 in one step (F44, F45).
- A healing deck can neither win nor lose the Saint (F46).
- Hazards: about 9 of 111 tries cleared by testers who had the rules (F05, pitch P17).

Out of bounds for the series, yours to call: pick the card you touch (P09), show TANGLE (P12), name the dice (P08), name the dove button (P05), number the foe's intent (P07). Bugs to fix whatever the series say: placeholder and developer text (P06), the false crash screen (P01), Back and reload (P04), the smith exit that undoes work (P16).

## New from series 3

- F48, P18: a fight ends in Defeat at round 60, at full VITAE, with no word why ([13 shot 130](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/13-saver/shots/130-saint-defeat-screen.webp)). Small fix: show the count late, name the cause.
- F45: the CHAPTER COMPLETE screen exists ([16 shot 081](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/16-skips-text/shots/081-chapter-end-next-map-end.webp)) but shows only after MOVE; 2 of 22 finishers saw it.
- F49: a card plays on release with no APPLY (22 of 24).
- F50: a hazard near miss reads "0% OF THE GOAL" (12).
- Your call, the largest one: with Barnacles capped, 22 of 23 beat the Saint on the first try with four fifths of their VITAE. Weakening the player's engines (D1, D2) only made fights longer. The danger has to come from the Saint's side.
