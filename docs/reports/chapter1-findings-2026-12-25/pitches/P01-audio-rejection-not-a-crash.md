Title: Stop calling an interrupted sound a crash
Summary: On the web build every scene change logs an audio "play() was interrupted by pause()" rejection, and the next load tells the player the previous session crashed. Catch the audio promise and keep expected rejections out of the crash report.
Kind: bug
Effort: small
Confidence: 90
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/105-character-crash-banner.webp

Series: S1. Finding: F08.

## Evidence

- [shot 105](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/105-character-crash-banner.webp): "previous session crashed - view / copy report" above a healthy character screen.
- [shot 106](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/106-crash-report.webp): the report is the audio message plus raw log lines; no close control in view.
- [log.jsonl](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/0f07d0c/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/log.jsonl): ten `page-error` AbortErrors in 27 minutes, one per scene change.
- Cause: `installWebErrorHandlers` (`axiomancer-mobile/state/logging.ts`) reports every `unhandledrejection` as a crash.

- Update (d5502c6): 6 testers now. The report overlay has no close for 10, and Back from it lands on New Game over a running game.

- Update (39c81b0): 13 testers; and the report screen has no working way back (05, 18), so the false alarm can end a session.

## The change

1. Where the web audio starts a track, catch the play promise and ignore `AbortError`.
2. In the web handler, do not file `AbortError` rejections as crashes (log them at info).
3. Give the report page a visible close control at the top.

```
before:  [! previous session crashed - view / copy report      x]
after:   (no banner unless a real error ended the session)
```

## Risk

Filtering too widely could hide a real audio failure. Filter by error name `AbortError` only.

## Measure

Before and after, one tester session of 10 scene changes plus a reload: count `page-error` lines in log.jsonl and whether the banner shows. Target: 0 and no.

## What would prove it wrong

The banner or the rejection does not appear on the phone build and no web build will ever be shown to players. Then it is a test-rig nuisance only (it still pollutes tester logs).
