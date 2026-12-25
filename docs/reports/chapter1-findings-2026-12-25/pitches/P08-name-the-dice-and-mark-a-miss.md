Title: Name each die and mark a miss as a miss
Summary: Eleven testers learned which die is HEART, BODY or MIND only by trial, and blank faces read as usable dice. Put the stat glyph or letter on each die and show a rolled miss as struck out with the word MISS.
Kind: UI
Effort: small
Confidence: 80
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/023-fight1-turn4-free-plays.webp

Series: S1. Findings: F01, F25.

## Evidence

- 11 of 24 testers (01, 05, 07, 11, 14, 15, 16, 17, 18, 20, 22).
- [01 shot 023](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/023-fight1-turn4-free-plays.webp): three dim blank dice, "no die matches your hand" with two any-colour cards in hand.
- A coloured die misses on 3 faces of 6, the gold on 4 of 6 (docs/game-model.md, Dice): about half the tray is dead each turn, so this is met every turn of every fight.
- The momentum wheel (F25, 7 testers) asks for HEART, BODY, MIND and the dice do not say which they are.

- Update (3100a6d): 15 testers on the dice; 11 on momentum. The wheel follows the card's colour, not the die's (worked out by 13): say that in the momentum help.

## The change

```
 [H]      [B]      [M]      [W]         <- stat glyph on the face (the game's own HEART/BODY/MIND marks)
 HEART    BODY     MIND     WILD        <- word under each die, first fights at least
 [ X ]                                   <- a miss: struck out, caption MISS
 message: "All dice missed. Free plays still work."   (not "no die matches your hand")
```

## Risk

Words under four to seven dice cost height on a crowded screen. Show them for the first few fights, or on a setting. The fight screen design is out of bounds for series adjustments; this is for the owner.

## Measure

Wrong-colour die drops per fight (the refusal message count in log.jsonl), first fight vs third. Testers naming dice as unclear: 11 before.

## What would prove it wrong

Refusal counts are already near zero by the second fight for most testers (learned in one fight); then only the MISS mark is worth doing.
