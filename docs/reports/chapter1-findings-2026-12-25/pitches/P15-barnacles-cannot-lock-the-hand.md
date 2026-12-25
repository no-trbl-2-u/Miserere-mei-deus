Title: Barnacles must not be able to fill the whole hand
Summary: A tester ended with seven Barnacles, no other card and no way to finish or leave the fight, because Barnacles hold hand slots and only fall off when a body die pays for a card. Keep at least one draw each turn (or cap Barnacles in hand at three), and say the counter on the card.
Kind: bug
Effort: small
Confidence: 95
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/15-new-to-deckbuilders/shots/068-combat-softlock-seven-barnacles.webp

Series: S1. Findings: F37, F23.

## Evidence

- [15 shot 068](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/15-new-to-deckbuilders/shots/068-combat-softlock-seven-barnacles.webp): seven Barnacles, no playable card, Coralback at 14 of 93.
- Pile-ups of four or more for 05, 14, 18, 22; END-only turns are a common complaint (F11, F34).
- The rule (docs/game-model.md): hand 5, refilled to 5; a Barnacle falls off only when a body die is spent on a card. Five Barnacles means no draw and no card to spend on.

- Update (7d625a3): proven fatal: 13 died to it with about fifteen Barnacles in hand; the code appends Barnacles with no cap. Second lock in 24 testers, both on the Coralback. This is the first candidate for the series-2 adjustment file.

- Update (e3080e8): third lock (05, fourteen Barnacles, reload). All three on the Coralback, whose Coral Grows Over also deals 3 per Curse. 13 won the rematch with body dice once the counter was known, so the card text matters as much as the cap.

- Update (f153c51): the engine card already says how a Barnacle falls off; the fight shows a default line instead. Showing the real text is the cheapest part of this pitch.

- Update (4dd810e): the only finished boss attempt of series 1 was lost to this lock (04). It is adjustment A1 for series 2.

- Update (e446b9f): both finished Saint fights of series 1 were lost to this lock (04, 22).

- Update (2965330): S2: with the cap, the first tester to fight the Saint won first try (08), after one turn with a hand of one Barnacle.

- Update (75b64d9): S3: cap of 3 for all 24, Saint 22 of 23 on the first try; the three losses are the round limit, not Barnacles. The cap is proven; the Saint now needs another source of danger.

## The change (pick one)

```
 A. Barnacles in hand are capped at 3; a fourth is not added.
 B. A Barnacle does not count toward the hand of 5 when drawing.
 C. Each turn start, one Barnacle falls off by itself.
 And in every case, the card text: "Cannot be played. Falls off when you
 pay for a card with a body die."
```

A is the smallest and is one constant; it is the candidate for a series adjustment if a cap constant exists.

## Risk

Barnacle is the Quay-Crab's and Coralback's whole threat; a cap makes two already-safe foes safer (F03).

## Measure

Largest Barnacle count in hand per fight; END-only turns per fight against the two crabs; any fight ended by reopening the app.

## What would prove it wrong

A reader of the code shows the foe stops adding Barnacles at some count, or that a full hand of Barnacles still draws.
