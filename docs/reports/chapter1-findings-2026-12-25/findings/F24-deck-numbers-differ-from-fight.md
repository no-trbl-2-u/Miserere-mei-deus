# F24: The Deck screen and the fight print different numbers for the same card

- Series: S1
- Where: Deck list vs card in hand, first fight.
- What happens: Blow "Deal 5 VITAE" in the deck, "DEAL 3" (die) and "Deal 1" (free) in the fight. Word +25% vs 35%. Draw the Fever DEAL 4 vs DEAL 2. Absolve at Dawn RADIANCE 6 on the reward, 5 in the deck. No screen says why.
- Testers: 11 of 24 (S1: 02, 03, 05, 09, 11, 14, 15, 17, 18, 22, 24).
- Severity: 2
- Confidence: 85 that the numbers differ; cause not established (testers guess the weapon's "First DEAL +2" or stat scaling)
- Proof: bugs.md of [11](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/11-completionist/bugs.md), [14](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/14-spender/bugs.md), [15](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/15-new-to-deckbuilders/bugs.md), [18](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/18-reads-everything/bugs.md), [22](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/bugs.md); ux.md of [03](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/03-blood-price-a/ux.md), [09](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/09-cautious/ux.md), [18](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/18-reads-everything/ux.md). No picture opened yet.
- Update (3100a6d): four more (02, 05, 17, 24): MERCY 9 on a reward and 8 in the deck (Grace Called Due); Twin Mending differs between reward and deck; an upgrade reads "DEAL 4 to 6" where the fight deals 2.
- Against it: both numbers may be right for their context (base vs scaled). Then one label fixes it.
