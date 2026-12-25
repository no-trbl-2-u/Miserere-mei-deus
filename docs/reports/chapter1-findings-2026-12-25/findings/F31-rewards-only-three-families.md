# F31: Rewards never offer Elementalist cards, and nothing says which family a card is

- Series: S1
- Where: card reward after a fight; cache; shop.
- What happens: every reward is headed "Merciful set, 1 of 5: one card from Merciful." Offers come from Merciful, Defender and Blood Price. The two Elementalist testers saw no Elementalist card in their first 4 and 5 rewards (12+ offers); tester 08's deck was still the starting 10 after five rewards. Cards carry no family mark (03, 06), so even the Defender and Blood Price testers pick by guess.
- Testers: 6 of 24 (S1: 03, 04, 06, 07, 08, 18).
- Severity: 3 for the test itself: "every deck type built in play" cannot be judged if one type cannot be built on the first roads.
- Confidence: 85
- Cause (doc): rewards draw from the character's two starting lanes plus the lane of each worn relic; a worn lane relic guarantees one slot of its lane (docs/game-model.md, Rewards, `rewardPoolFor`, `rewardLaneSlots`). The run starts with the Suppliant's Ring (Merciful) worn. A lane with no worn relic and not a starting lane is never offered. So Elementalist opens only after an Elementalist relic is found and worn.
- Proof: ux.md and decisions.md of [04](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/04-blood-price-b/ux.md), [07](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/07-elementalist-a/ux.md), [08](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/08-elementalist-b/ux.md); [20 shot 046](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/20-readability/shots/046-reward1-reader-shieldbash.webp) (header "Merciful set, 1 of 5" over a Merciful, a Defender and a third card).
- Against it: this may be the design: the worn relic steers the deck. Then the test personas "aim for Elementalist" were given a goal the opening does not allow, and the report should compare the decks the game does hand out, not four families.
