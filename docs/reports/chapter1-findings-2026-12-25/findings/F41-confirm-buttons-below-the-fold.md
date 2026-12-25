# F41: The button that finishes a screen sits below the fold on four more screens

- Series: S1
- Where: card reward after a level-up victory (TAKE CARD / TAKE NOTHING); smith exit; shop remove rows under LEAVE; satchel USE / DISCARD under the nav bar.
- What happens: same fault as level up (F09): the action that completes the screen is off screen and nothing says to scroll.
- Testers: 5 of 24 (S1: 03, 07, 19, 22, 23).
- Severity: 2 to 3
- Confidence: 75
- Proof: ux.md of [03](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/03-blood-price-a/ux.md), [19](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/ux.md), [22](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/ux.md); [19 shot 094](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/shots/094-town-bought-blade.webp).
- Against it: the web build's 390 px frame may be shorter than a real phone's usable height. A phone build has to confirm.
