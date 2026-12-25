Title: Lift the card under the finger, and always confirm a play
Summary: Eleven testers grabbed the wrong card from the overlapping hand, and four put the self-harming Rose Wrap into play by accident because a no-die drag plays at once. Lift the touched card clear of its neighbours, and give free plays the same APPLY step as die plays.
Kind: UX
Effort: medium
Confidence: 90
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/013-fight1-quay-crab-start.webp

Series: S1. Findings: F02, F26.

## Evidence

- 11 of 24 testers (01, 03, 06, 09, 12, 13, 16, 17, 19, 20, 22); accidental Rose Wrap for 12, 13, 16, 20.
- [01 shot 013](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/013-fight1-quay-crab-start.webp): five cards, three with clipped names and text. At 360 wide a card shows 40 px (19).
- A drag with no usable die plays at once; with a die it stages and waits for APPLY (01, 12, 13, 15, 16).

- Update (3100a6d): 19 of 24 testers now; Rose Wrap by accident for 6. A drag-up also plays free at once with a matching die live ([20 shot 085](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/shots/085-fight4-bash-autoplayed.webp)). Several staged cards cover the foe (F33).

- Update (d5502c6): the last card in hand plays free the moment it is dragged up, even with a live die (20 three times, 15, 23).

- Update (75b64d9): S3: 22 of 24 report a card played on release with no APPLY (F49).

## The change

1. On touch-down the card under the finger rises above the fan and shows whole; neighbours spread.
2. Every play stages first. APPLY (or APPLY · FREE) commits. Tap the staged card to take it back, and say so once.
3. Cards that stay for the fight (Rose Wrap) keep the confirm even if item 2 is later relaxed.
4. APPLY keeps one fixed row (F26).

## Risk

A confirm on every free play slows turns that are all free plays (after a full miss roll). Test with the rusher and skip-text personas. Driver drags are not fingers: part of the mis-grab count is the test rig. The fight screen design is out of bounds for series adjustments; this is for the owner.

## Measure

Unintended plays noted per tester; takebacks per fight; rounds per minute for 12-rusher and 16-skips-text.

## What would prove it wrong

A person on a real phone does not mis-grab (touch feel cannot be judged here). The clipped text in the picture stands either way.
