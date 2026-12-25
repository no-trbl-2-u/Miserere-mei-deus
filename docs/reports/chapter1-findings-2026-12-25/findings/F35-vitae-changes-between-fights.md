# F35: VITAE on the map differs from VITAE at fight end, with no word why

- Series: S1
- Where: map header after a fight.
- What happens: a fight ended at 147 and the map shows 134 (21). Another tester is healed to full after some fights and not after others (03; also 01, whose map read 158 after ending fights at 153).
- Testers: 3 of 24 (S1: 01, 03, 21).
- Severity: 2
- Confidence: 50
- Proof: [21 shot 071](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/21-navigation/shots/071-map-after-netmender.webp) (134/158 on the map; the 147 is from the tester's fight row, not in the picture); ux.md of [03](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/03-blood-price-a/ux.md), [21](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/21-navigation/ux.md).
- Against it: Rose Wrap costs VITAE each turn and LEECH heals; an end-of-fight tick may explain it. No one has shown both numbers in pictures yet.
