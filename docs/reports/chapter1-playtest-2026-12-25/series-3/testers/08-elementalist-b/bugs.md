# Bugs

- Shop: remove a card at the deck floor. Expected: card name and one period. Actual: "Cannot remove 'grey-ward': ... Earn more cards before cutting another.." (internal id, doubled period). Every time (seen once). shot 138.
- Hazard (Back lanes): die on Sure Footing, tap APPLY. Expected: draws 2 as printed. Actual: nothing drawn, card stayed staged with APPLY, reserve stayed 1 (shots 142-143). GUESS: may need the die placed differently; not reproduced.
- Bilge-Stalker encounter screen: page error 'AbortError: The play() request was interrupted by a call to pause()'. Seen once (17:5x UTC log). Audio.
