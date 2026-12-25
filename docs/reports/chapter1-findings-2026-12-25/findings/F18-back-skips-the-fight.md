# F18: Back on the encounter screen skips the fight, and the fight is gone for good

- Series: S1
- Where: "ENTER COMBAT / WITHDRAW" screen of a battle node (Quay-Crab, Gallows Crossroads).
- What happens: Back returns to the map with the pilgrim standing on the battle node, free to walk on. Coming back later gives no fight; XP stays 0/70. The encounter is spent for nothing: no fight, no reward, no withdraw cost.
- Testers: 1 (S1: 23-breaker-reload), 1 of 1 try.
- Severity: 4 as an exploit and as lost content (every fight can be walked past); 2 if Back cannot happen on a phone
- Confidence: 70 on web; unknown for the Android back button or iOS edge swipe
- Proof: [shot 024](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/024-map-gallows-revisit-no-fight.webp) (level 1, 158/158, standing on the crossroads, roads onward ringed, no fight); [bugs.md B2 and follow-up](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/bugs.md); shots 020 to 022; log.jsonl 08:53 to 08:55 UTC.
- Against it: browser Back is not a game control. It matters on phones only if the system back gesture reaches the same route change; not tested here. Also changes tuning evidence: any tester who used Back near a fight has a softer run (none seen so far besides 23, whose rows are for bugs, not tuning).
