Title: Mark each reward card with its family, and say why these three are offered
Summary: Deck-building testers could not tell which family a card belongs to, and the Elementalist testers were offered none in twelve picks because rewards follow the starting lanes and the worn relic. Put the family name on each offer and reword the header to say what the worn relic guarantees.
Kind: rewards
Effort: small
Confidence: 70
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/shots/046-reward1-reader-shieldbash.webp

Series: S1. Findings: F31, F04.

## Evidence

- 6 testers (03, 04, 06, 07, 08, 18); 11 on the reward screen's readability in general (F04).
- [20 shot 046](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/shots/046-reward1-reader-shieldbash.webp): "Merciful set, 1 of 5: one card from Merciful." over three cards with no family mark.
- Cause: `rewardPoolFor` draws the two starting lanes plus each worn relic's lane; `rewardLaneSlots` guarantees one slot per worn set of 1 to 2 pieces (docs/game-model.md, Rewards).

## The change

```
 Add a card to your deck
 You wear 1 Merciful piece: one of these is always Merciful.
 [ MERCIFUL ]      [ DEFENDER ]     [ BLOOD PRICE ]
 Shared Mending    Shield Bash      Searing Mend
```

No rule change. Whether Elementalist should appear without its relic is a design question for the owner (see README, questions).

## Risk

Family names on cards invite players to chase sets early; that seems to be the intent of the set counter.

## Measure

Deck-family testers: share of picks that match their family; "took nothing" count per tester (08: five rewards, deck still ten cards).

## What would prove it wrong

Testers already identify families correctly from art and keywords (they do not: 01 guessed, 06 used the inventory pips).
