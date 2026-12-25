# F15: Closing a help popup sits next to END; a second tap ends the turn

- Series: S1
- Where: fight screen, card, combo and status help popups.
- What happens: a popup closes only on a small X near the END button. A repeated tap there ended the turn by accident (turn 14 of the elite fight).
- Testers: 3 of 24 (S1: + 04).
- Severity: 3
- Confidence: 75
- Proof: [ux.md 25](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e6b7cae/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md); [fights.csv row 10](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/e6b7cae/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/fights.csv).
- Update (097f0a8): picture judged. [09 shot 025](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/09-cautious/shots/025-bug-barnacle-placeholder-text.webp): the round X that closes the card detail sits at the bottom right, exactly where END is when the detail is shut. Tester 19 lost a turn the same way and took 7 ([19 ux.md 11](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/ux.md)).
- Update (7d625a3): 04: the card zoom X ended a turn once.
- Against it: a driver taps blind at coordinates and can double-tap where a person would see the popup gone. Needs a picture and a second tester. The fight screen design is out of bounds for series adjustments.
