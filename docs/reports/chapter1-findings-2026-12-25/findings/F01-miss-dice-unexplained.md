# F01: A die that rolled a miss looks like a die, and nothing says it cannot be used

- Series: S1
- Where: fight screen, dice tray.
- What happens: dice showing an empty circle cannot power any card. The only message is "no die matches your hand", shown even with ANY-colour cards (Blow) in hand, so it reads as a colour problem, not a miss. Die colours (red BODY, blue MIND, purple HEART, gold WILD) are also never named on the die.
- Testers: 1 of 1 read (S1: 01-defender-a).
- Severity: 3
- Confidence: 70
- Proof: [shot 023](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/084836e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/023-fight1-turn4-free-plays.webp) (three dimmed blank dice, two Blow in hand, text "no die matches your hand"); [shot 013](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/084836e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/013-fight1-quay-crab-start.webp) (first tray: two faced dice, two blank, no label); [ux.md items 1, 2](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/084836e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md).
- Cause (code/doc): a coloured die has 3 miss faces of 6, the gold die 4 of 6 (docs/game-model.md, Dice, `DEFAULT_DIE_GEAR`). About half the tray is dead on an average roll, so this is seen every turn.
- Against it: the blank dice are dimmed in shot 023, and the line under the hand says "unusable dice are discarded". A human may learn it in two turns. One tester only.
