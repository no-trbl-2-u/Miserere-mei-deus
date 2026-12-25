STATUS: RUNNING

# Chapter 1 playtest, 2026-12-25

For study only. Do not merge.

- Build commit: `aeb0cd53f5028c7fe33b42984cf945a37a3f9a66` (web export, production profile, no API address or token, Sentry DSN empty, all non-local requests blocked).
- Testers: separate cloud sessions (Agent tool, remote isolation, model sonnet). Brief: `BRIEF.md`. Driver: `tools/`.
- Rules added mid-run by the owner: push after every fight and map stop; no autoplay; no preset decks or dev tools.
- The lead's warm-up fights used a script that chose cards. They are not in any tester folder or CSV and are not evidence.
- A first launch of tester 01 ran inside the lead's container by mistake; it was stopped before playing and its empty folder removed.

- 09:49 UTC: tester 16 stopped early for "session length"; sent back once.
- 09:56 UTC: tester 23 stopped by its own choice; sent back once.
- 10:14 UTC: tester 22 stopped by its own choice; sent back once. The 20 still playing were reminded of the stop conditions.
- 10:15 UTC: tester 15 stopped by its own choice; sent back once.
- 10:17 UTC: tester 19 stopped by its own choice; sent back once.

## Defaults the lead chose

- Screenshots: WebP at 2x, at most 150 KB.
- Each tester stops at 6 hours of play.
- The repository's hook adds `telemetry/` shards to commits; left as is.
- Tester 01 ran alone first and ended stuck (no road to the keep). The driver had no pinch zoom then (drag worked and it used it); pinch was added before testers 02 to 24.
