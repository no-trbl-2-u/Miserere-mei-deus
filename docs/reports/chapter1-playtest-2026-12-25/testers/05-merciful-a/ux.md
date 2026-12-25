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

## U7 Hazard: 60 s timer with small overlapping fanned cards; a tap/drag on a card opens a full-screen detail that eats time (sev 3)
Rules card also says "quest" node led to a hazard. Result: 17/19, "Fell short". Screenshots: shots/029-hazard-rules.webp, shots/030-hazard-result.webp. Fix: pause the timer in detail view; bigger cards or no timer.

## U8 Treasure "take a card" gives one fixed card, no choice and no preview before picking (sev 2)
Screenshot: shots/031-treasure-choice.webp

## U9 Card "Barnacle" is added to the hand by the foe; long-press says only "utility" (sev 3)
Screen: combat. Expected: what it does. Screenshot: shots/035-fight3-barnacle-card.webp.
## U10 Overlapping fanned hand: a drag stages the wrong card repeatedly (sev 3)
SEEN: log fights 1 and 3 (Siphon staged instead of Grace, Ward instead of Fever).

## U11 Level-up sheet: COMMIT is below the fold with no scroll cue (sev 3)
Saw only points and stats; the confirm button needed a drag. Screenshot: shots/041-character-ascend-heart.webp
## U12 Stats HEART/BODY/MIND give no explanation of effect on the level-up sheet (sev 2)

## U13 Shop carousel: swipe stops at card 2 of 5; tapping the side card is the only way on (sev 3, SEEN, shots/059 and log)
## U14 Shop gear and cards carry no family tag, so "set" collecting is guesswork (sev 2)

## Delights
- Blacksmith die faces drawn as a net; hone and temper read at a glance; one-card upgrade shows before and after numbers.
- Level-3 boss-like MERCY bursts feel great.

## U15 Hazard: dragging a die onto a card often does nothing, with no message; CONVERT effect unclear (sev 3)
Back lanes, 12/18 force. Screenshots shots/069-hazard-backlanes-result.webp.

## U16 Crash-report screen has no close or back button (sev 3). Browser back did nothing; needs reload. shots/079.

## U17 Hazard result "0% of the goal" after filling about half the Force meter; the escape requirement zeroing the score is not explained (sev 3). shots/085-hazard-chapel-result.webp
## U18 Three timed hazards: all failed. Drag + tiny overlapping cards cost most of the 60 s (sev 4 for this tester)

## U19 Spare reward replaces an upgraded card (Vigil+ to "Pin with Lightning") without saying so before the choice (sev 3, shots fight10-mercy-summary)
