# F18: Back on the encounter screen walks past the fight

- Series: S1
- Where: "ENTER COMBAT / WITHDRAW" screen of a battle node (Quay-Crab, Gallows Crossroads).
- What happens: Back returns to the map with the pilgrim standing on the battle node, free to walk on. Coming back later gives no fight; XP stays 0/70. The encounter is spent for nothing: no fight, no reward, no withdraw cost.
- Testers: 1 (S1: 23-breaker-reload), 1 of 1 try.
- Severity: 3 (was 4: the fight can come back; it can still be walked past)
- Confidence: 70 on web; unknown for the Android back button or iOS edge swipe
- Proof: [shot 024](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/024-map-gallows-revisit-no-fight.webp) (level 1, 158/158, standing on the crossroads, roads onward ringed, no fight); [bugs.md B2 and follow-up](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/bugs.md); shots 020 to 022; log.jsonl 08:53 to 08:55 UTC.
- Update (097f0a8): tester 24 reports that a sideways swipe acts as browser Back and drops the opening cutscene, and that six BATTLE nodes "started no fight on arrival" ([24 ux.md 7](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/24-breaker-input/ux.md), [24 bugs.md 1](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/097f0a8/docs/reports/chapter1-playtest-2026-12-25/testers/24-breaker-input/bugs.md)); most likely the same Back path, not checked. Tester 23 adds SKIP dropping a fight (B3), not confirmed by others (see F28).
- Update (3100a6d): tester 23 corrects itself: a later TRAVEL HERE offered the dodged Quay-Crab again, "so the dodge postpones the fight rather than always deleting it".
- Update (d5502c6): Back from mid-fight also leaves to the map; Forward restores ENTER COMBAT with the foe at full VITAE and the player healed: a free retry with no confirm.
- Update (e3080e8): 23, final: a fight skipped with SKIP or Back was offered again later; it postpones.
- Against it: browser Back is not a game control. It matters on phones only if the system back gesture reaches the same route change; not tested here. Also changes tuning evidence: any tester who used Back near a fight has a softer run (none seen so far besides 23, whose rows are for bugs, not tuning).
