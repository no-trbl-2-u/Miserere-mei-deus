---
date: 2026-12-25
---
## Add plan/339-pb1-playtest-bugs.md
~~~ section Design
### Hazard cards say all they do (339.?hazard-card-text)

Found on 2026-12-25 after this spec was plotted, under the same ask (T: "The bugs, just plot a spec to fix those."). Severity 4, both web and phone. The picture: [`hazard-card-text.webp`](../docs/reports/playtest-bugs/hazard-card-text.webp).

**The bug.** Of the 12 cards the hazard puzzles use, five do something they never print, in the hand, in the play area or in the detail a tap opens. `effectLabel` in `axiomancer-mobile/state/presenters/hazard.engine.ts` knows only DRAW, CONVERT and RE-CAST. It has no words for a gained die or a turned die, it never reads `poweredEffect`, and its CONVERT line leaves out the die the engine adds. Read at 702ff0d and checked against `applyUtilityEffect`.

| Card and line | What it does | Prints today | Prints after |
|---|---|---|---|
| READ THE WIND, with a die | turns every ✕ yellow; when there is one or none to turn, also adds a yellow die | CONVERT ✕→◆ ALL | ALL ✕→◆ +◆ |
| PAWNED BREATH, free | adds a yellow die | nothing | +1 YELLOW DIE |
| PAWNED BREATH, with a die | adds a yellow die, then draws 2 | nothing | +1 ◆ DRAW 2 |
| BREAKNECK HAUL, with a die | adds a blue die | DRAW 0 | +1 BLUE DIE |
| HEADLONG DIVE, free | turns the first unspent die to a new face | nothing | TURN 1 DIE |
| HEADLONG DIVE, with a die | adds a red die | nothing | +1 RED DIE |
| TURN THE STONES, free | turns the first unspent die | nothing | TURN 1 DIE |
| TURN THE STONES, with a die | turns the first two unspent dice | nothing | TURN 2 DICE |

**What it costs the player.** Two of the Breakwater's seven hazards cannot be won without an effect no card prints. The solver, with the unprinted effects switched off, on the route each place plays:

| Place | Ways to win | Without what no card prints |
|---|---|---|
| River meadow | 3 | **0** |
| Back lanes | 3 | **0** |
| Manor road | 18 | 1 |
| Tower switchbacks | 6 | 3 |
| The wreck | 2 | 1 |
| Foothills | 1 | 1 |
| Clifftop chapel | 1 | 1 |

River meadow and Back lanes both need the yellow die that READ THE WIND adds. No results sheet on the playtest branch records a clear of either.

**The fix.**

- The presenter gives each line of a card a list of what it does, in the order the engine does it, built from the same fields the engine reads. The printed line, the detail's sentence and the spoken label all come from that list.
- An effect that does nothing at its tier (a draw of 0, a turn of 0) is not in the list.
- The hand and the play area print the short form above. READ THE WIND's free line becomes "1 ✕→◆" to match. No line is cut short with dots. If both lines cannot fit a staged card, the line in use wins.
- The detail prints a sentence for each. Drafts, T's to edit: [T to confirm #4]
  - "Turns every ✕ yellow. With one or none to turn, adds a yellow die."
  - "Adds a yellow die." (or blue, or red)
  - "Turns your first unspent die to a new face." (or "first two unspent dice")
- The spoken label of a card, in the hand and staged, says its effects. Today it says only its numbers.
- Which face a die turns to stays unseen until it turns, as now.

**The redesign of the hazard screen.** T asked for one on 2026-12-25 and has five designs to pick from. All five print every effect. To build nothing twice:

- **Stays whatever T picks:** the list, the detail's sentences, the spoken labels and the tests. The redesign draws from the list.
- **Replaced by the redesign:** the short lines' place and size on today's card. Spend as little as possible there.
- If the redesign is built first, this chunk drops its card layout part. The hazard part of 339.11 (CONFIRM over the fourth APPLY) goes the same way.

No card, die, goal, clock or reward changes. The live three-round hazard's cards print what they print today, apart from READ THE WIND.
~~~
~~~ acceptance
- **A?effects-printed** For every card a hazard or a hazard puzzle can deal, free and with a die, what the card prints matches what applying it does to the hand and the dice, checked by applying it in the engine. READ THE WIND is checked with no ✕, one and two. A new effect kind with no words fails the test.
- **A?no-false-effect** No card prints an effect that does nothing: no "DRAW 0", and no empty ⬡ line in the detail.
- **A?effects-legible** In a browser at 360 by 740 and at 390 by 844, every short line on every puzzle card shows whole in the hand and when staged, with no dots. The board's layout does not move.
- **A?effects-spoken** The spoken label of a card in the hand and staged names each effect of the line it speaks.
~~~
~~~ questions
- [T to confirm #4] The new words on the hazard cards: "+1 YELLOW DIE" (blue, red), "TURN 1 DIE", "TURN 2 DICE", "ALL ✕→◆ +◆" and the detail's sentences. Default: ship them as drafts T can edit on the build's own PR.
- [T to confirm #5] This chunk is built before the rest of the table. Default: yes. Two hazards cannot be worked out until it lands, and it is small.
~~~
~~~ chunks
- [ ] **339.?hazard-card-text** Hazard cards print all they do · S · closes A?effects-printed, A?no-false-effect, A?effects-legible, A?effects-spoken · needs — · alias: PB1l
  - Owns: `effectLabel` and both card view models in `hazard.engine.ts`, the effect lines in `HazardCard.tsx`, the two spoken labels in `HazardBoard.tsx`, and the CONVERT line of `HAZARD_KEYWORDS`, which leaves out the added die. The new words are content, so T merges the PR by hand.
~~~

## Edit plan/README.md
~~~ old
**Asap** (built before the table, in this order, once their
needs are done):
~~~
~~~ new
**Asap** (built before the table, in this order, once their
needs are done):
- **339.?hazard-card-text** · PB1l: hazard cards print all they do; two hazards cannot be worked out without it (T's merge approves, 2026-12-25)
~~~
