STATUS: WATCHING

# Chapter 1 findings and pitches (2026-12-25)

Watcher output for the Chapter 1 playtest evidence branch `playtest/chapter-1-2026-12-25`
(`docs/reports/chapter1-playtest-2026-12-25/`). Read-only on that branch; this folder is the only place written.

## State of Chapter 1 today

Series 1 is running. One tester (01-defender-a) is seventeen stops in, level 4, at Cliff Crossroads; nine fights won, VITAE never under 91%. The opening works: cutscenes and the Spare/Finish moment are praised, and both Quay-Crab fights were won with no danger. Friction so far is all on reading the fight: missed dice are not explained (F01), the hand hides its own card text and mis-grabs (F02), and reward cards show keywords with no help (F04). Both first hazards were failed, but an AI driver against a 60 s clock proves little (F05). The cache and the village hide what a choice costs or gives (F06, F07). A harmless web audio error is shown as a crash on reload (F08), and level up hides COMMIT (F09). Fights against WARD foes run long and safe (F11). Too early for any tuning view: one deck, one playstyle.

## Findings so far

| # | Finding | Sev | Conf | Testers |
|---|---|---|---|---|
| F01 | Missed dice are not explained | 3 | 70 | S1: 01 |
| F02 | Hand overlap hides text, mis-grabs | 3 | 60 | S1: 01 |
| F03 | Nine fights, none over 6% VITAE lost | 3 | 55 | S1: 01 |
| F04 | Reward keywords have no help | 2 | 55 | S1: 01 |
| F05 | Hazards failed under the clock (3 of 3) | 2 | 35 | S1: 01 |
| F06 | Cache choice is blind | 2 | 65 | S1: 01 |
| F07 | Village buttons show no prices | 2 | 65 | S1: 01 |
| F08 | Audio error shown as "previous session crashed" | 3 | 85 | S1: 01 |
| F09 | Level up: COMMIT below the fold, stats unexplained | 3 | 70 | S1: 01 |
| F10 | Map does not mark reachable nodes | 2 | 35 | S1: 01 |
| F11 | WARD turns make long, safe fights | 2 | 40 | S1: 01 |
| F12 | Bought weapon is not equipped, unsaid | 2 | 50 | S1: 01 |
| F13 | Same four foes fill nine fights | 2 | 45 | S1: 01 |

## Pitches, ranked

| Rank | Pitch | Kind | Effort | Conf | Series |
|---|---|---|---|---|---|
| 1 | [P01](pitches/P01-audio-rejection-not-a-crash.md) Stop calling an interrupted sound a crash | bug | small | 80 | S1 |
| 2 | [P02](pitches/P02-level-up-commit-in-view.md) Keep COMMIT on screen when spending a level point | UX | small | 60 | S1 |

Both rest on one tester and one clear picture each. F01, F02, F04, F06, F07 wait for a second tester.

## Testers read so far

S1: 01-defender-a (5 fights, 2 hazards, cache, village, level 2; 107 shots, 11 opened).

## Evidence commit last read

`fcfbe55` (2026-12-25 07:59 UTC).

## Still unknown

Everything past the second fight: elites, hazards, shop, rest, the Saint, every deck type but one, and whether VITAE refills between fights.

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
