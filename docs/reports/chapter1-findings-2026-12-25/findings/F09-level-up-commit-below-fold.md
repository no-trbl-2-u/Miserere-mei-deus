# F09: Level up: COMMIT is below the fold, and the stats do not say what they do

- Series: S1
- Where: character screen, "The ledger opens" (level 2).
- What happens: after spending the point the screen shows HEART, BODY, MIND, "MAX VITAE +12" and RESET, then empty space down to the nav bar. COMMIT and "keep deliberating" are further down a scroll nothing hints at; the tester first took it for a dead button. The only stated effect of any stat is max VITAE (HEART +6, BODY +12, MIND +6).
- Testers: 14 of 24 (S1: 01, 03, 04, 07, 08, 09, 10, 12, 17, 18, 19, 20, 21, 24).
- Severity: 3
- Confidence: 90
- Proof: [shot 103](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/103-character-points-spent-no-commit.webp) (points 0/1 spent, no commit control on screen, about 250 px of empty space above the nav bar); [ux.md 18, 20](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md); [decisions.md 17](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/decisions.md).
- Update (03d0657): the same fold hides TAKE CARD on the reward screen when a level up is shown above it ([ux.md 21](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/03d0657/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md), shot 133, not yet opened).
- Update (3100a6d): near universal among testers who levelled. COMMIT off screen: 01, 03, 04, 07, 08, 09, 10, 12, 17, 19, 20, 24. Stats unexplained: 04, 07, 08, 09, 10, 17, 18, 19, 20, 21. Testers 03 and 17 believed the point was applied and tried to leave. bugs.md of [12](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/12-rusher/bugs.md), [17](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/17-genre-expert/bugs.md), [24](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/24-breaker-input/bugs.md).
- Against it: the tester found COMMIT after a wait (shot 107), so it is not a blocker. A person scrolls by habit more readily than a driver does.
