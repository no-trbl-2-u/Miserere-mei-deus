Title: Keep COMMIT on screen when spending a level point
Summary: After the point is spent the level-up screen shows empty space and no way to finish; COMMIT sits below a scroll nothing hints at, and no stat says what it does beyond max VITAE. Pin COMMIT above the nav bar and add one line per stat.
Kind: UX
Effort: small
Confidence: 95
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/103-character-points-spent-no-commit.webp

Series: S1. Finding: F09.

- Update (3100a6d): 12 of 24 testers could not find COMMIT (01, 03, 04, 07, 08, 09, 10, 12, 17, 19, 20, 24); 10 say the stats are unexplained. Two believed the point was applied and tried to leave.

## Evidence

- [shot 103](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/103-character-points-spent-no-commit.webp): points 0/1, RESET visible, no COMMIT, about 250 px empty above the nav bar.
- [ux.md 18, 20](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md): tester reported a dead button, then found the scroll.
- One tester so far; pitched on the strength of the picture.

- Update (d5502c6): 22 of 24 testers. The same fault sits on four more screens (F41): reward after a level-up victory, smith exit, shop remove, satchel. Treat as one rule: the button that finishes a screen is always in view.

- Update (2b15864): 23 of 24; one tester carried four unspent points through five levels.

- Update (4dd810e): adjustment A5 for series 2.

- Update (8bb90a7): S2 early: the fixed footer works (0 of 12 changed-half testers hunt for COMMIT, 10 of 12 unchanged do). It clips the last stat row; the real change needs the list to end above the footer.

- Update (75b64d9): S3: fixed footer for all 24, no tester hunts for COMMIT. Still to do: the last stat row is cut and no scroll bar shows.

## The change

```
+--------------------------------+
| POINTS REMAINING          0/1  |
| HEART 7   more MERCY, +6 VITAE |   <- one line per stat (owner writes the true effects)
| BODY  4   harder blows, +12    |
| MIND  5   stronger wards, +6   |
| MAX VITAE              +12     |
|                                |
| [ keep deliberating ] [COMMIT] |   <- pinned above the nav bar
+--------------------------------+
```

The stat lines above are placeholders: the real effect of each stat is the owner's to state.

## Risk

Small. A pinned bar takes about 56 px from a screen that has room.

## Measure

Before and after: time from last point spent to COMMIT tap in log.jsonl, and whether any tester reports a dead or missing button. Tester 01: several minutes, a reload and a wait.

## What would prove it wrong

Other testers commit within seconds and none mention it.
