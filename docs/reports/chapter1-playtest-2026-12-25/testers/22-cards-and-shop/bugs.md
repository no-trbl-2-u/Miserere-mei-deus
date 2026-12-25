# Bugs

## B1 (sev 4) Barnacle card shows placeholder text
Steps: fight Quay-Crab to round 4 (Barnacle added to hand), tap the card. Expected: rules text. Actual: face "utility", "No die: no effect", "+Die: This effect — minor for now." How often: 1/1. shots/038. No page error seen.

## B2 (sev 3) Developer text on reward card popups
Steps: win fight 1, open any reward card detail. Actual: "Merciful trial card, Misc sub-lane.", "Blood Price trial card, Misc sub-lane.", "Defender trial card, Engine sub-lane." How often: 3/3. shots/041, 043, 044.

## B3 (sev 3) Reward header does not match the offers
"Merciful set, 1 of 5: one card from Merciful" but offers include Defender and Blood Price cards. Expected: header explains why 3 families. shots/040. GUESS that only one slot is Merciful.

## B4 (withdrawn)
First read as a mismatch; on review the cube colours are consistent (red = Body, blue = Mind, purple = Heart). The remaining problem is that the colours are not labelled (see ux.md 9).

## B5 (sev 2) Deck list numbers differ from combat numbers
Deck: Word +25%, Blow "Deal 5 VITAE", Draw the Fever DEAL 4. Combat card: Word 35%, Blow DEAL 3, Fever DEAL 2. shots/013 vs 024/025/028.

## B6 (sev 2) Single tap on a visited map node travels at once
Steps: after fight 1 tap an adjacent already-visited node. Expected: preview with "Travel here" like unvisited nodes. Actual: hero moves immediately. 1/1 (again on return). shots/046.

## B7 (sev 3) After "Momentum Surge" hand cards would not drag up
Steps: fight 4 round ~8; a Momentum Surge fired after playing Hedge Strike; then drag any card (Draw the Fever, Ward) up to the stage. Expected: card stages, ghost die can be dropped. Actual: nothing moved (about 8 tries, various start points); tapping a card still opened its detail; END still worked. How often: 1/1 (the only surge seen). shots/077, 078. No page error seen. Possibly a driver drag-timing artefact: GUESS.

## B8 (sev 2) Junk Barnacle cards pile up in hand
Coralback/Quay clauses add Barnacle (placeholder text, see B1); 2 in one hand in fight 4. shots/barnacles-piling.

## B9 (sev 2) Map node flavour does not match the foe
Field Road ("the old who walked out to glean") and Harbour Steps ("the way the old go down") both fought Coralback, a crab. SEEN shots/049, fight4 intro.

## B10 (sev 3) Remove-a-card list: one tap removes, no confirm, no undo
Steps: shop, REMOVE A CARD, scroll, tap a row. Expected: confirm step with card text. Actual: card removed and 5 shillings charged at once. I meant a Blow and lost Draw the Fever (the list had scrolled under my tap). SEEN shots/118, shop toast "Removed Draw the Fever for 5 shillings".

## B11 (sev 3) River Bridge quest "The Saint Beneath" not in Errands
Steps: talk to Tolliver Pease; the quest card shows "The Saint Beneath ... +20 XP, Scavenger's Coat"; only button LEAVE; open Journal > Errands. Expected: quest listed. Actual: only "The Boat on the Rocks". 1/1. SEEN shots/135, journal. GUESS: it may be an offer with no accept button, or listed later.

Note on B7: two later surges (fights 5 and 7) dragged normally, so it happened 1 of 3 times. Cause unknown.

## B12 (sev 2) "previous session crashed" banner after reopening
Steps: close the browser mid-run, open again. Actual: title shows "previous session crashed"; report says unhandled-rejection "The play() request was interrupted by a call to pause()". 1/1. shots/173, 174. GUESS: an audio promise, not a real crash.

## B13 (sev 3) Read the Wind: CONVERT never visibly applied
Steps: Back Lanes hazard, stage Read the Wind, drop the purple die on it, press APPLY twice. Expected: blank die becomes usable. Actual: blank die stayed, FORCE unchanged, no message. 1/1. shots/192. GUESS: it may apply only at CONFIRM.

## B7 update (cause found, sev 3)
The "cards will not drag up" state is not a freeze. When banked dice add a second dice row under the tray, the stage area moves higher (APPLY button at y278 instead of y430). A card dropped at the usual height snaps back with no message. Dragging to about y150-200 works. SEEN shots/196 and log (fight12). My earlier "lock" was this, or my drag target.

- B14 Journal: tapping the active errand shows a tooltip with developer text "progress lives in player.quests". Steps: Journal, tap The Saint Beneath. Expected: player wording. Seen 1/1. shots: journal-tooltip-devtext. SEEN.
- B15 After killing the chapter boss the quest reads "Ready to turn in" but walking back onto Keep Gate (from either side) opens nothing. GUESS: turn-in is elsewhere; screen does not say where. SEEN (map shots).
- B1 update: in the boss fight Barnacle "APPLY - FREE" returns the card to hand with no effect; up to 6 in hand. SEEN shots boss six-barnacles.
