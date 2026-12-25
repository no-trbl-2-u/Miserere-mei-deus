STATUS: WATCHING

# Chapter 1 findings and pitches (2026-12-25)

Watcher output for the Chapter 1 playtest evidence branch `playtest/chapter-1-2026-12-25`
(`docs/reports/chapter1-playtest-2026-12-25/`). Read-only on that branch; this folder is the only place written.

## State of Chapter 1 today

Series 1 is running. One tester has finished (01-defender-a): level 6, twenty-three stops, twelve fights won, no defeat, and the run ended lost on the map before the keep (F16). Six more have started (02, 06, 08, 19, 22, 23), none past the first stops. The breaker (23) found two navigation bugs at once: Back skips a fight for good (F18) and a reload in a cutscene leaves a dead screen (F17).

Biggest problem so far: the map does not say where the quest leads or which roads are open (F16, F10, pitch P03).

What works: the opening, cutscenes, Spare/Finish, the potion dialog, and the elite (The Wrecker) as a fight with a real choice.

What does not: the difficulty has a cliff. Nine normal fights never cost more than 6 VITAE (F03); the elite then cost 82% (F14). Normal fights against WARD foes are long and safe (F11), drawn from the same four foes (F13). The first four hazards were failed and the fifth cleared once the tester had worked out the rules alone (F05).

Reading the game is the main friction: missed dice (F01), a hand that hides its own text (F02), keywords with no help on rewards (F04), blind cache and village choices (F06, F07), level up with COMMIT off screen (F09), an unequipped purchase (F12). One real bug: a harmless audio error shown as a crash (F08).

All of this is one deck, one playstyle, one road. No tuning conclusion yet.

## Findings so far

| # | Finding | Sev | Conf | Testers |
|---|---|---|---|---|
| F01 | Missed dice are not explained | 3 | 70 | S1: 01 |
| F02 | Hand overlap hides text, mis-grabs | 3 | 60 | S1: 01 |
| F03 | Nine fights, none over 6% VITAE lost | 3 | 55 | S1: 01 |
| F04 | Reward keywords have no help | 2 | 55 | S1: 01 |
| F05 | Hazards failed four times, then cleared: untaught, learnable | 2 | 45 | S1: 01 |
| F06 | Cache choice is blind | 2 | 65 | S1: 01 |
| F07 | Village buttons show no prices | 2 | 65 | S1: 01 |
| F08 | Audio error shown as "previous session crashed" | 3 | 85 | S1: 01 |
| F09 | Level up: COMMIT below the fold, stats unexplained | 3 | 70 | S1: 01 |
| F10 | Map marks reachable nodes too faintly | 2 | 55 | S1: 01, 19 |
| F11 | WARD turns make long, safe fights | 2 | 40 | S1: 01 |
| F12 | Bought weapon is not equipped, unsaid | 2 | 50 | S1: 01 |
| F13 | Same four foes fill nine fights | 2 | 45 | S1: 01 |
| F14 | Cliff: normal fights cost nothing, the elite 82% of VITAE | 3 | 45 | S1: 01 |
| F15 | Help popup close sits next to END | 3 | 45 | S1: 01 |
| F16 | Run ended lost on the map; boss never reached | 4 | 50 | S1: 01 (19 on tracker text) |
| F17 | Reload in a cutscene leaves a dead screen | 3 | 75 | S1: 23 |
| F18 | Back on the encounter screen skips and spends the fight | 4 | 70 | S1: 23 |
| F19 | Inventory and deck cut off what things do | 3 | 75 | S1: 19, 22 |

## Pitches, ranked

| Rank | Pitch | Kind | Effort | Conf | Series |
|---|---|---|---|---|---|
| 1 | [P03](pitches/P03-map-shows-where-to-go.md) Make the map say where the quest is and which roads are open | UX | medium | 55 | S1 |
| 2 | [P01](pitches/P01-audio-rejection-not-a-crash.md) Stop calling an interrupted sound a crash | bug | small | 80 | S1 |
| 3 | [P04](pitches/P04-back-and-reload-keep-the-game-whole.md) Back and reload must not skip a fight or strand a cutscene | bug | small | 65 | S1 |
| 4 | [P02](pitches/P02-level-up-commit-in-view.md) Keep COMMIT on screen when spending a level point | UX | small | 60 | S1 |

Each rests on one tester and a clear picture or log; P03 now has a second tester on part of it. F01, F02, F04, F06, F07 wait for a second tester.

## Testers read so far

| Tester | Group | State at last read |
|---|---|---|
| S1 01-defender-a | deck: Defender | finished: stuck, 0 defeats, level 6, 12 fights, 5 hazards, 2.3 h; fun 7, clarity 4, difficulty 4 (239 shots, 17 opened) |
| S1 02-defender-b | deck: Defender | started |
| S1 06-merciful-b | deck: Merciful | started |
| S1 08-elementalist-b | deck: Elementalist | started |
| S1 19-small-phone | screen: 360x740 | first sheets (2 shots opened) |
| S1 22-cards-and-shop | screen: owned things | first sheets |
| S1 23-breaker-reload | breaker: reload/back | 2 bugs (2 shots opened); its fights are not tuning evidence |

## Evidence commit last read

`b715c81` (2026-12-25 08:53 UTC).

## Still unknown

Whether the road past the Wreck was open for tester 01 (F16). Every deck type but one. Whether a person fails hazards. Whether the elite cost holds for another deck or another line of play. The Saint. Defeat and retry flow.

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
