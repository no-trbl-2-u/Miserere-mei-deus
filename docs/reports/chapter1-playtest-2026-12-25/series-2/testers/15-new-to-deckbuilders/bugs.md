# Bugs

## B1 (severity 4) Anvil purchases are discarded on leaving
- Steps: village > BLACKSMITH > HONE miss faces on all four dice (9 buys) > UPGRADE A CARD (Draw the Fever, press and hold) > leave with "LET THE COALS DIE" (bottom of the screen) > TAKE THE ROAD > satchel, deck, come back to the BLACKSMITH.
- Expected: purse 56, dice 1 miss each, Draw the Fever+. Actual: purse 88, deck has plain Draw the Fever x2, smith shows 88 shillings and heart die 2 mana / 3 miss again. In-smith the screen had shown 56 and 4 mana / 1 miss.
- How often: 2 of 2 (once leaving by browser Back, once by the in-game button). No page error. SEEN shots 051, 053 and the smith-revisit / bug-anvil-lost shots; log.jsonl.

## B2 "previous session crashed" banner after a plain page reload
- Steps: reload the page on the map. Actual: banner "previous session crashed", report: unhandled-rejection "The play() request was interrupted by a call to pause()". Expected: no crash banner. SEEN shots 054, 055. Once.
