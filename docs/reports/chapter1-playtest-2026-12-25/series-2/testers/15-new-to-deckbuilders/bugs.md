# Bugs

## B1 Leaving the Anvil with browser Back discards everything bought there
- Steps: village > BLACKSMITH > HONE x8, UPGRADE A CARD (Draw the Fever) > browser Back (no leave button visible above the fold) > open satchel/deck.
- Expected: purchases kept. Actual: purse back to 88 (was 56), Draw the Fever not upgraded. SEEN log.jsonl ~12:20; shots 051, 053. Deck check after reload identical.
- Frequency: once. Page errors: none. Note: web-only gesture; a phone hardware back may behave the same (GUESS).

## B2 "previous session crashed" banner after a plain page reload
- Steps: reload the page on the map. Actual: banner "previous session crashed", report: unhandled-rejection "The play() request was interrupted by a call to pause()". Expected: no crash banner. SEEN shots 054, 055. Once.
