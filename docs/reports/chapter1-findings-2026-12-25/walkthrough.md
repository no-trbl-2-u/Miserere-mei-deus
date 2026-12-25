# Morning walk-through

Every change suggested so far, most valuable first. For each: what was seen, the change, and a recommendation: keep, drop, or your call. The adjustments ran only on series branches; nothing here is in the game. To undo one on a series branch, revert its one commit.

Status: series 1 read in full. Series 2 and 3 results will be added under each item.

## At a glance

| # | Change | Seen in S1 | Recommendation today | Confidence |
|---|---|---|---|---|
| A1 | Barnacles capped at 3 in hand | all three defeats, both boss fights | keep (pending S2) | 90 |
| A3 | Quest lines say where to go | 18 of 24 never left step 1 | your call: the wording is yours | 60 that text alone is enough |
| A5 | COMMIT fixed on screen at level up | 23 of 24 could not find it | keep (pending S2) | 70 |
| A2 | Fight shows the Barnacle's real text | placeholder line in the boss fight | keep (pending S2) | 75 |
| A4 | Elites two levels higher | 42 elite fights, all won first try | your call after S2: size unknown | 40 |

## A1. Barnacles capped at 3 in hand

- Seen: [22 at the Saint, seven Barnacles and nothing else, six dice unusable](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e446b9f/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/shots/250-boss-six-barnacles-54hp.webp); [04 at the Saint, four Barnacles and nothing else](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/4dd810e/docs/reports/chapter1-playtest-2026-12-25/testers/04-blood-price-b/shots/167-fight-boss-barnacle-lock.webp); [13 dying to the Coralback with about fifteen](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/4dd810e/docs/reports/chapter1-playtest-2026-12-25/testers/13-saver/shots/162-fight10-defeat.webp); [05 with fourteen](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/4dd810e/docs/reports/chapter1-playtest-2026-12-25/testers/05-merciful-a/shots/077-fight8-barnacle-wall.webp).
- Why it happens: the hand is 5; a Barnacle holds a slot and only falls off when a body die pays for a card; Barnacles are added with no limit. Five Barnacles means no card to pay for.
- Change: at most 3 Barnacles in hand (one constant, two call sites in the engine).
- What it costs: the crabs and the Saint get easier. The Saint adds 2 or 3 Barnacles a move, so the cap bites every turn.
- Recommendation: keep. Finding F37, pitch P15.
- S2 result: pending.

## A3. Quest lines say where to go

- Seen: [the errand unchanged after the Wreck](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/4dd810e/docs/reports/chapter1-playtest-2026-12-25/testers/18-reads-everything/shots/131-quest-after-wreck.webp); [the keep gate refusing a tester who holds step 2](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/4dd810e/docs/reports/chapter1-playtest-2026-12-25/testers/10-reckless/shots/133-quest-keep-gate.webp); [the journal a tester opened to find "the dark tower"](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/4dd810e/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/shots/169-map-quest-tracker.webp).
- Why it happens: step 1 never mentions the sea cave behind the Wreck; step 2 says "the dark tower" where the map says "Lighthouse"; nothing marks either on the map.
- Change: two objective lines get one plain clause each. Test wording, not canon.
- Recommendation: your call. If S2 shows the text works, replace it with your own line. If it does not, the map needs a marker (pitch P03). Finding F16.
- S2 result: pending.

## A5. COMMIT fixed on screen at level up

- Seen: [0 of 4 points left to place, no button in view](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/4dd810e/docs/reports/chapter1-playtest-2026-12-25/testers/10-reckless/shots/151-bug-ascend-commit-invisible.webp); [the same for the navigation tester](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/4dd810e/docs/reports/chapter1-playtest-2026-12-25/testers/21-navigation/shots/107-ascend-commit-invisible.webp).
- Why it happens: COMMIT is the last item inside a scrolling sheet with the scroll bar hidden.
- Change: the COMMIT row moves out of the scroll area to a fixed footer.
- Recommendation: keep. Finding F09, pitch P02.
- S2 result: pending.

## A2. Fight shows the Barnacle's real text

- Seen: [the Barnacle's detail in the boss fight: "This effect — minor for now."](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/4dd810e/docs/reports/chapter1-playtest-2026-12-25/testers/04-blood-price-b/shots/163-fight-boss-barnacle.webp).
- Why it happens: the fight's card detail prints a default for a card with no effect clause. The engine's card text already names the counter.
- Change: print the card's own description when it has one.
- Recommendation: keep. It also stands in for part of pitch P06. Finding F23.
- S2 result: pending.

## A4. Elites two levels higher

- Seen: about 42 elite fights, all won on the first try; most cost 12% of VITAE or less. One card took 237 of an elite's 264 on turn 2 (17). No picture shows this better than the fight rows.
- Change: sea cave elites level 5 to 7, lighthouse path 7 to 9, keep causeway 8 to 9.
- What it costs: fights already run long; a higher level also raises the elite's VITAE.
- Recommendation: your call after S2. If VITAE lost per elite does not move toward a third while rounds go up, drop it and look at the cards that win alone (F34) instead. Finding F14.
- S2 result: pending.

## Not adjusted, still worth your attention

Ranked in the README's pitch table. The ones no series will test because the fight and hazard screens are out of bounds: pick the card you touch (P09, 19 testers), show TANGLE (P12), name the dice (P08), name the dove button (P05), number the foe's intent (P07), teach the hazard before the clock (P17). Bugs to fix whatever the series say: placeholder and developer text (P06), the false crash screen (P01), Back and reload (P04), the smith exit that undoes work (P16).
