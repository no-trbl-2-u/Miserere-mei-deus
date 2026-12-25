# F28: A reload at the wrong moment destroys a reward, a hazard or a treasure; mid-fight it is a free retry

- Series: S1
- Where: victory card reward; hazard intro; treasure choice; mid-fight.
- What happens (tester 23, each 1 of 1 unless noted):
  - Victory screen, "Add a card to your deck": reload goes to the map. XP and shillings kept, the card pick is gone.
  - Hazard intro (The Foothills): reload gives an empty black screen; afterwards the hazard is spent.
  - Treasure choice (The High Pass): reload gives "The hollow is empty. Whatever lay here is gone." Nothing received.
  - Mid-fight (2 of 2): the fight restarts from ENTER COMBAT with the same hand and dice ("The fight begins again. What was done before is undone."). A bad line costs nothing and the deal can be rehearsed.
- Testers: 1 (S1: 23-breaker-reload). See also F17 (cutscene) and F18 (Back).
- Severity: 4 for the lost rewards on web; unknown on phone
- Confidence: 70 on web. On a phone the same paths need the app to be killed and reopened at that moment; not tested.
- Proof: [23 bugs.md B4 to B7](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/bugs.md); shots 030, 032, 035 to 039, 042, 043, 045, 047 to 049 (not yet opened).
- Against it: one tester whose save had already been through Back and reload tricks. Its B3 ("SKIP on an arrival cutscene drops the fight") is NOT confirmed: four other testers pressed SKIP on arrival cutscenes 8 times and reached the fight every time (log.jsonl of 10, 12, 14, 16).
