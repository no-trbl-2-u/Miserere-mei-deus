# F02: Cards overlap in the hand, hide their own text, and the wrong card gets picked up

- Series: S1
- Where: fight screen, hand of 5 or more cards at 390x844.
- What happens: card rules text is cut by the next card ("VULN...", "LEEC...", "Rose W..."). A drag from the middle of a card often lifts its neighbour (Ward for Word, Barnacle for Fever). Tap-to-unstage exists but is never told.
- Testers: 1 of 1 read (S1: 01-defender-a).
- Severity: 3
- Confidence: 60
- Proof: [shot 013](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/084836e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/013-fight1-quay-crab-start.webp) (five cards, three with clipped rules text); [ux.md item 7](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/084836e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md).
- Against it: the mis-grab comes from an emulated touch drag by an AI driver; a real finger may land differently. The clipped text is in the picture and does not depend on the driver.
