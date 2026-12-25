STATUS: READY

# Adjustments for series 3

Written by the findings watcher from series 1 and 2 (S1, S2) evidence, last read at evidence `87a6d8f`. This watcher changes no game code; the playtest session applies these on a series-only branch from the unchanged game (`aeb0cd5`), one commit each, never on main. Each stands alone: revert its one commit to undo it. Nothing here touches the fight screen's or hazard screen's design, secrets, the backend or the save format.

Tests: several of these trip tests that pin an old value or string. Update the pinned value in the same commit; do not skip or delete a test.

## The design: split again, by a different line

The lead's default was all 24 testers on the adjustments that beat the unchanged half. This file asks for one change to that, with its reason.

- **All 24 testers** get the kept fixes, K1 to K6 below. They beat the unchanged half or fix what both halves still tripped on.
- **Odd-numbered testers (12)** also get D1 and D2, the two danger changes. Even-numbered testers do not.

Reason: series 2 settled the fixes and left one question open, danger. With the Barnacle cap the Saint was won 11 of 11 on the first try; elites cost nothing in either half; "fights that bite" is in 9 of 12 changed-half verdicts. A single arm cannot say whether a danger change helps or only makes fights longer. A split can. Odd numbers carry it this time because even numbers carried the changes in series 2, so no persona gets the changed game twice.

Do not tell testers which half they are in. Give all 24 the same how-to-play sheet from the start and do not edit it during the series. Take the road to the camp and the map rules out of the sheet if K3 and K5 are to be measured at all; if the lead keeps them in, say so in the evidence README and K3 and K5 are read as unmeasured.

Yardsticks (provisional, relayed short answers of the owner, not confirmed): a play-built deck wins 50 to 85%; an elite costs about a third of VITAE; the Saint is won about 70% of the time counting one retry.

## What series 2 said about each series-2 adjustment

| # | Adjustment | Unchanged half | Changed half | Verdict | Series 3 |
|---|---|---|---|---|---|
| A1 | Barnacles capped at 3 | Saint first try 6 of 10; 3 defeats, each with 5 or more Barnacles; largest pile 7 | Saint first try 11 of 11; never above 3 | better | kept as K1 |
| A2 | Real Barnacle text in the fight | "minor for now" | rule shown; 4 testers still tried to play the card | better, not enough | kept as K2 |
| A3 | Quest lines name cave, camp, Lighthouse | finished 9 of 12; 1 never found the camp | finished 11 of 12; 2 still lost 40 minutes at the cave | better, modest | kept and extended as K3 |
| A4 | Elites two levels higher | 42 fights, median VITAE lost 0% | 42 fights, median 2.5%; two fights bit, both the Wrecker | no clear change | dropped |
| A5 | COMMIT fixed on screen | 10 of 12 hunted for it | 0 of 12 | better; clips the last stat row | kept and corrected as K4 |

A4 is dropped because two levels moved one elite a little and the rest not at all, and it failed two pinned tests on the series branch. Elites are safe because of what the player's cards do (see D1, D2), not because of the elites' level.

---

## K1. Barnacles in hand are capped at 3 (same as A1)

- Finding: F37 (S1, S2). Every defeat in both series happened with a hand of five or more Barnacles: S1 04 and 22 (Saint), 13 (Coralback); S2 unchanged half 05, 13, 17 (Saint). With the cap: no defeat, no hand above 3. Confidence 90.
- Exact change: as A1 in `adjustments/series-2.md`. `axiomancer-mechanics/src/Cards/library/enemy-curses.cards.ts`: new `export const BARNACLE_HAND_CAP = 3;`. `axiomancer-mechanics/src/Combat/combat.enemy-riders.ts` `addBarnacles` and `axiomancer-mechanics/src/Combat/combat.enemy-words.resolve.ts` `eff.barnacle` block: add `Math.max(0, Math.min(n, BARNACLE_HAND_CAP - held))`. Before: no cap. After: 3. The series-2 commit `6c91ac93` can be cherry-picked.
- Expected effect: as series 2.
- Measure: largest Barnacle pile per Saint fight; Saint first-try wins, by half.
- Undo: revert the commit.

## K2. The fight shows a Barnacle's real text (same as A2)

- Finding: F23, F37. Works as text. Four changed-half testers still dragged the card or put dice on it, because the rule sits in the row for a die and the card still offers APPLY. That is fight-screen design and is left alone.
- Exact change: as A2. Series-2 commit `b6840ef1` can be cherry-picked.
- Undo: revert the commit.

## K3. Quest lines say where to go, the ship named (A3 extended)

- Finding: F16 (S1, S2). Finding the way is the top complaint of 11 of 12 testers in each half of series 2. Changed-half testers who found the cave quote the new line; 10 and 18 quote it and still lost about 40 minutes, because the road to the sea cave runs through The Moored Ship, which the line does not name. Confidence 85 that naming the ship helps.
- Exact change: `axiomancer-mechanics/src/World/breakwater-chapter.questline.ts`, objective `description` strings:
  1. Step 1 (line 118). Before: `Find the men of the boat that did not come in. Ann Greave's brother is one of them.` After: `Find the men of the boat that did not come in. Ann Greave's brother is one of them. Past the wreck and the moored ship, through the sea cave, the fishermen keep a camp.`
  2. Step 2 (line 127). Before: `The boy is under stones above the wrack. Climb to the dark tower and ask its warden who lit the light.` After: `The boy is under stones above the wrack. Climb to the dark tower, the Lighthouse past the lighthouse path, and ask its warden who lit the light.` (as A3)
- Not changed: quest names, rewards, nodes, the map.
- Measure: minutes from the Wreck to the camp turn-in; testers who end stuck on step 1.
- Undo: revert the commit.
- Note: test wording, not canon. The owner's own line replaces it if the effect holds.

## K4. COMMIT stays on screen at level up, and the list shows it scrolls (A5 corrected)

- Finding: F09 (S1, S2). 10 of 12 unchanged-half testers hunted for COMMIT; none of 12 with the footer. Side effect seen in pictures (S2 06 shot 034, 02 shot 033, 22 shot 132): the footer cuts the lower edge of the last stat row and hides MAX VITAE and RESET, with nothing to show the list scrolls. No tester reported it. Confidence 90.
- Exact change: `axiomancer-mobile/components/levelup/LevelUpModal.tsx`.
  1. As A5: move the `{/* Action pair */}` block out of the `ScrollView` to a fixed footer with `paddingHorizontal: 18`, `paddingBottom: 16`. Series-2 commit `6a96eb5a` can be cherry-picked.
  2. New, same commit: on that `ScrollView`, `showsVerticalScrollIndicator={false}` becomes `showsVerticalScrollIndicator` (true), and add `persistentScrollbar` (Android) so the bar shows without a touch.
- Measure: testers hunting for COMMIT; testers who miss MAX VITAE or RESET.
- Undo: revert the commit.

## K5. A far node says it is far, not sealed (new)

- Finding: F10, F16 (S1, S2). A tap on any node that is not next to the player answers "This path is sealed. I will not say for how long." Testers read it as a story lock and stop looking: S2 15 ended stuck on step 1 on it; 23 and 24 ended stuck holding the key; 10, 19, 22 and others lost 15 to 40 minutes. A tap on a walked node that is not adjacent answers "walked already", which 07 filed as a softlock after the boss. The lead checked the code: no road is shut; the nodes are only out of reach. Confidence 85 that the words are the cause.
- Exact change, two strings:
  1. `axiomancer-mobile/state/presenters/narration.copy.ts`, `SEALED_NODE_TIP` (line 39). Before: `This path is sealed. I will not say for how long.` After: `No road reaches this from where you stand. Walk nearer, a road at a time.`
  2. `axiomancer-mobile/app/(tabs)/exploration/index.tsx`, line 193. Before: `setNodeTip('walked already');` After: `setNodeTip('Walked already. Not next to you: walk back a road at a time.');`
- Not changed: which nodes are reachable, the legend's "sealed" count, the confirm panel for a road a quest really holds.
- Expected effect: fewer runs ended "stuck"; fewer minutes lost at the cave, the keep road and the walk back to the bridge.
- Measure: runs ended stuck; testers quoting either line as a lock.
- Undo: revert the commit.
- Note: the first string is in the Narrator's voice in the game. The new one is plain test wording, for the series branch only.

## K6. "Ready to turn in" names the place (new)

- Finding: F39, F45 (S2). With a step ready, the tracker says only "Ready to turn in". Seven testers went to the wrong place or did not know where to go (02, 04, 08, 10, 14, 17, 24); 24 ended stuck for 1.5 hours holding The Paid Key; after the Saint the walk back took 2 to 13 minutes and one tester filed a softlock. Confidence 90.
- Exact change: `axiomancer-mobile/state/presenters/quest-tracker.engine.ts`, `rowOf` (line 90), the ready branch. Before: `objective: TRACKER_READY_LINE`. After: find the questline step whose quest has this quest's name (`listQuestlines()`), take its turn-in node with `turnInNodeOf(questline, step)` (already exported from `@mechanics`), and read that node's `label` from the map's layout (`state/exploration-maps/breakwater.layout.ts`: `bw-k1` is "The Keep Gate", `bw-b1` is "The River Bridge"). With a label: `Ready to turn in at <label>`. With none: `TRACKER_READY_LINE` as before. Text only; no new marker on the map.
- Expected effect: The Paid Key reads "Ready to turn in at The Keep Gate"; The Saint Beneath reads "Ready to turn in at The River Bridge".
- Measure: minutes from holding the key to the gate; minutes from the Saint's death to the chapter end; testers who go to the wrong node.
- Undo: revert the commit.

---

## Danger changes: odd-numbered testers only

## D1. THORNS fades by a quarter each round, not by 1

- Finding: F34, F14, F03 (S1, S2). Rose Wrap stays in play and adds THORNS every turn; THORNS drops by 1 a round. It reached 70 (S1 22), 134 (S2 19), 149 (S2 01, one hit of 462), 180 (S2 02). At the Saint it did most of the damage in 5 of 21 fights and won fights the player could not act in. Capping thorns is asked for in verdicts of both halves. Confidence 85 on the finding; 45 that a quarter is the right size.
- Exact change: `axiomancer-mechanics/src/Combat/combat.spikes.ts`, `driftSpikes` (line 114). Before: `Math.max(0, sp.thorns - 1)`. After: `Math.max(0, sp.thorns - Math.max(1, Math.ceil(sp.thorns / 4)))`.
- Expected effect: THORNS settles near four times what is added a round (about 12 to 30) and no longer grows without limit. Small thorns (4 or less) fade as before.
- Risk: thorns decks may now stall the Saint, as healing decks already do (F46). Watch rounds.
- Measure, odd against even: largest THORNS per fight; share of Saint damage from thorns; rounds; VITAE lost at elites and the Saint.
- Undo: revert the commit.

## D2. LEECH lasts 2 foe turns per application, not 3

- Finding: F34, F14 (S1, S2). LEECH heals the player for what the foe loses each turn, its strength never fades while it lasts, and each new application adds three turns. Testers ended elite fights above where they began (S2 unchanged half: median VITAE lost at an elite 0%). "LEECH potency is the run's balance problem" (S2 19); "No decision after LEECH passed 30" (S2 04). Capping or fading leech is in six S2 verdicts. Confidence 80 on the finding; 40 that one turn is enough.
- Exact change: `axiomancer-mechanics/src/Combat/combat.card-program.ts`, `LEECH_TURNS_PER_APPLICATION` (line 83). Before: `3`. After: `2`.
- Expected effect: leech has to be played again a turn sooner or it resets, so it heals less between plays.
- Measure, odd against even: VITAE lost per elite as a share of max (yardstick: about a third); elite fights ended above the start; Saint first-try wins (yardstick: about 70% counting one retry).
- Undo: revert the commit.

---

## Left out on purpose

- The road drawn through the windmill node, which makes the keep road look joined there (S2: 01, 04, 05, 06, 12, 21, 22). Real and worth fixing (F47), but it is map layout work, not a one-line change. In the walk-through.
- A marker on the map for the quest target (pitch P03). The largest fix for finding the way; too large for a series.
- Stacked VULNERABLE (361%, 508% at the Saint). A third danger lever would blur D1 and D2.
- The 1,280 XP lump at the Saint and the missing chapter-end screen (F44, F45). The owner's design.
- Hazards: about 9 of 111 tries cleared in series 2 by testers who had the rules. Hazard screen is out of bounds.
- The Barnacle's APPLY button and its ": utility" face: fight screen.
- A healing deck that can neither win nor lose the Saint (F46): needs a design answer, not a number.

## What series 3 should tell us

1. With K3, K5 and K6 and no help from the sheet: how many testers end stuck, and minutes lost finding the cave, the keep and the bridge.
2. With D1 and D2: whether elites start to cost VITAE and the Saint moves from 11 of 11 toward the yardstick, or whether fights only get longer.
3. Whether the scores move. Fun 6, clarity 4, difficulty 3 did not move between series 1, the unchanged half and the changed half.
