# F26: APPLY moves between turns and shares its spot with the momentum help

- Series: S1
- Where: fight screen, the strip between foe and dice.
- What happens: APPLY sits anywhere from y 343 to 460 depending on state; when nothing is staged the same spot opens the MOMENTUM help. Taps meant for APPLY opened the help (20: twice). For 04 APPLY is drawn behind the hint line.
- Testers: 12 of 24 (S1: + 03, 10).
- Severity: 2
- Confidence: 65
- Proof: ux.md of [01](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md), [04](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/04-blood-price-b/ux.md), [20](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/ux.md), [22](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/ux.md).
- Update (3100a6d): banked dice add a second row and the whole strip jumps: dice move, APPLY rises, and the drop zone for drag-to-play moves to the top so drags that worked before do nothing (02, 04, 08, 09, 14, 19). [08 shot 038](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/08-elementalist-b/shots/038-bug-banked-dice-overlap.webp) shows two dice rows crowding the wheel and the foe (the wheel is faint behind the crab, not covered). Tester 04's "APPLY hidden behind the art" picture shows a TANGLE banner where APPLY would be (F32), not art over a button.
- Update (d5502c6): 20: a tap at the APPLY spot opened MOMENTUM help because the strip had moved; 15: banked dice wrap onto a second row over the board.
- Update (e3080e8): 03: with a two-row dice tray, cards could only be staged above a certain height ([03 shot 130](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e3080e8/docs/reports/chapter1-playtest-2026-12-25/testers/03-blood-price-a/shots/130-fight10-cards-stuck.webp): two dice rows above the hand).
- Against it: a driver taps remembered coordinates; a person taps what they see. The moving strip is real, the mis-tap mostly a driver effect.
