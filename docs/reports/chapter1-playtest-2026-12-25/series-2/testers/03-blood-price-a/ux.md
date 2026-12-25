# UX

## 1. Card plays FREE on drop when no die fits (sev 2)
- Screen: combat. Expected: staged card with APPLY, as with dice. Happened: dragging a card up resolved its FREE line at once. SEEN log 11:3x (turn 2), shot 014.
- Fix: keep the APPLY step.
## 2. SCRAP zone not visible at rest (sev 2)
- Screen: combat. Hint says "drag a card onto SCRAP" but no SCRAP target is on screen. SEEN shot 014. Fix: draw the target always.
## 3. Long press on a die showed nothing (sev 2)
- HOWTOPLAY says long-press reads a die. Held a tray die 0.7 s and 1.5 s: no gloss; die face icons unexplained. SEEN shot 012. Fix: gloss on hold.

## Delights
- "BARNACLE 1 if WARD holds" on the foe pane: clear stake (shot 015 area, turn 3).
- Victory flavor text and engraved art.
## Delights
- TANGLE explains itself: "tangled, the next cards cannot use their FREE line, pay with a die" (shot 020).
- Full Tally payoff (30 dmg from VITAE lost) felt great.
## 5. Hazard 60 s clock with unseen rules (sev 2)
- First hazard starts a timed puzzle with new card text ("−2 −2 FREE DRAW 2"). SEEN shot 032. Fix: first hazard untimed, or pause while reading.
## 6. Overlapped hand: drag picks a neighbour card (sev 3)
- Screen: combat, 5+ cards. Expected: the card under the finger shows before commit. Happened: several drags took the card drawn on top of the one aimed at (Ward for Fever, Name Your Price for Slow Drip+ at X=1, Full Tally FREE which EXILEd it). Free plays and EXILE are not undoable. SEEN log. Fix: tap to lift and confirm; no instant play on drop.
## 7. Lane of a gear piece is not on its reward screen (sev 2)
- Mending Vestments screen (shot 043) names no lane; the set bar later says "Merciful set". Expected lane line as on Ruby Signet (shot 048). Fix: print lane on equipment rewards.
## 8. HONE is silent about value: it took a full-screen confirm per face (sev 2)
- 9 hones = 9 "GOOD" dialogs. Fix: hone without a modal, or show the face change in place.
- Map: the road west leaves from the junction node but runs right behind the windmill node, so it reads as joined to the windmill. Severity 2. shot 112. Fix: route edges around other nodes.
- Delight: potion confirm shows the exact result (175 -> 195) and the below-half bonus. shot 144.
- Barnacles fill the hand: unplayed cards are not discarded, so dead cards block draws; how to SCRAP them was not findable (dragged to 6 places, no SCRAP target seen). Severity 3. shot 146. Fix: visible SCRAP target; show it on the Barnacle.
