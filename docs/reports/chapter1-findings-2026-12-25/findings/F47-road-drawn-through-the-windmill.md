# F47: The keep road is drawn through the windmill but does not join it

- Series: S2 (both halves)
- Where: the map west of the windmill; the road to the keep.
- What happens: the line to West Cliff Road passes under the windmill node, so the road looks as if it leaves from there. It leaves from the Gallows Crossroads. A tap on the next node from the windmill answers "This path is sealed". Testers with the key conclude the keep is locked.
- Testers: S2: 7 to 9; S3: 12
- Severity: 3
- Confidence: 90
- Proof: [21 shot 079](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/87a6d8f/docs/reports/chapter1-playtest-2026-12-25/series-2/testers/21-navigation/shots/079-map-zoom-windmill.webp) (opened by the watcher: several road lines cross near the nodes; which node a line joins cannot be told from the picture, which is the problem); the lead's code check in the evidence README (14:30 UTC: the windmill joins only the Gallows Crossroads).
- Update (75b64d9): S3 (road unchanged): the keep road cost 15 to 40 minutes for 03, 07, 09, 12, 14, 16, 19, 21, 23; 20 ended there; 11 and 22 declared themselves stuck there and were sent back by the lead. 07 and 12 say the road looks as if it starts at the windmill.
- Against it: the watcher's picture does not show the windmill itself beyond doubt. The cause is the lead's reading of the code, relayed.
