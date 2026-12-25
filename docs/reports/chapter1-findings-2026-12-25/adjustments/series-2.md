STATUS: READY

# Adjustments for series 2

Written by the findings watcher from series 1 (S1) evidence only. This watcher changes no game code; the playtest session applies these on a series-only branch, one commit each, never on main. Line numbers are at main `571a047` (the build commit `aeb0cd5` is an ancestor; the files below did not change between them).

Series 2 is split (owner, 2026-12-25 10:45 UTC, relayed): 12 testers on today's game, 12 on the game with these adjustments, all 24 told how to play. So each adjustment below names what to compare between the two halves.

The set is five, in order of value. Each stands alone: revert its one commit to undo it. Nothing here touches the fight screen's or hazard screen's design, secrets, the backend or the save format. A2 and A3 change text a player reads; the wording is plain test wording, not canon, and is for the series branch only.

Tests: A1, A2 and A4 may trip tests that pin the old value (a Barnacle count, quest text, the elite level table). On the series branch, update the pinned value in the same commit; do not skip or delete a test.

Yardsticks (provisional, relayed short answers of the owner, not confirmed): a play-built deck wins 50 to 85%; an elite costs about a third of VITAE; the Saint is won about 70% of the time counting one retry.

---

## A1. Barnacles in hand are capped at 3

- Finding: F37 (S1). Four testers ended with a hand of only Barnacles: 04 lost the Saint Beneath to it (the only finished boss attempt), 13 died to the Coralback (about fifteen in hand), 05 and 15 had to reload. Pictures: 04 shot 167, 13 shot 162, 05 shot 077, 15 shot 068. These are both defeats in about 330 fights. Confidence 95.
- Cause: the hand is 5 and refills to 5; a Barnacle holds a slot and falls off only when a body die pays for a card. Barnacles are appended with no limit, so with 5 or more no card is drawn and none can fall off.
- Exact change, two places that add Barnacles:
  1. `axiomancer-mechanics/src/Combat/combat.enemy-riders.ts`, function `addBarnacles` (line 519). Before: adds `n`. After: adds `Math.max(0, Math.min(n, BARNACLE_HAND_CAP - held))`, where `held` is the number of cards in `state.hand` with `cardId === BARNACLE_ID`; return the state unchanged and push no event when that is 0.
  2. `axiomancer-mechanics/src/Combat/combat.enemy-words.resolve.ts`, the `eff.barnacle` block (lines 255 to 261). Same clamp on `eff.barnacle`.
  3. New constant beside `BARNACLE_ID` in `axiomancer-mechanics/src/Cards/library/enemy-curses.cards.ts`: `export const BARNACLE_HAND_CAP = 3;`. Before: no cap (unbounded). After: 3.
- Expected effect: no hand of only Barnacles; at least 2 real cards drawn every turn against the crabs and the Saint; Coral Grows Over and the Saint's Communion (damage per Curse) top out lower. The crabs get a little safer, and they were already safe (F03). The Saint gets easier by an unknown amount: his moves add 2 or 3 Barnacles each, so the cap bites every turn. That is the point of the split.
- If the Saint then falls too easily in the changed half, series 3 can try a cap of 4.
- Compare between halves: largest Barnacle count in hand per fight; fights ended by reload or defeat on the Quay-Crab, Coralback and the Saint; END-only turns in those fights; Saint wins and tries.
- Undo: revert the commit.

## A2. The fight shows a Barnacle's real text

- Finding: F23, F37 (S1). 12 testers saw "This effect — minor for now." on the Barnacle in a fight; nobody learned the counter from the card (13 found it in the combat log, too late). Confidence 90.
- Cause: the fight's card detail prints a default line for a card with no effect clause. The engine's card already says it: `BARNACLE_CARD.description` = "A dead card that holds a hand slot. It cannot be played or scrapped. It falls off when you spend a body die on a card."
- Exact change: `axiomancer-mobile/state/presenters/combat-encounter.engine.ts`, the `case 'inert': default:` return of the detail builder (line 1828). Before: `subtitle: '<Title or Effect> — minor right now.'`, `outcomeLine: '<Title or This effect> — minor for now.'`. After: when the source card has a non-empty `description`, use it for both `subtitle` and `outcomeLine`; otherwise keep the old strings. No layout change.
- Expected effect: testers on the changed half spend a body die early against the crabs; fewer Barnacle floods even before the cap matters.
- Compare between halves: testers who name the body-die counter in their notes; Barnacle floods of 4 or more.
- Undo: revert the commit.
- Note: this changes words inside the fight's card detail, not its design. If the lead reads that as inside the fight-screen boundary, drop A2 and keep A1.

## A3. Quest lines say where to go next

- Finding: F16, F39 (S1). At the close, 18 of 24 testers were still on quest step 1; three reached the boss quest; 19 of 24 verdicts name "say where to go" in their top three changes. Three leaks: the step 1 line never mentions the sea cave past the Wreck (07, 12, 18 cleared the Wreck and stayed on step 1); step 2 says "the dark tower" where the map node is "The Lighthouse" (10 walked to the keep gate with step 2 in hand; 22 "would have quit looking for the dark tower"); arriving early at the lighthouse, bridge or gate shows only LEAVE. Confidence 90 that players are lost; 60 that text alone fixes it.
- Exact change: `axiomancer-mechanics/src/World/breakwater-chapter.questline.ts`, the objective `description` strings (the line shown in the map banner and Errands), two steps:
  1. Step 1 (line 118). Before: `Find the men of the boat that did not come in. Ann Greave's brother is one of them.` After: `Find the men of the boat that did not come in. Ann Greave's brother is one of them. Past the wreck, through the sea cave, the fishermen keep a camp.`
  2. Step 2 (line 127). Before: `The boy is under stones above the wrack. Climb to the dark tower and ask its warden who lit the light.` After: `The boy is under stones above the wrack. Climb to the dark tower, the Lighthouse past the lighthouse path, and ask its warden who lit the light.`
- Not changed: quest names, rewards, nodes, the cards that offer only LEAVE, the map. The map calls the node "Lighthouse" and the road to it "The Lighthouse Path"; the line now uses the map's own names.
- Expected effect: more testers turn in at the camp and reach the lighthouse with step 2; some reach the gate with the key. This is the adjustment that decides whether the Saint is fought at all in series 2.
- Compare between halves: quest step reached by each tester at 2 hours and at the end; testers who reach the keep; time and fights to the camp turn-in.
- Undo: revert the commit.
- Note: quest text is the owner's writing. This wording is a signpost for the test, to be replaced by the owner's own line if the effect shows.

## A4. Breakwater elites fight two levels higher

- Finding: F14 (S1). About 42 elite fights, all won on the first try. Most cost 12% of VITAE or less (many ended above where they started); five cost 19 to 28%; one cost 80%. Against the yardstick of about a third, elites are far too cheap for decks built in play. Confidence 90 on the finding; 40 that two levels is the right size.
- Exact change: `axiomancer-mechanics/src/World/MapEvents/content.ts`, `BW_ELITE_DRAWS` (line 389):
  - `bw-c1` (sea cave): `level: 5` to `level: 7`, three rows (cave-choir, tithe-collector, saltwick-swarm).
  - `bw-l4` (lighthouse path): `level: 7` to `level: 9`, two rows (lamplighter, wrecker).
  - `bw-w5` (keep causeway): `level: 8` to `level: 9`, two rows (wreckmaster, tide-gate). Only one level here: the table's rule is every foe under level 10.
- Expected effect: elite hits and elite VITAE rise with level, so elites cost more and take longer. Direction is certain; size is not. The split is how the size gets measured.
- Risk: fights already feel long (F11, 18 to 22 round elites). If rounds rise and VITAE cost does not, this is the wrong lever and series 3 should drop it.
- Compare between halves: VITAE lost per elite fight as a share of max; rounds per elite fight; defeats and retries at elites. Too few plays to trust per elite (about 4 to 8 each); read all elites together.
- Undo: revert the commit.

## A5. COMMIT stays on screen at level up

- Finding: F09 (S1). 23 of 24 testers could not find COMMIT; one carried four unspent points through five levels. Pictures: 01 shot 106, 21 shot 107. Confidence 95 on the finding; 70 that this change fixes it.
- Cause: the reset link and the COMMIT / "keep deliberating" pair are the last children of the modal's `ScrollView`, whose scroll indicator is off.
- Exact change: `axiomancer-mobile/components/levelup/LevelUpModal.tsx`. Move the block `{/* Action pair */} <View style={styles.actions}> ... </View>` (lines 209 to 246) from inside the `ScrollView` to directly after `</ScrollView>` (line 250), as a fixed footer, and give `styles.actions` `paddingHorizontal: 18` and `paddingBottom: 16` (before: neither; it inherited the scroll content's padding). Test ids unchanged.
- Expected effect: COMMIT is visible from the moment the sheet opens, ghosted until the point is placed.
- Compare between halves: testers who report hunting for COMMIT; level-ups left uncommitted for a fight or more. Both halves are told how to play, so if the briefing mentions scrolling, this difference will be small; say so in the brief or leave scrolling out of it.
- Undo: revert the commit.

---

## Left out on purpose

- Normal-fight danger (F03, F34): about 330 fights, 2 defeats (both the Barnacle lock), and leech, thorns, mercy and Blood for Blood each win alone. No change proposed: one tester played the Saint in series 1, so there is no fight to size a change against, and A4 already moves one tuning lever. One tuning lever per series keeps the comparison readable.
- Hazards (F05, P17): the hazard screen is out of bounds. Back Lanes (1 of 20 cleared) could be swapped for an easier puzzle in `BREAKWATER_HAZARD_PUZZLES`, but a test ties that table to the curve, and testers told how to play may clear it anyway. Watch it in the unchanged half first.
- Fight screen pitches (P05, P07, P08, P09, P11, P12): out of bounds.
- Placeholder design note on trial cards, the false crash banner (P01), Back and reload (P04), the smith exit (P16): real, small, and not what series 2 is measuring. For the owner.
- Elementalist cards never offered (F31): a design question for the owner, not an adjustment.

## What series 2 should tell us

1. Does knowing how to play change the picture? Compare S1 with the unchanged half: clarity findings should drop, tuning findings should not.
2. Do A1 and A2 end the Barnacle lock without making the crabs trivial?
3. Does A3 get testers to the keep? If fewer than 6 testers meet the Saint, series 3 puts reaching him first.
4. Does A4 bring elite cost toward a third without stretching fights?
