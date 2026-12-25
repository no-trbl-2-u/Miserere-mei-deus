STATUS: WATCHING

# Chapter 1 findings and pitches (2026-12-25)

Watcher output for the Chapter 1 playtest evidence branch `playtest/chapter-1-2026-12-25`
(`docs/reports/chapter1-playtest-2026-12-25/`). Read-only on that branch; this folder is the only place written.
Everything below is series 1 (S1) unless marked.

## State of Chapter 1 today

Series 1 is running: 24 testers, about 100 hand-played fights, one run finished (01, lost on the map after 2.3 hours). Most testers are 3 to 6 stops in. Nobody but 01 has met an elite; nobody has reached the keep or the Saint.

What works: art, writing and cutscenes are praised by nearly everyone. Spare/Finish, the node preview with BACK / TRAVEL HERE, keyword popups, the card zoom and free plays on a bad roll earn praise. The dove button is rated strong by the five who learned it.

What is broken or blocks: the first finished run ended lost on the map (F16). Back and reload can walk past a fight or destroy a reward (F18, F28, web build). Placeholder and developer text shows in the first fight of every run (F23). At level up, 12 testers could not find COMMIT (F09).

The fight is hard to read, in every tester group: hand mis-grabs (19 testers), foe intent without a number (15), unnamed dice (15), TANGLE invisible (10), momentum unexplained (11), deck and fight numbers differ (11).

Difficulty: normal fights carry no danger. About 100 fights, 0 defeats; worst normal fight cost 27% of VITAE, most under 12% (F03). Rose Wrap and Siphon, both in the start deck, win fights by themselves while the player presses END (F34). The only danger seen is one elite at about 80% (F14, one tester). Against the provisional target (each play-built deck type wins 50 to 85%), the first roads sit far above it, but no boss fight exists yet to judge.

Deck families: rewards offer Merciful, Defender and Blood Price only; Elementalist cannot be built on the first roads (F31).

Not ready for outside players today, on clarity and the map, not on difficulty.

## Pitches, ranked (effect against effort)

| Rank | Pitch | Kind | Effort | Conf | Testers (S1) |
|---|---|---|---|---|---|
| 1 | [P06](pitches/P06-remove-placeholder-and-developer-text.md) Replace placeholder and developer text | bug | small | 95 | 12 + 8 |
| 2 | [P02](pitches/P02-level-up-commit-in-view.md) Keep COMMIT on screen at level up | UX | small | 90 | 14 |
| 3 | [P03](pitches/P03-map-shows-where-to-go.md) Make the map say where the quest is and which roads are open | UX | medium | 75 | 12; ended 1 run |
| 4 | [P09](pitches/P09-pick-the-card-you-touch.md) Lift the touched card; always confirm a play | UX | medium | 85 | 19 |
| 5 | [P12](pitches/P12-show-tangle-on-the-board.md) Show TANGLE on the board before a card is staged | UI | small | 80 | 10 |
| 6 | [P08](pitches/P08-name-the-dice-and-mark-a-miss.md) Name each die and mark a miss; say what momentum follows | UI | small | 80 | 15 + 11 |
| 7 | [P05](pitches/P05-dove-button-name-and-confirm.md) Name the dove button and ask before it spends | UX | small | 80 | 11 |
| 8 | [P07](pitches/P07-show-what-the-foe-will-do.md) Number and tap help on the foe's next move | UI | medium | 75 | 15 |
| 9 | [P04](pitches/P04-back-and-reload-keep-the-game-whole.md) Back and reload must not skip a fight or lose a reward | bug | small to medium | 65 | 1 (+1) |
| 10 | [P14](pitches/P14-reward-family-on-the-card.md) Mark each reward card with its family; reword the set header | rewards | small | 70 | 6 (+11) |
| 11 | [P10](pitches/P10-one-number-per-card.md) Same card numbers in deck, reward and fight | UI | small | 70 | 11 |
| 12 | [P11](pitches/P11-show-the-scrap-target.md) Draw the SCRAP target | UI | small | 65 | 8 |
| 13 | [P01](pitches/P01-audio-rejection-not-a-crash.md) Stop calling an interrupted sound a crash | bug | small | 80 | 3 |
| 14 | [P13](pitches/P13-say-what-spare-and-finish-give.md) Say, after the first time, what Spare and Finish gave | clarity | small | 60 | 6 |

P05, P07, P08, P09, P11, P12 touch the fight screen, which is out of bounds for the series adjustments; they are for the owner. No tuning pitch yet: F34 and F03 point at Rose Wrap, Siphon and foe damage, but no tester has reached a boss, so the size of any change cannot be judged.

## Findings

| # | Finding | Sev | Conf | Testers (S1) |
|---|---|---|---|---|
| F01 | Dice unnamed; a miss looks usable | 3 | 90 | 15 |
| F02 | Hand overlap hides text, mis-grabs, plays the wrong card | 3 | 90 | 19 |
| F03 | Normal fights on the first roads carry no danger | 3 | 85 / 55 | 24 / 1 |
| F04 | Reward cards: tiny text, hidden reader, confusing set header | 2 | 80 | 11 |
| F05 | Most first hazards fall just short; failing costs almost nothing | 2 | 60 | 9 (12 of 15 tries short) |
| F06 | Cache choice is blind | 2 | 70 | 3 |
| F07 | Village buttons show no prices | 2 | 70 | 2 |
| F08 | Audio error shown as "previous session crashed" | 3 | 85 | 3 |
| F09 | Level up: COMMIT below the fold, stats unexplained | 3 | 90 | 14 |
| F10 | Map: far nodes silent, no legend, reachable ring faint | 2 | 80 | 12 |
| F11 | WARD turns make long, safe fights | 2 | 55 | 3 |
| F12 | Bought weapon is not equipped, unsaid | 2 | 50 | 1 |
| F13 | Same few foes repeat | 2 | 55 | 3 |
| F14 | Cliff: normal fights cost nothing, the elite about 80% of VITAE | 3 | 45 | 1 |
| F15 | Detail close button sits where END is; turns lost | 3 | 75 | 2 |
| F16 | Run ended lost on the map; boss never reached | 4 | 50 | 1 (+3 on guidance) |
| F17 | Reload in a cutscene or village leaves a dead screen | 3 | 75 | 1 |
| F18 | Back on the encounter screen walks past the fight | 3 | 70 | 1 (+1) |
| F19 | Inventory, deck and labels cut off their text | 3 | 75 | 5 |
| F20 | Foe intent has no number and no tap help | 3 | 85 | 15 (2 disagree) |
| F21 | Dove button spends 4 Conviction on one blind tap | 3 | 85 | 11 (5 like it once learned) |
| F22 | SCRAP target cannot be found | 3 | 75 | 8 |
| F23 | Placeholder and developer text shown to players | 3 | 95 | 12 + 8 |
| F24 | Deck, reward and fight print different card numbers | 2 | 85 | 11 |
| F25 | MOMENTUM BROKEN with no reason | 2 | 80 | 11 |
| F26 | APPLY and the dice strip move; drag target shifts | 2 | 65 | 9 |
| F27 | Icons without words; controls under thumb size | 2-3 | 80 | 6 |
| F28 | Reload or Back destroys reward, hazard, treasure; mid-fight is a free retry | 4 | 70 | 1 |
| F29 | Fight summary play counts wrong | 1 | 50 | 1 |
| F30 | Spare or Finish does not say what either gives | 2 | 85 | 6 |
| F31 | Rewards never offer Elementalist; no family mark on cards | 3 | 85 | 6 |
| F32 | TANGLE blocks free plays, nearly invisible | 3 | 90 | 10 |
| F33 | Staged cards pile over the foe's VITAE and statuses | 2-3 | 90 | 6 |
| F34 | Rose Wrap and Siphon win alone; turns are END | 3 | 65 | 9 |
| F35 | VITAE on the map differs from fight end, unexplained | 2 | 50 | 3 |
| F36 | Input oddities: END ignored once, double taps fall through | 2 | 40 | 4 |

Files: `findings/FNN-*.md`.

## Testers read so far (S1)

| Group | Testers | State at last read |
|---|---|---|
| Deck family | 01 defender-a | finished: stuck on the map, 0 defeats, level 6, 12 fights, 2.3 h; fun 7, clarity 4, difficulty 4 |
| Deck family | 02, 03, 04, 05, 06, 07, 08 | 3 to 6 fights each, all won; 04, 05 met a hazard; 07, 08 found no Elementalist cards |
| Playstyle | 09 cautious, 10 reckless, 11 completionist, 12 rusher, 13 saver, 14 spender | 3 to 6 fights each, all won; 12 lost 27% in one fight; 11 met three hazards |
| Player type | 15 new-to-deckbuilders, 16 skips-text, 17 genre-expert, 18 reads-everything | 3 to 6 fights each, all won; 15, 16, 17 met a hazard (16 cleared it) |
| Screen | 19 small-phone (360x740), 20 readability, 21 navigation, 22 cards-and-shop | 3 to 5 fights each, all won; 19 down to 116 of 158 after four |
| Breaker | 23 reload/back, 24 input | bug hunting; their fight rows are not tuning evidence |

Read in full each check: every tester's ux.md, bugs.md, tuning.md, fights.csv. Screenshots opened so far: 25 by the watcher, 15 more by a Sonnet reader that digests new notes each check (from 09:23 UTC). Tester 01 disclosed a shell loop that only opened map panels to read node names; it chose nothing.

Tuning evidence excluded: tester 23 (voluntary reload restarts, Back) and 24 (input breaking); the lead's scripted warm-up fights (not in any folder). No `scripted` or `tainted` rows so far.

## Evidence commit last read

`3100a6d` (2026-12-25 09:23 UTC).

## Still unknown

Whether the road past the Wreck was open for tester 01 (F16). Elites, the keep, the Saint, defeat and retry for 23 testers: the Saint target (about 70% counting one retry) and the elite target (about a third of VITAE) cannot be judged yet. Whether Elementalist is meant to be closed at the start (F31). How Rose Wrap and Siphon fare against harder foes (F34). Whether Back, reload and the audio error exist on a phone build. Touch feel, sound and phone speed cannot be judged here at all.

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
