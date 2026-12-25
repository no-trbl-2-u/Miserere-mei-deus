# F07: Village buttons show no prices; the rest cost appears after the money is spent

- Series: S1
- Where: Walled Manor settlement.
- What happens: REST, SHOP and BLACKSMITH carry no cost. The tester bought two cards and a die hone, reached 0 shillings, then found rest costs 6 and left with a scar (max VITAE 153) unhealed.
- Testers: 2 of 24 (S1: 01, 11).
- Severity: 2
- Confidence: 70
- Proof: [shot 051](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/8b39208/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/051-village-walled-manor.webp) (three buttons, no prices; header shows 15 shillings); [ux.md 14](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/8b39208/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md); [progress.csv row "Walled Manor"](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/8b39208/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/progress.csv).
- Update (3100a6d): second village visit (11): [11 shot 060](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/11-completionist/shots/060-village-manor.webp) shows REST, SHOP, BLACKSMITH with no prices and 18 shillings; 11 also could not afford rest after shopping.
- Against it: one visit teaches it. Money is tight by design (15 shillings after five stops), so the squeeze itself may be wanted; only the hidden price is the flaw.
