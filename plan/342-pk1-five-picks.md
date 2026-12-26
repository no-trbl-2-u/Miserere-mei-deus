# 342 — Five picked designs: the lamps, the altarpiece, the triptych, the standing card, the dice shelf

> A lost player taps an eye and lamps light the road to the errand. The Character screen is an altarpiece, and its three small arches grow into the level-up triptych, with COMMIT always in view. In a fight a tap stands a card up, a second tap plays it, and a die that missed drops into a hole.

## Why

### Sources

T picked each design from drawings, in a channel thread, between 2026-12-25 and 2026-12-26. T's words, whole:

- **The way to the errand** (2026-12-25): "For the first pitch, do lanterns on the road, but only show it if they click a button (like the eye in the other pitch). And if the player doesn't click a node in a little bit, give that eye button a glowing, animated aura to tell the player to click it".
- **The level-up screen** (2026-12-25): "Commit = the tryptic".
- **The Character screen** (2026-12-25): "I pitch we do a redesign of the Character screen (the screen before the stats). It's gross." Then the pick: "It'll have to be the Altar piece for now. I like the "Where it lives in him" but there will be other portraits and that'll complicate things".
- **Picking up a card** (2026-12-25):
  - "Let's do 3, furthermore, if the player taps the standing card (not if they hold the tap), then stage the card. So tap? Stand / Tap again? Stage / Hold tap without moving? Card details / Hold tap and move? Drag".
  - On a card whose die line costs a discard with nothing left to discard, asked whether it keeps playing free and says why: "Yeah, we'll do it as you say. I don't think we'll need the extra "stage/play" label. The player doesn't have much of a choice anyway."
  - "I like number 2, but 2 notes: 1) When standing, don't bring it up so high, just stand it a little and part the fan so the player can see the cards text. 2) Make sure the card stages where it did before".
- **A die that missed** (2026-12-26): "A miss drops in its hole". Then: "The miss dice can drop in to the thing, that's fine, but don't highlight the cards/dice. Also don't add the text that says free plays still work."
- **What these replace:** "Flight screen stays the same" (T, 2026-12-24, on the fight), for the hand and the dice tray only.
- **The playtests of 2026-12-25** (findings branch, PR #2336), by AI testers: 22 of 24 named not knowing where to go next in the first series, and 23 of 24 still did in the third, told how to play. 23 of 24 could not find COMMIT in the first series; 10 of 12 still hunted for it when told how to play, and 0 of 12 once it was fixed on screen.

### The pictures

Mocks at 390 by 844, drawn with the game's fonts, paintings and icons. Nothing here has run on a phone. The "Tap" bubbles are notes on the drawing, not part of the game.

- [`map.webp`](../docs/reports/five-picks/map.webp): the eye at rest, glowing, and touched.
- [`character.webp`](../docs/reports/five-picks/character.webp): the Character screen, then the triptych with a point to spend and with it spent.
- [`altarpiece-poses.webp`](../docs/reports/five-picks/altarpiece-poses.webp): a leaping, a sitting, a narrow and a crouched figure in the arch.
- [`fight.webp`](../docs/reports/five-picks/fight.webp): a card standing, staged, with nothing left to discard, and the dice shelf.
- [`standing-card-fits.webp`](../docs/reports/five-picks/standing-card-fits.webp): the first, middle and last of five cards standing, and one of seven.

### What exists (read in code, 2026-12-26, at 6a6a8b4)

- **The quest card** (`QuestTracker.tsx`) sits at the map's foot, opens the memoir on a tap, and cuts the errand to one line. Its presenter (`quest-tracker.engine.ts`) reads the log only and knows no place on the map.
- **The errand's place** is in the questline data: a `reach` target, the turn-in node (`turnInNodeOf`), or the node that holds the boss. No function names it.
- **`roadRouteTo`** in `world.reducer.ts` crosses visited places only, and no passage. The first errand's camp (`bw-c2`) is reached only through the sea cave (`bw-h6` to `bw-c0`), a passage. `mapPassages` in `road-reachability.ts` lists them.
- **The map canvas** draws each road as its own strip, because one sheet-sized drawing breaks Android's 24 MB raster budget (`MapCanvas.raster.test.tsx`). 339.10 (open as PR #2389) bends some roads and adds `roadPathOf` and `pointAlong`.
- **The level-up sheet** (`LevelUpModal.tsx`) is mounted inside `ScreenBg`'s scroll view, so it is only as tall as the page behind it. That is why COMMIT falls off while the screen has room.
- **The Character screen** (`app/(tabs)/character/index.tsx`): a framed bust, name, XP chain, level box, three brass stat tiles, one of two level strips, a POOLS card with one pool, and the effects list. Its card section never draws, because `vm.cards` is always empty. Testers on the web build saw no icons in the stat tiles; the cause is not known.
- **The 15 portraits** are 512 px cutouts whose black ink is see-through, so a painting behind one shows through its shadows.
- **The hand**: `cardGestureFor` in `CombatBoard.tsx` races a drag against a tap, and the tap opens the card's details. `resolveCardDrop` decides refuse, stage or play for a dropped card. The hand dock clips at 16 points above the cards.
- **Nothing left to discard**: the engine refuses the die line with `DISCARD_SHORTFALL_REASON`, and `resolveCardDrop` already plays such a card free when it is dropped, even with a matching die lit. Nothing on screen says why. D126 left the case as an open call; T's answer above settles it.
- **The tray**: `DiceRow` draws a miss as a greyed cube in its place. When no die fits any card, a line above the dice and a hint under a staged card both say FREE plays still work (`DEAD_TRAY_COPY`).

## Design

No card, foe, price, reward or save field changes. Every chunk leaves a whole, playable game.

### Where the errand is, and the way there (342.1)

Two pure functions over the game state, no screen change.

- **The place an errand wants:** its step is ready, its turn-in node; else the node of its first unmet objective. A `reach` objective names it. A `kill` objective is the node whose pool holds that foe (the boss, for `foeClass: 'boss'`), and a `carry` one is the turn-in node. No node, no answer.
- **The way there:** the fewest roads from where the player stands, through places not yet visited, held roads and passages. Only a shut road stops it. If the goal is behind one, the way ends at the last place before it.
- On the Breakwater the four errands lead from the windmill to the camp (11 steps, one of them the sea cave passage), to the lighthouse, to the keep gate, and to the sea keep then the river bridge.

### The eye and the lamps (342.2)

- **The eye** is a round button on the top right corner of the quest card, 47 across, oxblood with a gold ring. It is there whenever the quest card is, unless the first errand has no place on this map. The rest of the card still opens the memoir.
- **Touch it** and lamps light one by one along the road, from the player to the goal, over about three seconds. The goal glows. A passage is a dashed arc of smaller lamps. The eye turns gold.
- **The camera pulls back** just enough to fit the whole way, once, as the lamps start. A drag or a pinch takes over at once.
- **The lamps stay** until the player arrives at a next place or touches the eye again. Tapping a place shows the travel panel as now, and the lamps stay lit behind it.
- **The errand prints on two lines** instead of one, so it is no longer cut.
- With several errands the lamps lead to the first one on the card.
- Lamps sit on the drawn road, bends included. They are small sprites placed one by one, never one sheet-sized drawing.
- With reduced motion the lamps are lit at once and the camera jumps.
- RECENTRE keeps its place and must not sit under the eye.

### The eye glows when the player waits (342.3)

- After 12 seconds on the map without tapping a place, the eye gets a glowing, turning aura. [T to confirm #1]
- Tapping a place starts the wait again. Dragging the map does not. Touching the eye, opening another screen or leaving the app ends the aura and starts the wait again.
- With the lamps lit there is no aura. With reduced motion the aura is a steady gold ring.

### Level up is a triptych (342.4)

- **The sheet fills the screen.** It is mounted beside the page, not inside its scroll view, and it does not scroll at 390 by 844 or 360 by 740.
- **Three arched panels** for HEART, BODY and MIND replace the three rows: the stat's glyph, its name, its number, a wide plus and a narrower minus. A panel with a point in it gets a gold edge and says "from 3" under the number.
- **POINTS REMAINING** stays above the panels, and MAX VITAE and reset stay under them.
- **COMMIT** and "keep deliberating" sit at the foot from the start, COMMIT dark until every point is spent. They never move.
- On a short screen the quote goes first, then the summary line, then the panels shorten. The plus and minus stay at least 44 by 38.
- The words, the discard question, the allocation and the test ids stay.

### The Character screen is an altarpiece (342.5)

- **One gold arch** holds the pilgrim, standing in front of a painting of the place, with the name and "PILGRIM · 89 / 147 XP TO LVL 3" at its foot. The level is a medallion at the point of the arch.
- **XP is a string of 36 beads** round the arch, lit from the bottom left over the top.
- **Under it:** the VITAE bar with its numbers, then three small arches with the stats. Tapping one explains it, as a tile does now.
- **Ascend** is one gold bar, there only when a point waits or a level is ready. It takes over both of today's strips and their two actions.
- **Touch Ascend** and the three small arches grow into the triptych's three panels, in about half a second. With reduced motion the sheet just opens.
- **An affliction or a blessing** is a small chip with its icon, name, turns and stacks. A tap reads it.
- **Gone:** the POOLS heading, "risen to level N", the dividers and brass plates on this screen, and the card section that never draws.
- **Any portrait fits.** A figure is scaled to a box of 272 by 352 and rests by one word: standing (feet at the foot of the arch), sitting (just above the name) or flying (in the middle). All 15 were tried.
- **A new portrait needs** one whole figure cut out, 1024 px or more, that one word, and no see-through shadows. Today's 15 get a dark backing baked behind each, as the foes have, so the painting does not show through them. No portrait art is redrawn.
- **The painting** is one per map: the lighthouse for the Breakwater, and each later map's arrival picture. A map without one gets a plain dark ground.
- The portrait still changes on a tap where it does today, and is still locked for a roster character.
- The stat icons draw on the web build too, with a browser check, since testers saw them missing.

### The finishing buttons stay in view elsewhere too (342.6)

Agents' default, not T's pick. [T to confirm #2]

- **After a won fight**, TAKE CARD, TAKE NOTHING and the elite upgrade sit at the foot of the screen while the page scrolls above them, on the victory screen and on the card pick that 339.4 reopens.
- **In the shop**, REMOVE A CARD opens its list in place of the wares, with the button that keeps every card fixed at the foot. Today the list opens under the wares, off the screen.
- The smith is left out: its buttons and words belong to a pitch T has not picked (P16). The satchel is left out: plan 336 settled it.

### Tap stands a card, tap again plays it (342.7)

| Touch | What happens |
|---|---|
| Tap a card in the hand | It stands: up 10 points, 6% larger, straight, over its neighbours |
| Tap the standing card | It is staged, in the place cards are staged now |
| Hold a card still | Its details open |
| Hold and move, or just drag | It is dragged, as now |
| Tap another card | That one stands and the first lies down |
| Tap elsewhere on the board | It lies down |

- **The fan parts** so the whole standing card can be read: first, middle or last, with up to seven cards. A covered neighbour never shows less than 20 points. No die is covered.
- **The second tap counts once the card has finished standing** (about a fifth of a second), so a double tap cannot play a card by accident.
- **When no die could power it**, the second tap plays it free at once, by the same rule as a drop today (D126). When neither line can be played, it is refused as a drop is today.
- **A drag starts on movement**, standing or not. Details open only if the finger stayed still for 450 ms, the hold the dice already use.
- **No gold and no label** on a standing card: T, "don't highlight the cards/dice". [T to confirm #3]
- Tapping a staged card still takes it back, and a drag to the board or to SCRAP works as before.
- For a screen reader each card has three actions: stand, stage and read. Staging needs no gesture.
- The first how-to line says "drag a card up to play it". Draft: "tap a card, then tap it again to play it". [T to confirm #7]

### Nothing left to discard (342.8)

- A card whose die line costs a discard, with too few other cards in hand, plays free at once on the second tap or a drop, even when a matching die is lit. The rule does not change; T confirmed it.
- **It says why.** While such a card stands or is being dragged, a small red tag reads "Nothing left to discard", and the DISCARD on its die line is struck through. The tag shows in that case only.
- When some cards are left but too few (DISCARD 2 with one left), the tag reads "Only 1 left to discard". Draft words, T's. [T to confirm #7]

### A miss drops in its hole (342.9)

- **The dice land on a wooden shelf.** A die that missed falls through, and only its top shows, down in a hole tinted its colour.
- **A spent die** stays up on the shelf and dims, as now. The front faces do not change.
- **The next throw** closes the holes and the dice drop again.
- **All missed** is four holes and no words.
- **Today's words go:** the line above the dice, and the hint under a staged card, that say FREE plays still work. END still says what happens to the dice. [T to confirm #4]
- **A banked die** sits on a small second shelf above the first, with its BANKED mark. [T to confirm #5]
- Only a MISS drops. A cracked, deadened or X die looks as it does now.
- Holding a hole still reads what a MISS is, and its touch area stays the whole die's. A screen reader hears what it hears now.
- With reduced motion the dice are drawn where they end.
- **The shelf is drawn in code** as a stand-in, in one component, so a picture from T replaces it with no other change. [T to confirm #6]

### T's phone (342.10, attended)

T opens the map, touches the eye, levels up once, and plays one fight on a preview build, then says what feels wrong. What does comes back through `/plot` or `/bug`.

### Decisions made upfront (do not ask)

- **The look is the picture's.** Sizes are for 390 by 844. Narrower phones scale, and shorter ones shrink the arch before anything is cut.
- The errand card's art, the dock and the map legend do not change. The dock's map tab is also an eye; the new one is told apart by its place, its ring and its colour.
- Every text goes through its type role. Counts use the count face (footgun `smallcaps-zero-reads-o`).
- A press right after a drag is the drag's release, not a tap (footgun `web-press-after-drag`).

### Seams for pitches T has not picked

These are open, and nothing here answers them. A build that reaches one leaves today's behaviour.

- **P12** (why a card cannot be played) and **P05** (the dove): a standing card with neither line playable shows only today's CAN'T PLAY.
- **P07, P11 and P18** (the rest of the fight): nothing above the dice changes.
- **P10** (numbers on cards): the card face is not touched except for 342.8's struck word.
- **P16** (the smith), **P13 and P14**: not touched.

### Out of scope

- "Where it lives in him". T likes it; it waits until there is one way to do it for every portrait.
- A line on a quest place reached too early, and a line saying which colour a broken chain wanted. Both were agents' extras on the drawings, and T did not pick them.
- New portraits, new paintings and tuning.

## Contracts

- `axiomancer-mechanics/src/World/quest-way.ts`: `questGoalNode(state, quest)` returns a `NodeId` or `null`; `wayTo(map, target)` returns `{ steps: { from, to, passage }[], reaches: boolean }`. 342.2 reads both.
- `WayLamps` in `axiomancer-mobile/components/exploration/`: props are the drawn road paths of the way, how much is lit (0 to 1) and reduced motion. It reads `roadPathOf` and `pointAlong` from 339.10.
- `StatArch` in `axiomancer-mobile/components/levelup/`: one arched panel, at the triptych's size and the altarpiece's. 342.5 reuses it, and the growing move runs between the two.
- `standingFanLayout(screenW, n, standing)` beside `handFanLayout` in `CombatBoard.tsx`: each card's offset, with the standing one whole.
- `resolveCardTap(standingUid, uid, settled)` returns `'stand' | 'stage' | 'ignore'`, and a stage goes through the same path as a drop, so `resolveCardDrop` stays the only rule.

## Acceptance

- **A1** For each step of the Breakwater questline, the place the errand wants is the one the design names, before and after its objective is met. A quest with no place returns none.
- **A2** From every place on the Breakwater, at every step, the way ends at the goal or at the last place before a shut road, uses the fewest steps, and crosses the sea cave where the camp needs it.
- **A3** Touching the eye lights lamps on every road of the way and no other, bends followed, and marks the goal. A second touch, or arriving at another place, puts them out. The card's own tap still opens the memoir.
- **A4** The lamp layer stays inside the raster budget test at full zoom on every map, and the camera fits the whole way inside the free part of the screen.
- **A5** At 390 by 844 and 360 by 740 the errand shows on two lines, and the eye, RECENTRE and the travel panel do not overlap.
- **A6** The aura shows after 12 seconds without a tap on a place, not before. A tap on a place restarts the wait and a drag does not. It is steady with reduced motion.
- **A7** In a browser at 390 by 844 and 360 by 740, COMMIT and all six plus and minus buttons are whole on screen the moment the sheet opens, before and after a point is spent, and nothing scrolls.
- **A8** COMMIT is disabled until every point is spent and then allocates exactly what is shown. The discard question works as before.
- **A9** The sheet covers the whole page however short the page behind it is.
- **A10** The altarpiece shows name, level, XP, VITAE and three stats whole at both sizes without scrolling, with no effect, and scrolls when there are more effects than fit.
- **A11** A test draws all 15 portraits in the arch: none is cut by it, each names its pose, and a new portrait with no pose fails.
- **A12** The beads lit match the XP share, and a screen reader hears name, level, XP, VITAE and stats.
- **A13** Ascend shows for a waiting point and for a ready level, does what today's two strips do, and is absent otherwise. The stat icons are in the browser picture.
- **A14** On the victory screen, on the reopened card pick and in the shop's removal list, the buttons are in view at 360 by 740 with the longest page the fixtures make.
- **A15** The six rows of the touch table hold, driven through the real gestures. A second tap before the card has stood does nothing.
- **A16** For 1 to 7 cards, the standing card is whole, no covered card shows less than 20 points, and it covers no die.
- **A17** A tapped card and a dropped card get the same result in every row of `resolveCardDrop`'s test table, and a staged card sits where it did.
- **A18** A screen reader can stand, stage and read a card with no gesture. The combat walk plays a card by two taps in a browser.
- **A19** The tag and the struck DISCARD show when, and only when, the die line is refused for its discard. The card then plays free with a matching die lit.
- **A20** A missed die draws a hole and no cube, a spent one a dimmed cube, for every colour. In grey tones a miss and a spent die still differ in shape.
- **A21** Nothing on the fight screen says FREE plays still work, with a dead tray, all missed, or a card staged. END's own line stays.
- **A22** With a banked die, a GHOST die and an X die in the tray, every die is whole and can be dragged or read as today.
- **A23** The roll ritual, its skip and reduced motion end on the same picture.
- **A24** (attended) T says the map, the level-up and one fight feel right on a phone.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] How long before the eye glows. Default: 12 seconds.
2. [T to confirm #2] Whether the finishing buttons also stay in view on the card pick and the shop's removal list. Default: yes. Or: only the level-up screen.
3. [T to confirm #3] Whether "don't highlight the cards/dice" also means no gold on a standing card. Default: yes, it only stands. Or: a gold edge while it stands.
4. [T to confirm #4] Whether "don't add the text" also means today's line above the dice, and the same words under a staged card, go. Default: both go. Or: today's line stays.
5. [T to confirm #5] Where a banked die sits. Default: a small second shelf above the first. Or: at the end of the same shelf.
6. [T to confirm #6] The shelf's picture. Default: drawn in code until T makes one.
7. [T to confirm #7] The new words: "tap a card, then tap it again to play it", "Nothing left to discard", "Only 1 left to discard". Default: ship them as drafts T can edit on each build's own PR.
8. [T to confirm #8] The order. Default: 342.4 next, ahead of the table, because it is small and 23 of 24 testers met it. The rest joins the end of the table. Or: all of it in table order.

## Chunks

Measure: 24 open · 0 closed · next A25

- [ ] **342.1** Which place the errand wants, and the way there · S · closes A1, A2 · needs — · alias: PK1a
  - Owns: the new `quest-way.ts`, its tests and its exports. No screen changes.
- [ ] **342.2** The eye lights lamps to the errand · M · closes A3, A4, A5 · needs 342.1, 338.2, 339.10 · alias: PK1b
  - Owns: the eye and the two-line errand in `QuestTracker.tsx`, the new `WayLamps.tsx`, its mount and the pull-back in `MapCanvas.tsx`, the wiring in `app/(tabs)/exploration/index.tsx`, `docs/playtest-guides/map.md`, the tracker lines of `docs/game-model.md`.
- [ ] **342.3** The eye glows when the player waits · S · closes A6 · needs 342.2 · alias: PK1c
  - Owns: the wait and the aura, beside the eye. Wait time as one named constant.
- [ ] **342.4** Level up is a triptych with COMMIT always in view · M · closes A7, A8, A9 · needs — · alias: PK1d
  - Owns: `LevelUpModal.tsx`, the new `StatArch.tsx` in place of `StanceRow.tsx`, and the sheet's mount in `app/(tabs)/character/index.tsx`. Adds a smoke route with a point to spend.
- [ ] **342.5** The Character screen is an altarpiece · M · closes A10, A11, A12, A13 · needs 342.4 · alias: PK1e
  - Owns: `app/(tabs)/character/index.tsx`, a new `components/character/` with the arch, beads and Ascend bar, the pose word in `assets/images/portraits/index.ts`, the baked backings, the growing move. Removes `AscendStrip.tsx`, `LevelReadyStrip.tsx` and what only this screen used.
- [ ] **342.6** The finishing buttons stay in view on the card pick and the removal list · S · closes A14 · needs 339.4 · alias: PK1f
  - Owns: the foot of `CombatRewardsOverlay.tsx` on the dark ground, the removal list in `app/village/shop.tsx`. Not the vellum offer, the smith or the satchel.
- [ ] **342.7** Tap stands a card, tap again plays it · M · closes A15, A16, A17, A18 · needs 339.6, 339.11 · alias: PK1g
  - Owns: `cardGestureFor`, `FanCard`, the dock's clipping, `standingFanLayout` and `resolveCardTap` in `CombatBoard.tsx`, the first hint in `play-hint.copy.ts`, `scripts/combat-round-e2e.mjs`, `docs/playtest-guides/combat.md`. New words, so T merges the PR by hand.
- [ ] **342.8** Nothing left to discard says so · S · closes A19 · needs 342.7 · alias: PK1h
  - Owns: the tag on the standing card and the drag ghost, the struck DISCARD, its words in `PROGRAM_COPY`, and the comment on `resolveCardDrop` that still calls the case open. New words, so T merges the PR by hand.
- [ ] **342.9** A miss drops in its hole · M · closes A20, A21, A22, A23 · needs 342.7 · alias: PK1i
  - Owns: `DiceRow`, the new shelf component, the hole in `CombatDie.tsx`, the drop in `RollingDie.tsx`, and two lines of `DEAD_TRAY_COPY`. The hazard dice do not change.
- [ ] **342.10** T tries the five on a phone (attended) · S · closes A24 · needs 342.3, 342.5, 342.6, 342.8, 342.9 · alias: PK1j
  - T opens the map, levels up once and plays one fight on a preview build.
