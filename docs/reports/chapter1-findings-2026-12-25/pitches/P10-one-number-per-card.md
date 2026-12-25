Title: Show the same card numbers in the deck and in the fight
Summary: Seven testers saw Blow as "Deal 5" in the deck and "DEAL 3" in the fight and could not tell which is true. Show the fight numbers in the deck (free and with die), or label the deck number for what it is.
Kind: UI
Effort: small
Confidence: 70
Best picture: none

Series: S1. Finding: F24.

## Evidence

- 7 of 24 testers (03, 09, 11, 14, 15, 18, 22): Blow 5 vs 3/1, Word 25% vs 35%, Draw the Fever 4 vs 2.
- Tester 22: the deck list shows only one value where the card has a free and a die line.
- No picture opened yet; the reports agree on the same numbers.

- Update (3100a6d): 11 testers; also reward vs deck (MERCY 9 vs 8) and upgrade text ("DEAL 4 to 6" vs 2 in the fight).

## The change

Deck row: `Blow   free 1 · with die 3` using the same scaling the fight uses. If a worn weapon adds to the first DEAL, show that as its own tag ("+2 first DEAL: Opening Blade") rather than folding it into every card.

## Risk

Low. Needs one source for the displayed number so the two screens cannot drift again.

## Measure

Testers reporting a mismatch: 7 before, 0 after.

## What would prove it wrong

The cause turns out to be a real rules fault (the fight applying less than it should); then this is a bug, not a label.
