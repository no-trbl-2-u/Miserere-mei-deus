# 341 — The hazard screen: steps, lamps, and every card in the hand

> A hazard opens on a dark road. Red cards lay footsteps on it, blue cards light the lamps beside it, and on CONFIRM he walks as far as you built. Every card lies open below in two columns, with the dice on a post between them.

## Why

### Sources

- **T, 2026-12-25** (attended; four rounds of designs, then a pick):
  - "For starters, the cards are too small, I don't want to see text wrapped titles (or at least no hyphenated, broken words). And the screen is really busy. Let's first do a redesign."
  - "This will effect the teaching pitch, so just do a teaching pitch with each redesign variation".
  - "1) Seeing the full card (we could maybe get rid of the names and make them smaller) 2) Seeing a less abstract progress [...] 3) Maintaining the core puzzle in an intuitive way (I like how easy it is to see everything laid out in the ledger)".
  - "Steps and lantern, for sure! I like that it's universal and thematic."
  - "I love "In the hand" (if instead of all vertical cards, they were 2 columns of horizontal cards with a clear barrier between them)".
  - "Keep in mind that there could be many dice and more cards than this. So anything fully locked, should be removed or collapsed."
  - "Yes, that's correct. The UI looks great, no need to change it, just add this functionality. Collapse locked cards and no need to save room for locked dice".
  - "Okay, yeah plot the hazard pick now (alongside the teaching hazard)." The same message folds PR #2361, the plan to make hazard cards print all they do, into this one.
- **T, 2026-12-25, on picking up a card in a fight** (another pitch, not built): "Tap? Stand / Tap again? Stage / Hold tap without moving? Card details / Hold tap and move? Drag". This screen's touches follow the same pattern.
- **The pictures T picked from:** [`hazard-screen.webp`](../docs/reports/hazard-screen/hazard-screen.webp) (today, the opening, three cards in, CONFIRM) and [`play.webp`](../docs/reports/hazard-screen/play.webp) (River meadow played to a real win, moving). Mocks at 390 by 844, drawn with the game's fonts, paintings, dice colours and numbers. Nothing here has run on a phone.
- **The playtests of 2026-12-25** (finding F05 on the findings branch, PR #2336): 21 of about 110 hazards cleared in the first series, and about 9 of 111 in the second, by testers who had been told the rules. Clifftop chapel 0 of 15, River meadow 0 of 9, Back lanes 1 of about 20. What the testers named: number pairs with no label, cut card names, CONFIRM over a card, a card that cannot be taken back once applied, a die that bounces off with no reason, and a result that says "0% OF THE GOAL" with 15 of 19 FORCE built. An AI tester is slow against a 60 second clock, so the rate is not a player's; the faults are.
- **What this replaces:** the hazard half of T's "stay as they are" of 2026-12-24, on the puzzle board only. D88 and D99: art and words are T's.

### What exists (read in code, 2026-12-25, at 30a155a)

- **Seven hazards are puzzles**, all on the Breakwater (`BREAKWATER_HAZARD_PUZZLES`). `HazardPuzzleNodeBoard.tsx` draws the stakes card, then `HazardBoard` under a clock. Every other map still runs the older three-round hazard on the same `HazardBoard`.
- **The board** spends about 290 of its 844 px on story and headings before the first number. A hand card is 90 by 136 and a staged one 70 by 112, too narrow for its name.
- **A play takes up to four gestures:** drag the card up, drag a die onto it, APPLY, then CONFIRM for the round.
- **The rules sit apart from the screen.** `hazard-puzzle.session.ts` has stage, unstage, power, apply and confirm. A staged card can come back until it is applied. Confirm applies whatever is still staged. The clock running out confirms.
- **Five of the twelve puzzle cards do something they never print.** `effectLabel` in `hazard.engine.ts` knows only DRAW, CONVERT and RE-CAST. It has no words for a gained or a turned die, never reads `poweredEffect`, and leaves out the die CONVERT adds.
- **How big a puzzle gets:** the seven start with 4 or 5 cards and 2 or 3 dice. Over every order of play they reach 7 cards and 7 dice in all, and never more than 6 cards to play or 5 dice at once. `hazard-puzzle.validate.ts` sets no limit.
- **The paintings:** `assets/images/cutscenes` holds one that suits six of the seven places. All are 640 px wide.

## Design

No card, die, goal, clock, reward or cost changes, and no save field. Every chunk leaves a whole, playable hazard.

### Hazard cards say all they do (341.1)

Folded in from PR #2361. Two of the seven hazards cannot be won without an effect no card prints. The solver, with the unprinted effects switched off, on the route each place plays:

| Place | Ways to win | Without what no card prints |
|---|---|---|
| River meadow | 3 | **0** |
| Back lanes | 3 | **0** |
| Manor road | 18 | 1 |
| Tower switchbacks | 6 | 3 |
| The wreck | 2 | 1 |
| Foothills | 1 | 1 |
| Clifftop chapel | 1 | 1 |

- **One list.** The presenter gives each half of a card a list of what it does, in the order the engine does it, built from the fields the engine reads. The short words, the close-up's sentences, the spoken label and the new screen's icons all come from that list. An effect that does nothing at its tier (a draw of 0) is not in it.
- **The words**, T's to edit:

| Card and half | What it does | Prints today | Short words |
|---|---|---|---|
| READ THE WIND, free | turns one ✕ yellow | CONVERT 1 ✕→◆ | 1 ✕→◆ |
| READ THE WIND, with a die | turns every ✕ yellow; with one or none to turn, adds a yellow die | CONVERT ✕→◆ ALL | ALL ✕→◆ +◆ |
| PAWNED BREATH, free | adds a yellow die | nothing | +1 YELLOW DIE |
| PAWNED BREATH, with a die | adds a yellow die, then draws 2 | nothing | +1 ◆ DRAW 2 |
| BREAKNECK HAUL, with a die | adds a blue die | DRAW 0 | +1 BLUE DIE |
| HEADLONG DIVE, free | turns the first unspent die | nothing | TURN 1 DIE |
| HEADLONG DIVE, with a die | adds a red die | nothing | +1 RED DIE |
| TURN THE STONES, free | turns the first unspent die | nothing | TURN 1 DIE |
| TURN THE STONES, with a die | turns the first two unspent dice | nothing | TURN 2 DICE |

- **The close-up** prints a sentence for each: "Turns every ✕ yellow. With one or none to turn, adds a yellow die."; "Adds a yellow die." (blue, red); "Turns your first unspent die to a new face." ("first two unspent dice"). On a puzzle it no longer offers to scrap the card, because a puzzle has no bin.
- **On today's card** the short words go where DRAW prints now. No time goes on their size there: 341.5 replaces that card.
- Which face a die turns to stays unseen until it turns, as now.

### Two touches play a card (341.2)

The moves behind the screen, as pure functions over the session. The session's own moves stay, so the solver, the bots and the curve do not change.

- **A card has two halves:** left is free, right takes a die.
- **The first touch shows.** That half goes gold, with the steps and lamps it would add or take. Nothing is played. Touching another half moves the gold there. Only one half is ever gold.
- **The second touch plays it.** The die for a right half is picked for the player: its own colour first, a yellow one if there is none, the leftmost of that colour. Checked on all 30 puzzles written so far: picking this way loses none of the ways to win.
- **Dragging a die** onto a card shows that card's right half with that die. A touch then plays it.
- **Taking back.** Touch a played card and it is unplayed, and its die goes back where it was. A half that draws, adds or turns a die happens at once and locks, as APPLY does today. There is no APPLY button.
- **A half with no die for it** is dim. Touching it gives today's wrong-die buzz, and its empty die place flashes.
- **A gold half is not played.** CONFIRM and the clock count only what was played.

### The road (341.3)

- A dark road runs from him, at the foot, to a light at the far end. It is drawn in code over a painting of the place.
- **Two goals** (River meadow, Back lanes, Clifftop chapel): FORCE lays footsteps up the middle, one for each point of the goal. ESCAPE lights lamps along the sides, nearest first. Marks and unlit lamps show what is still missing.
- **One goal for both** (the wreck, Foothills, Manor road, Tower switchbacks): steps start at his feet and lamps start at the far end. When they meet, the way is whole.
- **What a gold half would do** shows on the road: outlined steps and lamps to come, struck ones to go.
- **Below zero,** a crossed-out lamp or step lies at the roadside for each point owed. Past the goal the road stays full and the count keeps rising.
- **The counts** sit at the road's foot: a step and "10 of 18", a lamp and "4 of 10", with the gold change beside each and a tick when met. One goal for both shows one count.

### Seven places, one road (341.4)

- One table, node id to painting, with where the road should end in it and how wide it is drawn. No picture is made for the road itself.

| Place | Painting | Fit |
|---|---|---|
| Foothills | `high-pass` | lines up |
| Manor road | `walled-manor` | lines up |
| Clifftop chapel | `clifftop-chapel` | lines up |
| The wreck | `wreck-reef` | closer crop, fog where the road meets the sea |
| Back lanes | `harbour-town` | closer crop |
| Tower switchbacks | `old-watchtower` | closer crop, darker |
| River meadow | `river-bridge` | the toll bridge stands in until T paints a meadow |

- A puzzle at no node, on the dev board, gets a plain dark ground.

### Two columns and a post (341.5)

- **From the top:** the place and the clock on one line; the road; the cards; CONFIRM across the foot, which fills yellow once the goal is met and can be pressed before that, as now.
- **The cards** lie flat, 168 by 65 at 390 wide, with the name on one line over the two halves. Each half shows its numbers with a step or a lamp, its effects as icons, and on the right a place for the die.
- **Two columns.** Red cards on the left, blue on the right, purple and yellow below on the shorter side. The layout is set once for a hazard, its undrawn cards included, so no card ever changes sides. An undrawn card keeps an unnamed place, and one of them says "2 to draw".
- **The post** stands between the columns, he stands on top of it, and it holds the dice: up to four at full size, five or six smaller. A turned die tumbles there and a gained one fades in, as in today's tray.
- **A played card** frames the half in use and dims the other. A small arrow says it can come back, a small lock says it cannot.
- **Hold a card** to read its close-up, the one today's tap opens.
- **Gone from this screen:** the headline and its note, the route and round labels, the staged and deck counts, the hint lines, and the line that says your stats unlock nothing. The place's own story line moves to the stakes card, read before the clock starts. So does the line for a stat unlock, when there is one.

### Locked cards fold, used dice leave (341.6)

- **A locked card folds** where it lies to one line, 28 high: its lock, its name and what it gave. The cards below it move up. A card that can still come back stays open.
- **Touch a folded line** and it opens in place to be read. Touch it again, or play anything, and it folds.
- **A used die leaves the post** and the others move up, with no gap kept. Take a card back and its die returns.
- **Nothing moves under a finger.** Cards and dice slide only after the finger is up, in about a third of a second.
- **When it does not fit:** the road gets shorter first, from 430 to 303 high, which holds twelve open cards at 844 high. Past that the cards scroll and the road stays. Over six dice, they stack by colour with a count. No hazard written so far needs either at 390 by 844.

### He walks it (341.7)

This is the lesson. The player sees each card's steps and lamps before keeping them, then sees what they were for.

- On CONFIRM, or when the clock runs out, he walks up the road. He stops where his steps end, or at the first lamp that is not lit, whichever comes first. With one goal for both he stops at the gap between the steps and the lamps.
- A full road takes him to the light. A short one stops him, and a small sign says by how much: "6 short", with a step or a lamp, or both.
- Then today's result panel opens. On a short road it says the same words as the sign in place of its share of the goal, which reads 0% whenever one of two goals is empty. What falling short costs does not change.
- The win or fall sound waits for the end of the walk, so it does not tell the result early.
- The walk lasts about three seconds, and a touch skips it. With reduced motion he stands at the end of it at once.
- The result is claimed and saved before he takes a step, so closing the game mid-walk loses nothing.

### What the stakes card says (341.8)

- The goal line keeps its words and gains the two pictures, so FORCE is the step and ESCAPE is the lamp before the clock starts.
- Its three rules lines describe the old board. Drafts, T's to edit:
  1. "Red cards add steps. Blue cards light lamps. Some do both."
  2. "The left half is free. The right half takes a die of its color. Yellow fits any, blank none."
  3. "Touch once to see it, again to play it. Then CONFIRM, and he walks as far as you got."

### Both boards, the harness and the docs (341.9)

- `/devpuzzle` plays on the new screen, so there is one puzzle board. Its move log keeps recording the session's own moves.
- `HazardBoard` stays for the three-round hazard and loses what only puzzles used (`rulesLine`, `dieRolls`, `solved`).
- The hazard walk, the smoke routes, the playtest guide and the puzzle part of `docs/game-model.md` follow the new touches. A puzzle shot needs both hazard pins stripped (footgun `minigame-pin-masks-puzzle`).

### T's phone (341.10, attended)

T plays two hazards on a preview build, one with two goals and one with a single goal, and says whether they feel right. What does not comes back through `/plot` or `/bug`.

### Decisions made upfront (do not ask)

- **The look is the picture's.** T: "The UI looks great, no need to change it". Sizes above are for 390 by 844. Narrower phones scale the columns, and shorter ones shorten the road.
- A second touch within a quarter second of the first does not play the card, so a double tap cannot lock one by accident.
- FORCE, ESCAPE and YELLOW stay the words, in the close-up, the stakes card and for a screen reader. The board itself shows pictures.
- Steps are red and lamps are blue, and each also has its own shape, so neither is told by colour alone.
- Halves are at least 44 high. A folded line is under that, because touching it only opens it to read.
- Every text goes through its type role. Card names use the entry face at 14, numbers the count face.

### Out of scope

- The three-round hazard on later maps. It keeps today's board.
- New cards, goals, clocks, or an easier puzzle. How often hazards are cleared is measured again after this ships.
- A new painting for River meadow, and larger originals of the seven: T's.
- Picking up fight cards (another pitch).

## Contracts

- `hazardCardEffects(def, powered)` in `axiomancer-mobile/state/presenters/hazard.engine.ts`: the ordered list of `{ kind: 'draw' | 'convert' | 'gainDie' | 'reroll' | 'recast', count, all?, die? }`. 341.2, 341.5 and 341.6 read it; a half with a non-empty list locks.
- `axiomancer-mobile/state/presenters/hazard-hand.engine.ts`: `HazardHalf` (`'free' | 'die'`), `previewHalf`, `playHalf`, `takeBack`, `dieForHalf`, `handColumns(layout, unlocks)` and `selectHazardHandVM`. Pure; each play is a run of the session's own moves.
- `HazardRoad` in `axiomancer-mobile/components/hazard/road/`: props are the goal, the two totals, the gold change, the place, the height and how far he has walked (0 to 1). `roadStop(goal, totals)` beside it says where he stops.

## Acceptance

- **A1** For every card a hazard or a puzzle can deal, free and with a die, the effect list matches what applying the card does to the hand and the dice, checked by applying it in the engine. READ THE WIND is checked with no ✕, one and two. A new effect kind with no words fails the test.
- **A2** No card prints an effect that does nothing: no "DRAW 0", and no empty effect line in the close-up. On a puzzle the close-up has no scrap line; on the three-round hazard it still has.
- **A3** The spoken label of a card, in the hand and staged, names each effect of the half it speaks.
- **A4** For all 30 candidates on their graded route, playing only through `playHalf` with the picked die reaches every winning set of cards that free choice of die reaches.
- **A5** A first touch leaves the session unchanged and returns the change in both totals. A second plays the half. A touch on another half moves the gold and plays nothing.
- **A6** Taking back a card with no effect restores the totals and puts its die back in its place. A card whose half had an effect refuses.
- **A7** Over every order of play of the seven hazards, no card changes column or order, and neither column ever holds more than four.
- **A8** For each of the seven goals, the steps and lamps on the road equal the goal. With one goal for both, steps and lamps meet exactly when it is reached. A total below zero and one past the goal both draw as the design says.
- **A9** Each of the seven nodes has a painting, and a new Breakwater hazard with none fails the test. A sheet of the seven at 390 wide goes on the build's PR.
- **A10** In a browser at 360 by 740 and at 390 by 844, each of the seven openings shows every card, die, count and CONFIRM whole, with nothing overlapping and nothing cut.
- **A11** Every card name in `HAZARD_PUZZLE_CARD_POOL` fits on one line at both sizes, with no dots and no broken word.
- **A12** A screen reader gets each half as a button that says the card, the half, its numbers, its effects, the die it would take, and whether it can be played or taken back. The two counts read as progress.
- **A13** The three-round hazard looks and plays as before: its screen tests and its smoke shot do not change, apart from the words of A1.
- **A14** A locked card is one line and the cards under it have moved up. A used die is gone from the post with no gap, and comes back when its card is taken back. No card or die moves while a finger is down.
- **A15** A test hand of 12 cards and 10 dice at 390 by 844 shortens the road, scrolls nothing at 12, scrolls the cards at 13, and stacks the dice with counts.
- **A16** After CONFIRM he stops where the design says, on a full clear, short of steps, short of lamps, and short on a single goal. At the Clifftop chapel, 15 steps and no lamp stop him at the lamp, not at the start, and nothing reads 0%. The result panel and the sound come after, a touch skips to them, and reduced motion shows the end at once. The clock running out does the same.
- **A17** Closing the app during the walk keeps the claim.
- **A18** The stakes card shows the step and the lamp in its goal line, the three new lines, and the place's story line. The board shows none of them.
- **A19** The puzzle curve report and `BREAKWATER_HAZARD_PUZZLES` do not change.
- **A20** `/devpuzzle` and the seven nodes mount the same board. The hazard walk plays River meadow to a win by touch in a browser.
- **A21** (attended) T says two hazards feel right on a phone, one of each kind of goal.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] What teaches the hazard. Default: this screen does, by showing steps and lamps before you keep them and by the walk. No separate tutorial.
2. [T to confirm #2] Two touches play a card: one shows, one plays, and the die is picked for you. Default: yes, and dragging a die still works.
3. [T to confirm #3] Where he stops on a short road. Default: where the steps end or at the first dark lamp, whichever comes first, and the result panel says what was short instead of a percent. Or: always at the last step.
4. [T to confirm #4] River meadow. Default: the toll bridge painting stands in until T makes a meadow.
5. [T to confirm #5] The story text on today's board. Default: the place's own line moves to the stakes card, and the headline and its note leave the screen.
6. [T to confirm #6] The words: the short words and sentences of 341.1, the three rules lines, "2 to draw" and "6 short". Default: ship them as drafts T can edit on each build's own PR.
7. [T to confirm #7] Later maps. Default: they keep today's three-round board.
8. [T to confirm #8] The order. Default: 341.1 next, ahead of everything, because two hazards cannot be worked out without it. The rest waits for the bug fixes and the audit queue. Or: all of it next.
9. [T to confirm #9] Reading a card up close. Default: hold it, as T chose for fight cards. Or: a touch on its name.

## Chunks

Measure: 21 open · 0 closed · next A22

- [ ] **341.1** Hazard cards say all they do · S · closes A1, A2, A3 · needs — · alias: HS1a
  - Owns: `hazardCardEffects`, `effectLabel` and both card view models in `hazard.engine.ts`; the effect and scrap lines in the close-up (`HazardOverlays.tsx`, `HazardCard.tsx`); the two spoken labels in `HazardBoard.tsx`; the CONVERT line of `HAZARD_KEYWORDS`, which leaves out the added die. New words, so T merges the PR by hand.
- [ ] **341.2** Two touches play a card: the moves behind it · M · closes A4, A5, A6, A7 · needs 341.1 · alias: HS1b
  - Owns: the new `hazard-hand.engine.ts` and its tests. No screen changes. The first unspent die matters to a turn, so the leftmost die of a colour is the one picked.
- [ ] **341.3** The road, its steps and its lamps · M · closes A8 · needs — · alias: HS1c
  - Owns: the new `components/hazard/road/`, with a gallery entry for the seven goals and the odd cases. Not on the hazard screen yet.
- [ ] **341.4** A painting for each of the seven places · S · closes A9 · needs 341.3 · alias: HS1d
  - Owns: the node table beside the road and its crops. Reads `CUTSCENE_SCENES`; adds no image file.
- [ ] **341.5** The hazard screen: two columns and a post · M · closes A10, A11, A12, A13 · needs 341.2, 341.4 · alias: HS1e
  - Owns: a new `HazardHand.tsx` with its card, post and CONFIRM bar, mounted by `HazardPuzzleNodeBoard.tsx` in place of `HazardBoard` (the `hazard-puzzle-node` test id stays; the walks wait on it). `useHazardDrag` stays for the dice. Locked cards stay open until 341.6; seven cards fit either way.
- [ ] **341.6** Locked cards fold and used dice leave · M · closes A14, A15 · needs 341.5 · alias: HS1f
  - Owns: the folded line, the slide, the road's height steps, the stacked dice, and the test hand as a fixture.
- [ ] **341.7** He walks as far as you built · M · closes A16, A17 · needs 341.5 · alias: HS1g
  - Owns: the walk between the claim and `HazardPuzzleOutcomePanel.tsx`, `roadStop`, the short sign and the panel's line, the timing of the win and fall sounds.
- [ ] **341.8** The stakes card teaches the pictures · S · closes A18 · needs 341.5 · alias: HS1h
  - Owns: `hazard-rules.copy.ts`, the goal line in `hazard-stakes.engine.ts`, `StakesCard.tsx`, and the node line's move in `app/hazard/index.tsx`. New words, so T merges the PR by hand.
- [ ] **341.9** One puzzle board everywhere · M · closes A19, A20 · needs 341.6, 341.7, 341.8 · alias: HS1i
  - Owns: `HazardPuzzleDemo.tsx`, the puzzle-only props of `HazardBoard.tsx`, `scripts/hazard-e2e.mjs`, the puzzle routes in `scripts/smoke-screens.mjs`, `docs/playtest-guides/hazard.md`, `docs/game-model.md`.
- [ ] **341.10** T tries it on a phone (attended) · S · closes A21 · needs 341.9 · alias: HS1j
  - T plays River meadow and Manor road on a preview build.
