# Bugs
## Fight summary play counts do not match plays
Steps: win fight 1, read DAMAGE BY CARD. Expected: plays = times played (Draw the Fever 2, Siphon 2). Actual: "Draw the Fever 36 dmg · 7 plays", "Blow 24 dmg · 6 plays", no Siphon row. 1/1. SEEN shots/030. GUESS: LEECH ticks counted as plays and Siphon's leech credited to Draw.
## APPLY HEART DIE may spend the die without playing the card (GUESS)
Steps: fight 3 turn 1: stage Siphon, drag purple die on it, two buttons "APPLY · HEART DIE" and "APPLY · FREE" show; tap the left one. Expected: Siphon applies LEECH. Actual: no leech, Siphon stayed staged with only APPLY · FREE, purple die dim; Siphon then applied with the gold die. 1/1. SEEN shots/043, log ~09:20.
## Gold die dimmed with no effect when card shows APPLY FREE (GUESS)
Fight 4 turn 1: stage Steady Pulse, drag gold die (which needs a blue die), button stays APPLY FREE, gold die goes dim; card then played free (IN PLAY 3 turns). 1/1. SEEN shots/049.
## "LET THE COALS DIE" silently undoes the blacksmith work
Steps: Harbour Town, Blacksmith, UPGRADE A CARD (Draw the Fever), HONE HEART, scroll down, tap LET THE COALS DIE. Expected: leave, keep the work already confirmed with "GOOD". Actual: village shows 27 shillings (not 19) and the deck shows Draw the Fever DEAL 4, LEECH 2. 1/1. SEEN shots/081, 082, 083, 084. GUESS: that button is "abandon".
## Die spent, card still "APPLY FREE" (repeat, more cases)
Fight 9 turn 1: drag MIND die onto staged Steady Pulse: die dims, button stays APPLY FREE; card then ran the free version. Seen 3 times (Steady Pulse x2, Siphon). SEEN shots/107.
## Die version of Studded Guard cannot be applied when hand is empty
Staged with a die; APPLY disappears, text "not enough other cards in hand to discard" only after waiting; earlier play order hides it. SEEN shots/108.
## Note
The smith keeps work when leaving by "TAKE THEM AND GO" then "PAY AND POCKET THEM"; a bill screen appears only then.
