# F39: The "The Saint Beneath" quest card offers only LEAVE; players cannot tell if they have the quest

- Series: S1
- Where: River Bridge quest card.
- What happens: the card shows a goal and a reward (+20 XP, Scavenger's Coat) and one button, LEAVE. It is not added to Errands. The map tooltip says "take it". Nine testers have seen the card; two could not tell whether it was accepted, four read it as given or as a preview.
- Testers: 4 confused (S1: 11, 18, 21, 22); 6 assumed it was taken.
- Severity: 3 (rated 3 and 4)
- Confidence: 85 that it confuses; 10 that it is a bug
- Proof: [21 shot 112](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/21-navigation/shots/112-quest-saint-beneath.webp) (quest card, reward, only LEAVE); bugs.md of [21](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/21-navigation/bugs.md).
- Update (7d625a3): 11 and 22 the same. [22 shot 135](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/7d625a3/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/shots/135-bridge-pease-quest.webp): the card says "Not while he sits in that house" over the single LEAVE, so it is a refusal in the story's voice, not a bug. The lighthouse card "The Paid Key" does the same to 07 ([07 shot 111](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/7d625a3/docs/reports/chapter1-playtest-2026-12-25/testers/07-elementalist-a/shots/111-quest-lighthouse.webp): "Bring: The Paid Key", only LEAVE). Against: 07 and 15 logged the quest as accepted.
- Against it: if the step is locked until the lighthouse pays the keep key, the card is right to refuse; it only needs to say "Not yet: bring the keep key."
