# F08: Page error on screen change: "play() request was interrupted by a call to pause()"

- Series: S1
- Where: entering and leaving /hazard, and /exploration after it.
- What happens: an unhandled promise rejection (AbortError from audio play) is logged four times in six minutes. No visible effect reported.
- Testers: 1 of 1 read (S1: 01-defender-a).
- Severity: 1
- Confidence: 80 that it fires; 20 that a player notices
- Proof: [log.jsonl](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/8b39208/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/log.jsonl) lines at 06:54:21, 06:55:32, 06:56:55, 06:58:00 UTC (`page-error`).
- Against it: web audio only; a headless browser with no sound. It may still fill an error tracker on a real web build.
