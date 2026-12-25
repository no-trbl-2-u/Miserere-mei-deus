# Bugs
## Rose Wrap played without being chosen (fight 2)
Steps: turn with a blank/unusable die, drag a card up. Expected: raised card with APPLY - FREE, as on other turns. Actual: the card resolves at once; I meant another card (hand re-fans after each play) and put Rose Wrap (lose 3 VITAE per turn) into play, no confirm, no undo. SEEN shots/010. How often: once for a self-damaging card; instant play on drag seen several times. No page error.
## Barnacle: APPLY - FREE does nothing and the card stays raised
Steps: Crane Quay Quay-Crab fight, drag a Barnacle card up, tap APPLY - FREE. Expected: card resolves or a reason shows. Actual: it stays raised, no message; only the small x lowers it. SEEN shots/019. Seen several times. No page error.
## Rose Wrap played by accident, again (fights 4 and 5)
Same as above. SEEN log, Net-Mender fight 5 (chip "Rose Wrap" appears after a drag meant for another card). 3 times in all.
## Short card drags ignored in one Bilge-Stalker turn
Steps: banked-dice turn, drag a fan card up with a 600 ms drag. Expected: card raises. Actual: nothing, several tries; a 900 ms drag from the card centre to higher up worked. Could be the driver. GUESS on cause. SEEN shots/033, log 09:37.
## "previous session crashed" banner after a normal reload
Steps: play fights, move on the map, reload the page. Expected: map. Actual: banner "previous session crashed - view / copy report"; the report is "unhandled-rejection: The play() request was interrupted by a call to pause()". The game had not crashed. SEEN shots/038, 039. Page errors: that AbortError 7 times in the log (first 09:02:21).
## Forge purchases undone by browser Back (confirmed)
Steps: Harbour Town, Blacksmith, hone die faces and upgrade a card (header 108 -> 76 shillings), press browser Back. Expected: village, 76 shillings. Actual: village shows 108 shillings (shots/050), and later 102 after a 6 shilling rest. Next fights still opened with all dice blank. GUESS whether the honed faces and upgrade were also undone. Once. Web build only.
Update: at the next forge (Walled Manor) the Heart die showed its original 1 boon / 2 mana / 3 miss and the header 114 shillings, so the honed faces and the upgrade were undone with the money. SEEN shots/062.
Correction (10:15): the forge is a cart. Purchases apply only via "Take them and go" then "Pay and pocket them", below the fold. Browser Back silently discards the cart. Not a money bug; a UX problem.
