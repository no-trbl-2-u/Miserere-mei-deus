# F28: A reload at the wrong moment destroys a reward, a hazard or a treasure; mid-fight it is a free retry

- Series: S1
- Where: victory card reward; hazard intro; treasure choice; mid-fight.
- What happens (tester 23, each 1 of 1 unless noted):
  - Victory screen, "Add a card to your deck": reload goes to the map. XP and shillings kept, the card pick is gone.
  - Hazard intro (The Foothills): reload gives an empty black screen; afterwards the hazard is spent.
  - Treasure choice (The High Pass): reload gives "The hollow is empty. Whatever lay here is gone." Nothing received.
  - Mid-fight (2 of 2): the fight restarts from ENTER COMBAT with the same hand and dice ("The fight begins again. What was done before is undone."). A bad line costs nothing and the deal can be rehearsed.
- Testers: 4 (S1: 03, 14, 23, 24).
- Severity: 4 for the lost rewards on web; unknown on phone
- Confidence: 80
- Proof: [23 bugs.md B4 to B7](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/bugs.md); shots 030, 032, 035 to 039, 042, 043, 045, 047 to 049 (not yet opened).
- Update (3100a6d): more from 23: Back on the victory screen also loses the card pick ([23 shot 088](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/088-reward-back.webp), [089](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/089-reward-forward.webp): map, no reward, Forward does not restore it); the treasure card is lost to a reload 2 of 2; a reload after END re-rolled the Coralback opening hand (twice), so a bad deal can be thrown back. Holding up: a bought card survives a shop reload; a blacksmith reload rolls back upgrade and money together; Back then Forward on the treasure neither lost nor doubled the card.
- Update (d5502c6): closing and reopening on the victory screen rolls back the whole win: XP, shillings and the fight ([23 shot 111](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/111-reward-after-reopen.webp): Net-Mender ENTER COMBAT again).
- Update (7d625a3): reload on Spare/Finish throws the won fight away ([23 shot 156](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/7d625a3/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/156-fight-after-reload-on-spare.webp)); Back then Forward in a hazard gives a fresh 60 s; closing mid-fight re-rolls the hand (24).
- Update (2b15864): 14: browser Back in town restored spent shillings ([14 shot 184](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/2b15864/docs/reports/chapter1-playtest-2026-12-25/testers/14-spender/shots/184-town-harness.webp)) and a reload there left "No settlement here" under a crash banner ([14 shot 192](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/2b15864/docs/reports/chapter1-playtest-2026-12-25/testers/14-spender/shots/192-town-after-reload.webp)); 03: a claimed hazard was offered again after an app kill.
- Against it: one tester whose save had already been through Back and reload tricks. Its B3 ("SKIP on an arrival cutscene drops the fight") is NOT confirmed: four other testers pressed SKIP on arrival cutscenes 8 times and reached the fight every time (log.jsonl of 10, 12, 14, 16).
