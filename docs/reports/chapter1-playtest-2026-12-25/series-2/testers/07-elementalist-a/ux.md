# UX

- Fight 1, momentum (SEEN, log ~11:30): Siphon+purple, Draw the Fever+red, then Blow (colourless card) + blue die: third node did not light, no gold die. Popup text says "Play cards ... Each right colour"; game-model says die colour. I expected the blue die to complete the chain. Severity 2. Fix: say "card colour" or "die colour" plainly, and mark colourless cards as not counting.
- Level up (SEEN, shots 036+): COMMIT is below the fold at 390x844; "+1" spent shows but nothing commits until you scroll, and leaving the tab keeps the point unspent with no warning. Severity 2. Fix: pin COMMIT to the bottom.
- Hazard "The wreck" (SEEN, shots 051-054): 60 s clock starts before you can learn the card layout (values are two small numbers per half, free vs paid). I fell 4 short (23/27) after an APPLY on the fourth card did not register before CONFIRM. Severity 2. Fix: pause the clock until the first touch; show the live total of staged but un-applied cards.
- Sea cave area (SEEN shots 055-060, log ~12:30-12:45): I wandered for several minutes. The cave nodes overlap the player token, tapping a visited neighbour moves instantly or pops "Move to The Sea Cave Mouth?" with no hint where I am, many taps only say "This path is sealed". Camp only showed after stepping back one node. Severity 3. Fix: label the player's current node; show node names on the map in small areas; say which quest node is next.
- Anvil exit (SEEN shots 094+): after paying for an upgrade and three HONEs, the two buttons read TAKE THEM AND GO and LET THE COALS DIE. LET THE COALS DIE looked like "leave" and silently undid every purchase (purse back to 61, no upgrade). No confirm. Severity 3. Fix: confirm before discarding paid work, or rename to UNDO ALL.
- Hazard "Back lanes" (SEEN, log ~13:05): APPLY on a staged card with a die did nothing on two taps while the 60 s clock ran; result 11% of goal, -11 VITAE and -5 max VITAE, yet also "+13 XP + 2 potions" which reads as a reward for failing. Severity 3 (second hazard where APPLY did not register; my taps are scripted, so GUESS on a touch screen). Fix: larger APPLY target, apply on die drop.

## Kill has no feedback (severity 2)
Screen: combat. Expected: see what dealt the last damage. Happened: foe showed 218/264, I pressed END, next screen I saw was Victory; no damage shown for the last ~200 (SEEN shot 121, log 13:31:31-13:31:42; LEECH as cause is a GUESS). Fix: hold on the foe bar draining with a number before the reward screen.

## SCRAP target not visible (severity 2)
Screen: combat, hand with only Barnacles. Expected: a SCRAP zone to drop on, since the text says "drag a card onto SCRAP for Conviction". Happened: no element labelled SCRAP on screen (SEEN, log ~13:40, boss turn 2); dragging onto CONVICTION did nothing. Fix: draw the SCRAP target whenever the hint is shown.

## Signature skill icons have no names until used (severity 2)
Screen: combat, left column (dove, diamond, mirror). Expected: tap or hold shows what a skill does before spending. Happened: hold showed nothing; dove spent 4 Conviction at once and foe VITAE read 569 then 583 (SEEN log boss turn 6; why it rose is a GUESS). Fix: hold-to-read with name and effect.

## "walked already" reads as "closed for good" (severity 3)
Screen: map. Expected: say "not next to you, walk one hop at a time", or walk the path for me. I took it for a softlock and ended the run; the next hop was off screen. Happened: two words, gone in about 2 s; nodes look the same open or closed (SEEN shot 136). Fix: auto-walk over walked nodes, or highlight neighbours (on screen edge too) and point to the active turn-in.

## Delights
- LEECH engine: watching the boss drop 550 to 410 in one tick was the best moment (SEEN log boss turn 9).
- Cutscene and story writing (serjeant's bread, the log of a light) is strong; the story page recaps it well.
