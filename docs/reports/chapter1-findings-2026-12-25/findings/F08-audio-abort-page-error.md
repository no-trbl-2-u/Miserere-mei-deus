# F08: A harmless audio error is reported to the player as "previous session crashed"

- Series: S1
- Where: every screen change with sound (fight, hazard, map); the banner shows on the next load.
- What happens: an unhandled promise rejection (AbortError: "The play() request was interrupted by a call to pause()") is logged about once per scene change. The game keeps running. After a reload the top of the screen says "previous session crashed - view / copy report", and the report page ("The previous chronicle's tear") shows the audio message and raw log lines, with no close button in view.
- Testers: 7 of 24 (S1).
- Severity: 3 (a false crash notice on a healthy session; raw log shown to the player)
- Confidence: 90
- Proof: [shot 105](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/105-character-crash-banner.webp) (banner on a working character screen); [shot 106](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/106-crash-report.webp) (report: UNHANDLED-REJECTION, the play()/pause() text, 40 raw log lines, no close control visible); [bugs.md B1](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/bugs.md); [log.jsonl](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/log.jsonl) `page-error` at 06:54:21, 06:55:32, 06:56:55, 06:58:00, 07:04:18, 07:09:19, 07:09:53, 07:14:48, 07:15:35, 07:21:19 UTC.
- Cause (code): `installWebErrorHandlers` in `axiomancer-mobile/state/logging.ts` sends every `unhandledrejection` to `reportCrash`; the audio play promise is rejected when a track is paused before it starts and nothing catches it.
- Update (3100a6d): two more (17, 24): the false banner again, and an AbortError at each fight start. The report overlay has one close control at the bottom of a long log.
- Update (d5502c6): three more (08, 10, 15). [08 shot 070](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/08-elementalist-b/shots/070-bug-crash-banner.webp). Tester 10: the crash report has no close, and browser Back from it lands on New Game over a running game.
- Update (e3080e8): 05 too; the audio error is in many logs.
- Against it: the play()/pause() rejection is a browser behaviour; the native build plays sound another way and may never raise it. The tester runs headless. Still, any web tester or web demo meets the banner.
