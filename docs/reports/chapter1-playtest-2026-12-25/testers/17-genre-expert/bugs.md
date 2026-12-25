# Bugs
None confirmed yet. No page errors in log.jsonl so far.

## 1. Twin Mending number differs between screens (minor)
- Steps: take Twin Mending from the fight 1 reward, later open The Deck.
- Expected: same value as the reward card (RADIANCE 7, shot 024).
- Actual: deck list reads "MERCY 4, RADIANCE 6" (shot 041). GUESS: the number depends on a stat. Once.

## 2. Console error on the combat intro
- Steps: open the Coralback intro screen.
- Actual: "AbortError: The play() request was interrupted by a call to pause()" in log.jsonl (audio). No visible effect. Once.

## 3. Level-up COMMIT is below the fold with no hint
- Steps: level up at 390x844, open Self, tap ASCEND, add a point.
- Expected: COMMIT visible. Actual: the panel ends at "reset"; COMMIT and "keep deliberating" are only reached by scrolling an unmarked panel (shots 060 vs 062). I left the screen once thinking the point was applied. Severity 3. Every time.

## 4. Blood for Blood did less than its text (to check)
- Steps: Bilge-Stalker turn 1, free Word (Vulnerable 16%), then Blood for Blood with the gold die, X set to 12, then free Draw the Fever.
- Expected: at least DEAL 36 (3 x 12). Actual: VITAE 105 to 77, 28 in total; 12 VITAE paid (shots 072, log). GUESS: a cap, a reduction not shown, or X not applied. Once.

## 5. Wreck-Salvor's Harness says "Hand 6" but the next fight dealt 5 cards
- Steps: buy the harness in Harbour Town, start the Upper Town fight.
- Expected: 6 cards. Actual: 5 (discard 11, draw pile 0 shown; shot 106). GUESS: draw pile ran short or the effect starts later. Once.
## 6. Blood for Blood short again (see 4)
- Coralback 105: Vulnerable 45%, X=12: VITAE 105 to 72 (33) where about 52 was expected (shot 107). Twice now.
- Third sighting (Net-Mender): X=15 picked, VITAE 182 to 167, foe 104 to 75 (29, card text implies 45). No visible reducer on the foe. Shots *bfb-picker*.
