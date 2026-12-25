Title: Put a number on the foe's next move and let a tap explain it
Summary: Thirteen testers could not tell how hard the foe would hit: the intent is an icon with no figure and no tap help, and its one text line hides under the icon. Print the amount beside the icon and open a plain sentence on tap.
Kind: UI
Effort: medium
Confidence: 75
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/shots/041-fight1-bird-button.webp

Series: S1. Finding: F20.

## Evidence

- 13 of 24 testers (01, 03, 04, 06, 09, 11, 12, 13, 17, 18, 20, 21, 22), every group.
- [20 shot 041](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/shots/041-fight1-bird-button.webp): the warning icon covers "BARNACLE 1 if WARD holds".
- "BARNACLE 1 if WARD holds" not understood by 8 testers (WARD the foe state vs Ward the card).

- Update (3100a6d): 15 testers. Against: 02 and 18 timed their guard from the icons alone.

## The change

```
before:   ... BARNACLE 1 i(!)RD holds
after:    (swords 7)   tap ->  "Pincer: 7 damage to you."
          (shield)    tap ->  "Shell Up: it takes WARD. If its WARD still stands
                           at the end of your turn, a Barnacle goes into your deck."
```

Unknown intents (the Wrecker's Bait) keep "?" and say that they are hidden on purpose.

## Risk

Shown numbers make fights more solvable; with fights already too safe (F03) this should ship beside, not before, a difficulty pass. The fight screen design is out of bounds for series adjustments; this is for the owner.

## Measure

Testers reporting the intent as unreadable (13 of 24 before). GUARD played on turns the foe does not attack (wasted guard), from log notes.

## What would prove it wrong

The owner intends hidden numbers as part of the dread; then only the tap sentence and the overlap fix apply.
