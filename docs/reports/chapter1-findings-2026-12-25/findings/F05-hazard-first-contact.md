# F05: First hazards are failed: new rules under a 60 second clock, and bad cards lock in

- Series: S1
- Where: River Meadow and Manor Road hazards (first two hazards on the road).
- What happens: the intro card gives three lines of rules, then FACE IT starts a 60 s clock on a screen never seen before (two meters, APPLY per card, dice). Both ended "Fell short" (55%, 46%). On the second, APPLY locked cards whose free value is negative; they cannot be taken back. Failing still pays XP and a Greater Healing Potion, and costs 3-5 VITAE plus a scar (-5 max VITAE until rest).
- Testers: 1 of 1 read (S1: 01-defender-a).
- Severity: 2
- Confidence: 30
- Proof: [shot 041](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/8b39208/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/041-hazard-river-meadow-intro.webp) (intro: goal, time, three rule lines); [shot 047](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/8b39208/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/047-hazard-manor-road-result.webp) (46%, gains and losses); [ux.md 9, 10, 12](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/8b39208/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md); [decisions.md 7, 9](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/8b39208/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/decisions.md).
- Against it: strongly. An AI tester spends seconds per action, so a 60 s clock measures the driver, not the player; the tester says so. The intro is untimed and does state the rules. The failure cost is small. Treat the fail rate as unknown; the negative-card lock and the 24 px APPLY target are the parts a human would also meet.
- Note: the hazard screen design is out of bounds for series adjustments.
