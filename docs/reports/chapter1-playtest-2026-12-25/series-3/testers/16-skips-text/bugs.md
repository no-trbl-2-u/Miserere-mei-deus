# Bugs

1. SEEN (shots/020-fight5-barnacle-staged.webp, fight vs Quay-Crab): a BARNACLE card can be staged and shows "APPLY · FREE"; tapping does nothing and says nothing. Expected: refused with the reason. Seen twice in one fight. No page error. Severity 1.

## Browser Back leaves a fight
- Steps: in an elite fight (The Wrecker, turn 1), tap the anchor keyword to read it, then press browser Back to close the popup.
- Expected: the popup closes.
- Actual: the whole fight closes and the map appears (SEEN shots/065).
- How often: 1 of 1. Page error: none seen.

## Leaving a fight with Back breaks the node
- Steps: after the Back escape above, the map shows me on The Lighthouse Path node (marker), but no fight starts. TRAVEL HERE again does nothing, and the Lighthouse star beyond gives no panel.
- Expected: the fight restarts.
- Actual: soft lock until the page is reloaded. After reload the fight screen appears (SEEN shots/066, 067).
- How often: 1 of 1. Page error: banner "previous session crashed", report type unhandled-rejection, "The play() request was interrupted by a call to pause()" (SEEN shots/068).

## Elite name differs before and after reload
- The same Lighthouse Path elite read "The Wrecker" (level 7, 240) before and "The Glass-Boy" (level 7, 240) after the reload (SEEN shots/067). GUESS: the fight was re-rolled or the name is picked at mount.
