# F10: The map does not mark which nodes can be reached

- Series: S1
- Where: exploration map.
- What happens: the tester tapped node after node to find a road (20+ dead taps by their count); tapping a visited neighbour moves at once with no panel.
- Testers: 2 (S1: 01-defender-a, 19-small-phone).
- Severity: 2
- Confidence: 55 (pictures 235, 239 judged; the log shows repeated failed `tap "BACK"` and node taps on /exploration)
- Proof: [ux.md 19](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md); [log.jsonl](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/log.jsonl) 06:45:47 to 06:46:28 UTC.
- Update (c467e8e): this grew into a run-ending problem: see F16 and pitch P03. Pictures 235 and 239 now judged: reachable nodes are not set apart.
- Update (b715c81): second tester. [19 shot 015](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/shots/015-map-zoomed-out.webp) and [23 shot 024](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/024-map-gallows-revisit-no-fight.webp) show that nodes one step away DO carry a thin gold ring. So reachable nodes are marked, but faintly, at 28x28 px ([19 ux.md 1](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/19-small-phone/ux.md)), against busy art. The finding narrows to: the mark is too weak to read, and far nodes give no reason.
- Against it: a driver taps by text and coordinates; a person sees road lines. The first stop did show one gold-marked node (decisions.md 1). Needs a second tester and a map picture.
