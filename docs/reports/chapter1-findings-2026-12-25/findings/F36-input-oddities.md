# F36: Input oddities: END ignored once, double taps fall through, a die that does not attach

- Series: S1
- Where: fight screen; encounter screen.
- What happens: the first tap on END does nothing during an animation and the second ends the turn (14, 24). A double tap on WITHDRAW opens Inventory from the tab beneath; a double tap on ENTER COMBAT opens a card inspector (24). A die dragged onto a staged card sometimes does not attach, or dims with no effect and the card then plays free (04, 07, 24: 3 of about 15 drags).
- Testers: 4 of 24 (S1: 04, 07, 14, 24).
- Severity: 2
- Confidence: 40
- Proof: bugs.md of [07](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/07-elementalist-a/bugs.md), [14](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/14-spender/bugs.md), [24](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/24-breaker-input/bugs.md).
- Update (d5502c6): 23: a double tap on "Choose this" selects the card behind; 16: short drags ignored for one turn; 22: after a Momentum Surge cards would not lift (8 tries); 10: the map avatar faded and nodes were dead until reload. All may be the driver.
- Update (7d625a3): see F43 for the failed die drop (07, 24, 05).
- Against it: all of these can come from driver timing; the testers say so. Touch feel cannot be judged on this rig.
