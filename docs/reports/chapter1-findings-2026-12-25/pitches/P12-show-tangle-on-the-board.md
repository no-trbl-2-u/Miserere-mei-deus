Title: Show TANGLE on the board before a card is staged
Summary: Ten testers lost plays to TANGLE because the only notice is a cut-off red line under a card already staged. Put a plain banner on the hand ("Tangled: free plays are blocked. 2 plays left.") as soon as it applies.
Kind: UI
Effort: small
Confidence: 80
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/04-blood-price-b/shots/046-fight-two-row-dice-no-apply.webp

Series: S1. Finding: F32.

## Evidence

- 10 of 24 testers (01, 02, 06, 09, 10, 12, 14, 16, 18, 21).
- [04 shot 046](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/04-blood-price-b/shots/046-fight-two-row-dice-no-apply.webp): the banner is cut off ("tangled, the next cards...") and sits where APPLY would be.
- The status popup says "intensity 1 · 0 turns left" while the effect is active.

## The change

```
 hand row, at turn start:
 [ TANGLED: free plays are blocked this turn. Cards need a die. 2 plays left. ]
 cards with no die available are dimmed with a small knot mark.
 status popup: "Tangled: this turn, a card with no die cannot be played."
```

## Risk

One more banner on a full screen; show it only on tangled turns. The fight screen design is out of bounds for series adjustments; this is for the owner.

## Measure

Failed free plays on TANGLE turns per fight (log notes), Net-Mender fights only. Testers naming TANGLE as unclear: 10 before.

## What would prove it wrong

With the banner, testers still stage free cards on tangled turns.
