STATUS: WATCHING

# Chapter 1 findings and pitches (2026-12-25)

Watcher output for the Chapter 1 playtest evidence branch `playtest/chapter-1-2026-12-25`
(`docs/reports/chapter1-playtest-2026-12-25/`). Read-only on that branch; this folder is the only place written.
Everything below is series 1 (S1) unless marked.

## State of Chapter 1 today

Series 1 is running: 24 testers, one finished (01, lost on the map after 2.3 hours), 23 in their first two or three stops.

What works: art, writing and cutscenes are praised by nearly everyone. Spare/Finish, the node preview with BACK / TRAVEL HERE, keyword and status popups, the card zoom with free and die values, and free plays on a bad roll all earn praise. The one elite seen was a good fight.

What is broken or blocks: the first finished run ended lost on the map (F16). Back and reload can skip a fight for good or destroy a reward (F18, F28, web build). Placeholder and developer text shows in the first fight of every run (F23).

The first fight is hard to read, in every tester group: the foe's intent has no number (13 testers), dice are unnamed and misses look usable (11), the hand hides its cards and mis-grabs (11), the dove button spends Conviction on one blind tap (7), the deck and the fight print different numbers (7).

Difficulty: the opening cannot be lost. 33 first fights, 33 wins, at most 10 of 158 VITAE lost, reckless and cautious alike (F03). The only danger seen is one elite at 82% of VITAE (F14, one tester). No tuning change is pitched yet: too few fights past the opening.

Not ready for outside players today, on clarity and the map, not on difficulty.

## Pitches, ranked (effect against effort)

| Rank | Pitch | Kind | Effort | Conf | Testers (S1) |
|---|---|---|---|---|---|
| 1 | [P06](pitches/P06-remove-placeholder-and-developer-text.md) Replace placeholder and developer text | bug | small | 95 | 8 + 5 |
| 2 | [P03](pitches/P03-map-shows-where-to-go.md) Make the map say where the quest is and which roads are open | UX | medium | 75 | 10; ended 1 run |
| 3 | [P05](pitches/P05-dove-button-name-and-confirm.md) Name the dove button and ask before it spends | UX | small | 80 | 7 + 2 |
| 4 | [P08](pitches/P08-name-the-dice-and-mark-a-miss.md) Name each die and mark a miss | UI | small | 80 | 11 |
| 5 | [P07](pitches/P07-show-what-the-foe-will-do.md) Number and tap help on the foe's next move | UI | medium | 75 | 13 |
| 6 | [P09](pitches/P09-pick-the-card-you-touch.md) Lift the touched card; always confirm a play | UX | medium | 75 | 11 |
| 7 | [P04](pitches/P04-back-and-reload-keep-the-game-whole.md) Back and reload must not skip a fight or lose a reward | bug | small to medium | 65 | 1 (+1) |
| 8 | [P10](pitches/P10-one-number-per-card.md) Same card numbers in deck and fight | UI | small | 70 | 7 |
| 9 | [P01](pitches/P01-audio-rejection-not-a-crash.md) Stop calling an interrupted sound a crash | bug | small | 80 | 1 |
| 10 | [P11](pitches/P11-show-the-scrap-target.md) Draw the SCRAP target | UI | small | 60 | 5 |
| 11 | [P02](pitches/P02-level-up-commit-in-view.md) Keep COMMIT on screen at level up | UX | small | 60 | 1 |

P05, P07, P08, P09, P11 touch the fight screen, which is out of bounds for the series adjustments; they are for the owner.

## Findings

| # | Finding | Sev | Conf | Testers (S1) |
|---|---|---|---|---|
| F01 | Dice unnamed; a miss looks usable | 3 | 90 | 11 |
| F02 | Hand overlap hides text, mis-grabs, plays the wrong card | 3 | 85 | 11 |
| F03 | The opening cannot be lost; nine fights with no danger | 3 | 80 / 55 | 23 / 1 |
| F04 | Reward cards: tiny text, hidden reader, confusing set header | 2 | 80 | 7 |
| F05 | Hazards failed four times, then cleared: untaught, learnable | 2 | 45 | 1 (+1 on the clock) |
| F06 | Cache choice is blind | 2 | 65 | 1 |
| F07 | Village buttons show no prices | 2 | 65 | 1 |
| F08 | Audio error shown as "previous session crashed" | 3 | 85 | 1 |
| F09 | Level up: COMMIT below the fold, stats unexplained | 3 | 70 | 1 |
| F10 | Map: far nodes silent, no legend, reachable ring faint | 2 | 80 | 10 |
| F11 | WARD turns make long, safe fights | 2 | 40 | 1 |
| F12 | Bought weapon is not equipped, unsaid | 2 | 50 | 1 |
| F13 | Same four foes fill nine fights | 2 | 45 | 1 |
| F14 | Cliff: normal fights cost nothing, the elite 82% of VITAE | 3 | 45 | 1 |
| F15 | Detail close button sits where END is; turns lost | 3 | 75 | 2 |
| F16 | Run ended lost on the map; boss never reached | 4 | 50 | 1 (+2 on guidance) |
| F17 | Reload in a cutscene leaves a dead screen | 3 | 75 | 1 |
| F18 | Back on the encounter screen skips and spends the fight | 4 | 70 | 1 (+1) |
| F19 | Inventory, deck and labels cut off their text | 3 | 75 | 5 |
| F20 | Foe intent has no number and no tap help | 3 | 85 | 13 |
| F21 | Dove button spends 4 Conviction on one blind tap | 3 | 85 | 7 (+2) |
| F22 | SCRAP target cannot be found | 3 | 70 | 5 |
| F23 | Placeholder and developer text shown to players | 3 | 95 | 8 + 5 |
| F24 | Deck and fight print different card numbers | 2 | 85 | 7 |
| F25 | MOMENTUM BROKEN with no reason | 2 | 75 | 7 |
| F26 | APPLY moves and shares its spot with momentum help | 2 | 55 | 4 |
| F27 | Icons without words; controls under thumb size | 2-3 | 80 | 5 |
| F28 | Reload destroys reward, hazard, treasure; mid-fight is a free retry | 4 | 70 | 1 |
| F29 | Fight summary play counts wrong | 1 | 50 | 1 |

Files: `findings/FNN-*.md`.

## Testers read so far (S1)

| Group | Testers | State at last read |
|---|---|---|
| Deck family | 01 defender-a | finished: stuck on the map, 0 defeats, level 6, 12 fights, 2.3 h; fun 7, clarity 4, difficulty 4 |
| Deck family | 02, 03, 04, 05, 06, 07, 08 | 1 to 2 fights each, all won |
| Playstyle | 09 cautious, 10 reckless, 11 completionist, 12 rusher, 13 saver, 14 spender | 1 to 2 fights each, all won |
| Player type | 15 new-to-deckbuilders, 16 skips-text, 17 genre-expert, 18 reads-everything | 1 to 2 fights each, all won |
| Screen | 19 small-phone (360x740), 20 readability, 21 navigation, 22 cards-and-shop | 1 to 2 fights each, all won |
| Breaker | 23 reload/back, 24 input | bug hunting; their fight rows are not tuning evidence |

Read in full each check: every tester's ux.md, bugs.md, tuning.md, fights.csv. Screenshots opened so far: 25. Tester 01 disclosed a shell loop that only opened map panels to read node names; it chose nothing.

Tuning evidence excluded: tester 23 (voluntary reload restarts, Back) and 24 (input breaking); the lead's scripted warm-up fights (not in any folder). No `scripted` or `tainted` rows so far.

## Evidence commit last read

`097f0a8` (2026-12-25 09:03 UTC).

## Still unknown

Whether the road past the Wreck was open for tester 01 (F16). Anything past the third stop for 23 testers: villages, hazards for people other than 01, elites, the keep, the Saint, defeat and retry. Every deck family beyond its first reward. Whether Back, reload and the audio error exist on a phone build. Touch feel, sound and phone speed cannot be judged here at all.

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
