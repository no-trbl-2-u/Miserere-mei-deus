# F49: Letting go of a card plays it at once, with no APPLY

- Series: S3 (both halves); first counted in S3, seen as slips in S1 and S2 under F02
- Where: the fight screen, any card with a FREE line or no usable die.
- What happens: a card released above the hand, or released with no die that fits, plays its FREE line at once. A slip spends the card and sometimes a die. Testers ask for "never play a card on drag release".
- Testers: 22 of 24 in S3 (all but 03 and 08), by keyword search and reading of the hits by the digest; 5 name it in their top three (01, 11, 17, 24, 03 as "unstage").
- Severity: 3
- Confidence: 85 (a web build with a mouse; touch may differ)
- Proof: [01](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/01-defender-a/verdict.md), [17](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/17-genre-expert/verdict.md), [24](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/24-breaker-input/verdict.md), [10](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/10-reckless/ux.md), [19](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/75b64d9/docs/reports/chapter1-playtest-2026-12-25/series-3/testers/19-small-phone/ux.md).
- Against it: AI testers drag with a script, which slips more than a thumb. No picture can show a release. Same root as F02; kept apart because the fix differs (confirm a play, not only lift the card).
