# Bugs

## B1 Double tap on ENTER COMBAT leaks into the fight board (SEEN shots/021)
- Steps: double-tap ENTER COMBAT on the prelude.
- Expected: fight board. Actual: fight board with a card detail popup (Ward) already open.
- Seen 1/1.

## B2 Double tap on TAKE CARD leaks to the bottom nav (SEEN shots/050)
- Steps: scroll victory screen, double-tap TAKE CARD.
- Expected: map. Actual: SETTINGS tab (icon sits under the button).
- Seen 1/1.

## B3 Audio AbortError on re-entering a fight (SEEN log)
- Steps: WITHDRAW from a prelude, travel to the node again. Page error: "AbortError: The play() request was interrupted by a call to pause()". 1/1. No visible effect.

## B4 Die dropped on a hazard card can silently not apply (GUESS: my coordinates; SEEN values unchanged, log 12:4x)
- Steps: hazard, drag a die onto a staged card; card stayed unpowered with no message. Seen 2 times. May be a near-miss drop; no refusal text either way.

## B5 (possible) Dove signature raised foe VITAE
- Steps: fight Bilge-Stalker L6, tap the dove signature with 6 conviction.
- Expected: a stated effect before or after. Actual: foe VITAE 116 -> 128, foe got a "peace 3t 12" chip. No confirm, no text. May be intended mercy design (GUESS).
- How often: 1 of 1. Screenshot: shots/147-combat-dove-signature-foe-116-to-128.webp. Page error: none.
