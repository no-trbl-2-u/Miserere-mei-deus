# UX

1. (sev 2) Map: tapping the left neighbour of the start node did nothing, no panel, no reason (t+16:44, SEEN shots/011-map-zoomed-out.webp). Expected a panel. Fix: show a reason on any node tap.
2. (sev 3) Combat: with no usable die, dragging a card up plays its FREE line on release, with no confirm. With overlapping cards I played a card I did not aim at (Draw the Fever went FREE on a miss turn) (log.jsonl, Quay-Crab round 2). Fix: stage first, always confirm.
3. (sev 2) Momentum: "MOMENTUM BROKEN" shows while a card is only staged, and the wheel follows card colour, not die colour; the screen did not make that clear (SEEN log, Quay-Crab round 3-4). GUESS on the rule. Fix: preview "will break" wording.

## Delighted
- LEECH passing WARD and finishing the crab before its DANGER.
- Scene art and the narration before the fight.
4. (sev 3) Combat: hand cards overlap and re-lay out after every play; a drag from a card's centre often takes the neighbour (twice played the wrong card, once spent the gold die on Ward). log.jsonl, Coralback round 1 (SEEN). Fix: drag preview naming the card, or less overlap.
5. (sev 2) Combat: dragging a card whose colour no die can pay plays its FREE line immediately on release (Bloodletting, a blue card, with no blue die: cost VITAE with no confirm). Fix: stage and ask.
6. (sev 1) Combat: tapping the CONVICTION/dove area sometimes opens the glossary, not the signature (button moves between y170 and y204 as the board re-lays). Fix: keep it fixed.
7. (sev 2) Hazard: dice carry no colour label and the card list does not say which die colour powers which card; with a 60 s clock I could not work it out (SEEN shots/037-hazard-wreck-board.webp). Fix: colour the card's die slot.
8. (sev 3) Combat: TANGLE message and staged card: after a FREE line was refused the staged card stayed up with no APPLY button, only the X; took a look to understand. Fix: auto-return the card.
9. (sev 2) Combat: a momentum glossary modal opened on an ordinary END-area tap during the fight (not asked for). shots/046. GUESS: the info button under the staged card.
10. (sev 3) Hazard: the APPLY pill under staged cards did nothing I could see when tapped (card did not lock, powered numbers not counted); I could not tell whether a die was attached (purple die just dimmed). 60 s clock makes it unforgiving. shots/073, log.jsonl Back Lanes. Fix: clear "powered" state on the card and a visible attach.
11. (sev 2) Rest/village: tapping through the story pages with a fixed spot landed on the REST (or smith) button the moment the scene ended, spending the rest with no confirm (Cliff Road; also the village anvil earlier). Fix: brief input lock after a cutscene.
12. (sev 4) Map: the only road to the Keep Gate looked like a dead unrevealed dot and ignored taps (see bugs.md 2). I nearly reported the run stuck. Fix: every adjacent node opens its panel; reveal neighbours.
13. (sev 2) Map: a far node can be travelled to with TRAVEL HERE although the how-to says walk one hop; fine, but inconsistent with taps that do nothing.
- [sev 3] Blood for Blood X chooser: tapping APPLY without noticing the tiny stepper spends it at the default X=3 (boss fight, SEEN ~18:48). Suggested: default to the last or max safe X, or make the stepper large.
