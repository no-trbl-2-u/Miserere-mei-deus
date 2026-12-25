# F17: Reloading during a cutscene leaves a dead screen: "Nothing here. The road went on."

- Series: S1
- Where: intro cutscene (page 1 of 9) and the Gallows Crossroads arrival cutscene.
- What happens: after a reload the screen is black with one line of text and nothing to tap. Back shows the map; forward returns to the dead screen; reopening and Continue reaches the map. The rest of the cutscene is lost.
- Testers: 1 (S1: 23-breaker-reload), 2 of 2 tries.
- Severity: 3 (a new player who reloads in the first minute sees a dead game)
- Confidence: 85
- Proof: [shot 009](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/009-bug-reload-intro-stuck.webp) (black screen, the one line, no control); [bugs.md B1](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/bugs.md); log.jsonl 08:50:25 UTC reload.
- Update (3100a6d): same fault in a village: reload gives "No settlement here. Only the road." with no buttons; Back recovers ([23 shot 069](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/3100a6d/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/069-village-after-reload.webp)).
- Update (d5502c6): third place: reload on the River Bridge quest card gives "No one is waiting here." and no buttons ([23 shot 118](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/118-bridge-after-reload.webp)).
- Update (39c81b0): fourth place: a relic drop after reload shows "Nothing is waiting to change hands." and no button ([23 shot 172](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/39c81b0/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/172-reward-relic-after-reload.webp)); the relic was kept.
- Against it: reload is a web act. On a phone the same state needs the app to die mid-cutscene.
