# Bugs
## B1 Barnacle offers APPLY · BODY DIE and does nothing
- Steps: hold Barnacle in hand with a body die lit; drag Barnacle up; drag the red die on it; tap "APPLY · BODY DIE".
- Expected: no APPLY for a card that "cannot be played or scrapped".
- Actual: button shown; tapping does nothing, no message. (SEEN shots 055, 056; log ~11:4x "tried APPLY body die on Barnacle")
- How often: 1/1. Page error: none seen.
- Also: the card face reads ": utility" (SEEN 052), its detail says "+DIE · ANY/WILD" (SEEN 053).

## B2 Momentum did not surge after heart, body, mind (question)
- Steps: fight 1 round 7: Word with heart die, Ward with banked red die, Blow with mind die.
- Expected: GHOST die (chain heart, body, mind).
- Actual: "no momentum", no extra die (SEEN 064). GUESS: a banked die does not count, or the Barnacle play breaks it. Not documented on screen.

## B3 (question) Village card shop shows 5 offers
docs/game-model.md says three cards per village; screen shows "1 of 5" (SEEN 172-180). Gear counter shows 3 pieces (doc: two, plus Harness in the harbour town = 3: consistent).

## B4 "play error: unknown combat error" style banner (question)
- Fight 9 after Blow: a red line appeared over the momentum strip (SEEN 269, text partly hidden behind wheel). Could not read it. Page errors: check log.
