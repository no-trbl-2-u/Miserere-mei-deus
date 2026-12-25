# Bugs

## B1 Audio play() rejection shows a "previous session crashed" banner
- Steps: play through several fights/nodes (errors logged 11:36:28, 11:37:52 on the map), then reload.
- Expected: no crash banner; nothing crashed.
- Actual: top banner "previous session crashed - view / copy report"; report says unhandled-rejection "The play() request was interrupted by a call to pause()".
- How often: errors twice in 15 minutes; banner on the next reload. SEEN shots/043, 044, log.jsonl 11:36:28.
- Note: headless Chromium may trigger it more than a phone; GUESS.

## B2 COMMIT button hidden below the fold on the Ascend screen
- Steps: Character > ASCEND > press + for each point.
- Expected: COMMIT visible. Actual: nothing visible below MIND; the bottom third is black; the button appears only after dragging up (test tool lists it at y629 although the picture shows none). SEEN shots 083-085. At level 2 my first COMMIT did not apply (GUESS: same cause); the points stayed banked.
- How often: both level-ups.
- Recurred again on a reload at the Fishermen's camp (~12:35, third banner). Same text.

## B3 Barnacle curse: paying a die on it sometimes does nothing
- Steps: Saint Beneath fight, hand full of Barnacles; drag one up, put a die on it, tap "APPLY - BODY DIE".
- Expected: the curse is used up (it was earlier in the same fight, paid with gold dice).
- Actual: the card went back to the hand, the die stayed lit, hand still held 5 Barnacles. SEEN screen reads ~13:46, shot 148 (the turn after).
- How often: twice in one turn. Cause unknown; GUESS: the tap missed, or a die colour that cannot pay it.
