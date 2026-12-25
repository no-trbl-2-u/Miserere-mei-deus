STATUS: WATCHING

# Chapter 1 findings and pitches (2026-12-25)

Watcher output for the Chapter 1 playtest evidence branch `playtest/chapter-1-2026-12-25`
(`docs/reports/chapter1-playtest-2026-12-25/`). Read-only on that branch; this folder is the only place written.

## State of Chapter 1 today

No evidence yet. The evidence branch did not exist at the first check (2026-12-25 05:45 UTC).

## Pitches, ranked

None yet.

## Testers read so far

None.

## Evidence commit last read

None (branch absent).

## Still unknown

Everything.

## How this is kept

- Evidence branch fetched about every 10 minutes; only new commits are read; screenshots are opened, not trusted from notes.
- Findings: `findings/FNN-*.md`. Pitches: `pitches/PNN-*.md`. Sources: `references.md`.
- Single plays by AI testers on a web build: friction and patterns, not win rates; no verdict on touch feel, sound or phone speed.

## Watcher defaults

- Commits and the PR body carry no trailers or emoji (repo rule 2 and its guard hook outrank the session default).
- The PR body fills only the template's summary and change type; it is a report-only draft.
- Waiting: a background poll fetches the evidence branch every 10 minutes. An hourly scheduled task ("Chapter 1 findings watch fallback") also wakes the watching session in case the poll dies.
- The 3-hour stop clock starts at the evidence branch's latest commit; while the branch does not exist the watch keeps waiting.
- Tuning evidence rule (owner, 2026-12-25 06:04 UTC, relayed from the playtest session): bots build and upgrade decks only through play; no preset decks, no dev tools. Tuning findings and pitches here rest only on such runs. Any fight that used a preset or injected deck, a dev screen or a script is excluded from tuning and listed as excluded.
- Tuning targets, as relayed by the playtest session at 06:09 UTC (the owner's short answers were seen here, the questions they answer were not, so these are unconfirmed in this session): about 70% against the Saint counting one retry; every deck type built in play wins 50 to 85%; an elite costs about a third of VITAE but rarely ends the run. Used as provisional yardsticks only. 24 single plays can show something far off a target; they cannot measure these rates.

## Three series (owner, 2026-12-25 06:12 UTC, relayed from the playtest session)

The owner asked the playtest session for two more series after the first, each run with the adjustments this watcher suggests for that series only, reversible, with a morning walk-through. Handoff as proposed by the playtest session and adopted here as the default:

- Evidence README first line `STATUS: SERIES N COMPLETE` ends series N; `STATUS: ALL SERIES COMPLETE` ends the watch. A bare `STATUS: COMPLETE` is read as the end of the last series.
- After series 1 and 2 this folder gets `adjustments/series-<N+1>.md`, first line `STATUS: READY`, even if empty. Each adjustment: number, finding and proof, exact change (file, value before and after), expected effect, how to undo. Each stands alone and reverts with one commit. Each series starts from the unchanged game, so each file lists its whole set.
- The playtest session applies them on a series-only branch, never main. This watcher changes no game code.
- Out of bounds for adjustments (relayed): fight screen and hazard screen designs, secrets, backend, save format.
- Every finding, pitch and count is labelled by series (S1, S2, S3). `series-comparison.md` compares the series; `walkthrough.md` is the morning walk-through, most valuable first.
- Stop clock: 3 hours without a commit inside a series; 8 hours between a `SERIES N COMPLETE` and the next series' first commit (watcher default).
