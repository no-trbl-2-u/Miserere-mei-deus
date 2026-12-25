# UX

- [2] Fight hand: cards overlap, so a drag near a card edge grabs the neighbour. I meant to stage Word and played Rose Wrap FREE (SEEN log note "slip:", shots/013-014). Expected: an undo or a larger exposed strip per card. Fix: undo APPLY, or widen the grab area.
- Delight: Spare paid a free card upgrade and a line about the crab (shots/016).
- [3] Signature icon (bird, top left): a single tap cast The Open Hand at once, spending 4 Conviction and healing the foe 7. I tapped it to read it. Expected: read panel or confirm. Fix: confirm step or tap=read, drag=cast. (log: tap 44 170 in fight 2)
- [2] Fight: with no die left, dragging a card up plays its FREE line at once; with dice left it only stages. Two behaviours for one gesture. Expected: one. (log, fight 3 turn 4)
- [1] Fight: END did not register on the first tap twice right after a FREE play (fight 3, turns 5 and 7). Cause not known (GUESS: tap during card animation).
- [2] Harness/card hand: a drag near an overlapped card repeatedly played Rose Wrap (a global that costs VITAE) instead of the card meant (fights 3,5,7).
- [3] Hazard puzzle (the Wreck): 60 s clock, unfamiliar card faces, no explanation of what the reroll/draw effects will do before committing. 25/27 and fell short (SEEN shots/022, log). Expected: read the board before the clock starts. Fix: start the clock on the first drag; show a die-reroll preview.
- Delight: falling short cost nothing and still paid XP and a potion.
- [2] Level up (character screen): COMMIT sits below the fold with no scroll cue; the screen looks finished with 0/1 points and the change is lost if left (SEEN). Fix: pin COMMIT.
- [3] Hazard puzzle: with 60 s I could not work out what APPLY does (no-die apply did nothing visible), how convert/draw resolve, or why the die on Read the Wind did not turn the blank die (SEEN shots, log). 66%. Fix: pause the clock on first visit; a one-line tutorial.
- [3] Map: the quest names no place or direction (find the men of the boat); with ~40 nodes I wander (SEEN, 13 fights in). Fix: mark the quest node or region.
- Fight UI: after the reserve die appears, staging allows two cards at once and the dice row moves (y 400 vs 499); drags that worked before do nothing (SEEN, fight at south fork).
- [2] Hazard: 94% of goal = fail; score line says 'FORCE 20, ESCAPE -2 => 18' only after staging; hard to plan in 60 s.
- [4] Hazard puzzle: a card dragged into the play area cannot be taken back (tried drag down and tap), so one stray drag (the cost card Pawned Breath, -2/-2) cost the whole puzzle: 7% of goal, -6 VITAE and -5 max (SEEN, Manor Road). Fix: drag back to hand unstages until CONFIRM.
- [3] Map: only bright roads are walkable; dim roads and 'This path is sealed' look alike until tapped, and the walkable road to the quest was two nodes behind a village (SEEN shots/040).
- Delight: the rest site shows before/after for each upgrade. Problem: Word upgrade reads 25% -> 26% (shots 'upgrade word-1pct'), which looks like nothing (severity 2).
- [4] Quest step 1 (the camp): the only way in is a 'travel' node in the harbour (Sea Cave Mouth). Nothing on the map or tracker says so; I spent about 25 minutes searching and the camp looked sealed (SEEN, log 13:05-13:30; shots map-*). Fix: draw the cave link, or name the harbour in the objective.
- [3] Fight hand with 2 rows of dice: cards cannot be staged reliably once a reserve die and 5 cards are up; drags silently do nothing for several tries (SEEN, fights at cave and quay). Fix: larger drag targets, feedback on a failed drop.
