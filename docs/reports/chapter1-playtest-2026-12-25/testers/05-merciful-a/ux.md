# UX

## U1 Map: tap on a node gives no feedback when it is not adjacent (sev 2)
Screen: map after pinch-zoom. Expected: a message or highlight. Happened: tap on an encounter icon did nothing. Screenshot: shots/010-map-zoomed.webp. Fix: flash "not reachable from here". (SEEN in log, first map taps.)

## U2 Die colour names are not tied to colours (sev 2)
Screen: combat. Expected: die labelled Heart/Body/Mind. Happened: the name shows only on the APPLY button after placing it. Screenshot: shots/016-fight1-staging.webp. Fix: letter or icon on each die.

## U3 Momentum wheel unclear (sev 2)
Screen: combat. Expected: nodes light on HEART, BODY, MIND in order. Happened: one node stayed lit through several plays, then "MOMENTUM BROKEN" with no reason given. Screenshot: shots/014-fight1-momentum-help.webp. Fix: show the next colour wanted on the wheel.

## Delights
- Long-press on a map node explains it and says whether it commits to combat.
- Card detail shows NO DIE and +DIE values side by side.

## U4 "drag a card onto SCRAP for Conviction": no SCRAP target visible at rest (sev 3)
Screen: combat. Expected: a labelled drop area. Happened: the hint names SCRAP but none is on screen; dragging a card upward to the left played it (Rose Wrap, self-damage, for the whole fight). Screenshot: shots/025-fight2-scrap-miss.webp. Fix: show the SCRAP zone always; confirm before a GLOBAL card is played.

## U5 A card dragged high plays at once, free; dragged lower it stages for a die (sev 3)
Happened: Grace Called Due played free by a longer drag, losing its die effect. Fix: always stage, or ask. (SEEN log, fight 2 turn 1.)

## U6 Reward screen says "one card from Merciful" but does not mark which (sev 3)
Screenshot: shots/027-fight2-victory-reward.webp. Fix: tag each reward card with its family.
