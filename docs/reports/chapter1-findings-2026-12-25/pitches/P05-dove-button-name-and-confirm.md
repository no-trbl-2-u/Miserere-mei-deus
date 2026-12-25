Title: Name the dove button and ask before it spends Conviction
Summary: Seven testers tapped the unlabelled dove only to learn what it was; it spent 4 Conviction and healed the foe. First tap shows the card and its cost; a second tap or a drag spends.
Kind: UX
Effort: small
Confidence: 80
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/shots/041-fight1-bird-button.webp

Series: S1. Finding: F21.

## Evidence

- 7 of 24 fired it blind (04, 10, 12, 13, 14, 17, 20); 2 could not parse its text (15, 18).
- [20 shot 041](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/shots/041-fight1-bird-button.webp): a dim dove under CONVICTION, no caption.
- Tester 01, once it was learned: "strongest single play of the run".

- Update (3100a6d): 11 testers fired or avoided it blind; 5 use it on purpose once learned and rate it strong.

## The change

```
 [ * 4 CONVICTION ]
 [ (dove) THE OPEN HAND ]      <- caption with the signature's name (a word, not only the icon)
        | tap
        v
 +------------------------------------+
 | THE OPEN HAND          costs * 4   |
 | Lays MERCY 7 on the foe. It heals  |
 | 7 now; MERCY bursts for double     |
 | when it runs out.                  |
 |        [ BACK ]   [ SPEND * 4 ]    |
 +------------------------------------+
```

(The dove glyph above stands for the existing icon; the rules line is a placeholder for the owner's wording.)

## Risk

One more tap on a move used often late in a run. A hold-to-spend or drag-to-foe keeps it fast for players who know it.

## Measure

Testers who report an unintended signature use: 7 of 24 before. Conviction spent on turn of first reaching 4 with no note in the log.

## What would prove it wrong

Testers with the caption still fire it blind, or experienced testers complain of the extra step.

Note: the fight screen design is out of bounds for series adjustments; this is for the owner.
