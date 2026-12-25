# Bugs
1. Barnacle card text is placeholder: +DIE "This effect - minor for now.", cost line "utility". Steps: fight Quay-Crab, get Barnacle, tap it. Expected: real rules text. Every time. shots/020-bug-barnacle-placeholder-text.webp. No page error.
2. Developer text on reward card detail: "Merciful trial card, Payoff sub-lane." Steps: victory reward, hold Searing Mend. Expected: player-facing text only. SEEN once. shots/023-bug-devtext-searing-mend.webp.
3. (withdrawn) Barnacles stay only inside the fight: deck screen after fight 4 shows the 10 starting cards. See tuning.md.
4. Banked dice add a second row of dice that covers the momentum wheel and the foe. Steps: end turns with unused dice. shots/038-bug-banked-dice-overlap.webp.
5. Shop remove card shows an internal id: "Refused: Cannot remove 'df-e-09c': the deck is at its floor of 10 cards". Steps: Harbour Town shop, REMOVE A CARD, tap Rose Wrap with a 10-card deck. Expected: card name, and the option disabled up front. SEEN once. shots/061-bug-shop-raw-id.webp. No page error.
6. False "previous session crashed" banner. Page error "AbortError: The play() request was interrupted by a call to pause()" fires about once per fight (log.jsonl 09:04:07 onward) and after a reload the map shows "previous session crashed - view / copy report". Expected: audio interrupt ignored. shots/070-bug-crash-banner.webp. Web build only seen.

## Upgrade picker reports a different card (WITHDRAWN)
- Cause was the tester: each tap on an off-centre icon rotates the carousel, and "Word" was misread as "Wood".

## Drag on a FREE card plays it at once
- Steps: with no matching die, drag a card upward. Expected: stage with APPLY FREE, as when a die matches. Actual: card plays immediately (GLOBAL card Rose Wrap went into play by accident). How often: every time. Screenshot: shots/151.

## Barnacle card: APPLY FREE does nothing
- Steps: stage a Barnacle, press APPLY FREE. Expected: card resolves. Actual: nothing, several tries. How often: repeatedly in one Quay-Crab fight. Page error: none noted.

## Stuck on character select after reload
- Steps: reload after Harbour Town. Expected: back on the map. Actual: character select, close button did nothing; app reopen plus CONTINUE recovered. How often: once. Screenshot: shots/071.
