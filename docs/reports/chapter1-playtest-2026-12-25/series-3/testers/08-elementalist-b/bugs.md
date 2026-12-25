# Bugs

- Shop: remove a card at the deck floor. Expected: card name and one period. Actual: "Cannot remove 'grey-ward': ... Earn more cards before cutting another.." (internal id, doubled period). Every time (seen once). shot 138.
- Hazard (Back lanes): die on Sure Footing, tap APPLY. Expected: draws 2 as printed. Actual: nothing drawn, card stayed staged with APPLY, reserve stayed 1 (shots 142-143). GUESS: may need the die placed differently; not reproduced.
- Bilge-Stalker encounter screen: page error 'AbortError: The play() request was interrupted by a call to pause()'. Seen once (17:5x UTC log). Audio.
- MAP DEAD (severity 4): after the Clifftop Chapel hazard, map taps stopped doing anything (no node card, no 'No road' line), node icons not drawn. Steps: finish hazard, pan the map several times, tap nodes. After reload, title shows 'previous session crashed' (unhandled-rejection: 'The play() request was interrupted by a call to pause()'); Continue restores a working map, save intact. Seen once, 18:0x UTC. Page errors at hazard start and on the exploration screen (log 17:57-17:58). Cause link to the frozen map: GUESS. Shot 147.
