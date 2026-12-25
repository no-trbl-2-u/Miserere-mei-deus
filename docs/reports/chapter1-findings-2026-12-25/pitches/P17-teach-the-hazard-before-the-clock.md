Title: Teach the hazard before the clock: an untimed first one, and a word when a die does not fit
Summary: Hazards are failed about four times in five, and Back Lanes sixteen times in seventeen, because one step (convert the blank die first) is never explained and a refused die says nothing. Make the first hazard untimed with labelled numbers, and print why a die bounced.
Kind: UX
Effort: medium
Confidence: 80
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/11-completionist/shots/115-hazard-back-lanes.webp

Series: S1. Finding: F05.

## Evidence

- About 45 tries by 23 testers, 9 cleared. Back Lanes: 1 of 17.
- [11 shot 115](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e3080e8/docs/reports/chapter1-playtest-2026-12-25/testers/11-completionist/shots/115-hazard-back-lanes.webp): the fixed board. Dice blue, purple, blank; two red cards no die fits. The one tester who cleared it played Read the Wind first to convert the blank.
- 02 and 14 fell short with 9 and 12 s left: time is not the wall.
- "APPLY on a staged card with no die locks it at once (no undo), while all three dice sit unused" (12).
- Three testers ask for an untimed first hazard (02, 14, 22); 15 puts it in its top three.

- Update (39c81b0): a half-filled route reads "0% OF THE GOAL"; later tries clear more often than first ones (13 of about 58 overall), which fits teaching, not difficulty.

- Update (f153c51): by hazard: Back Lanes 1 of 20, Clifftop Chapel 0 of 5, River Meadow 0 of 6; the Wreck, Tower Switchbacks and Manor Road clear about half the time. A part-filled route prints "0% OF THE GOAL".

- Update (4dd810e): final S1: 21 of about 110 tries cleared; Clifftop Chapel 0 of 15; 14 verdicts name hazards in their top three.

- Update (75b64d9): S3: 12 testers report "0% OF THE GOAL" on a near miss (F50); about 18 of 93 tries cleared.

## The change

```
 1. First hazard of a run: no clock. Numbers on cards labelled (FORCE 6, ESCAPE 2).
 2. A die dropped on a card it does not fit: "Red card: needs a red or gold die."
 3. A card that converts a die says so in the hand: "Play first: turns your blank die into any colour."
 4. APPLY with no die asks once: "Play without a die? It pays less."
```

The hazard screen design is out of bounds for series adjustments; this is for the owner. A series adjustment could only swap which puzzle Back Lanes plays (a data change).

## Risk

An untimed first hazard removes the one place testers felt pressure. The clock can return from the second hazard.

## Measure

First-hazard clear rate (now about 1 in 5); Back Lanes clear rate (1 of 17); share of fails with more than 5 s left.

## What would prove it wrong

With the labels and messages, testers still stop at 12 of 18.
