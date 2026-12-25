STATUS: WATCHING

# Chapter 1 findings and pitches (2026-12-25)

Watcher output for the Chapter 1 playtest evidence branch `playtest/chapter-1-2026-12-25`
(`docs/reports/chapter1-playtest-2026-12-25/`). Read-only on that branch; this folder is the only place written.
Everything below is series 1 (S1) unless marked.

## State of Chapter 1 today

Series 1 is closing (the owner cut it at about 5.5 hours): 24 testers, about 330 hand-played fights, 1 defeat (retried and won). Ten verdicts so far: fun 5 to 7, clarity 3 to 5, difficulty 2 to 4. Most testers ended at level 5 to 7 after 12 to 16 fights. One accepted the Saint's quest at the keep gate (04, level 9); two more hold the key; eighteen never left quest step 1 and five runs ended stuck there. Nobody fought the Saint.

What works: art, writing and voices; the town hub (inn, shop, forge on one screen, before and after numbers); Spare/Finish; the node preview; free plays on a bad roll; the momentum surge; the dove button once learned.

What is broken or blocks: Barnacles fill the hand without limit: three testers locked (one died, two had to reload), all on the Coralback (F37); it is the only defeat of the series. The questline stops players before the keep: one tester reached the boss door and eighteen never left step 1 (F16, F39). The false crash screen can trap a session (F08). At level up, 22 of 24 could not find COMMIT (F09). The smith's second exit undoes all work (F38). Back, reload and reopen walk past fights, roll back wins and lose rewards (F18, F28, web build). At 360x740 a weapon cannot be equipped (F42). Placeholder and developer text shows in every run (F23).

The fight is hard to read in every group: hand mis-grabs (19), foe intent without a number (15), unnamed dice (15), TANGLE invisible (10), momentum (11).

Difficulty: no danger in normal fights; most cost under 10% of VITAE (F03). Thorns, leech and mercy each win alone (F34). Thirty-two of thirty-seven elite fights cost 12% or less; only the Wrecker and Wreckmaster ever cost (F14). Hazards are the reverse: about 19 of 100 tries cleared; Back Lanes 1 of 21, Clifftop Chapel 0 of 9 (F05). Against the provisional targets (deck types win 50 to 85%; an elite costs a third), fights sit far on the easy side; the Saint is untested.

Not ready for outside players today, on clarity and bugs, not on difficulty.

## Pitches, ranked (effect against effort)

| Rank | Pitch | Kind | Effort | Conf | Testers (S1) |
|---|---|---|---|---|---|
| 3 | [P02](pitches/P02-level-up-commit-in-view.md) Keep the finishing button on screen (level up and four more screens) | UX | small | 95 | 22 |
| 4 | [P06](pitches/P06-remove-placeholder-and-developer-text.md) Replace placeholder and developer text | bug | small | 95 | 12 + 8 + 5 |
| 2 | [P15](pitches/P15-barnacles-cannot-lock-the-hand.md) Barnacles must not be able to fill the whole hand | bug | small | 90 | 3 locked (1 died), 7 piled |
| 5 | [P16](pitches/P16-smith-exit-says-what-it-keeps.md) Make the smith exits say what each keeps | UX | small | 85 | 4 |
| 1 | [P03](pitches/P03-map-shows-where-to-go.md) Make the quest and the map say where to go next | UX | medium | 95 | 18 of 24 never left step 1; 5 runs ended stuck |
| 6 | [P09](pitches/P09-pick-the-card-you-touch.md) Lift the touched card; always confirm a play | UX | medium | 85 | 19 |
| 7 | [P12](pitches/P12-show-tangle-on-the-board.md) Show TANGLE on the board before a card is staged | UI | small | 80 | 10 |
| 8 | [P08](pitches/P08-name-the-dice-and-mark-a-miss.md) Name each die and mark a miss; say what momentum follows | UI | small | 80 | 15 + 11 |
| 9 | [P05](pitches/P05-dove-button-name-and-confirm.md) Name the dove button and ask before it spends | UX | small | 80 | 11 |
| 10 | [P07](pitches/P07-show-what-the-foe-will-do.md) Number and tap help on the foe's next move | UI | medium | 75 | 15 |
| 11 | [P04](pitches/P04-back-and-reload-keep-the-game-whole.md) Back, reload and reopen must not skip a fight or lose a win | bug | small to medium | 70 | 1 (+1) |
| 12 | [P14](pitches/P14-reward-family-on-the-card.md) Mark each reward card with its family; reword the set header | rewards | small | 70 | 6 (+11) |
| 13 | [P10](pitches/P10-one-number-per-card.md) Same card numbers in deck, reward and fight | UI | small | 70 | 12 |
| 14 | [P01](pitches/P01-audio-rejection-not-a-crash.md) Stop calling an interrupted sound a crash | bug | small | 85 | 6 |
| 15 | [P11](pitches/P11-show-the-scrap-target.md) Draw the SCRAP target | UI | small | 65 | 9 |
| 16 | [P17](pitches/P17-teach-the-hazard-before-the-clock.md) Untimed first hazard; say why a die does not fit | UX | medium | 75 | 23; Back Lanes 1 of 17 |
| 17 | [P13](pitches/P13-say-what-spare-and-finish-give.md) Say, after the first time, what Spare and Finish gave | clarity | small | 60 | 9 |

P05, P07, P08, P09, P11, P12 touch the fight screen, which is out of bounds for the series adjustments; they are for the owner. No tuning pitch yet: F03, F14 and F34 say fights are too safe, but no tester has met the Saint, so the size of a change cannot be judged; the series-2 adjustment file will carry the tuning proposal once series 1 is complete.

## Findings

| # | Finding | Sev | Conf | Testers (S1) |
|---|---|---|---|---|
| F01 | Dice unnamed; a miss looks usable | 3 | 90 | 17 |
| F02 | Hand overlap hides text, mis-grabs, plays the wrong card | 3 | 90 | 19 |
| F03 | Normal fights carry no danger | 3 | 85 | 24, about 330 fights, 1 defeat (F37) |
| F04 | Reward cards: tiny text, hidden reader, confusing set header | 2 | 80 | 11 |
| F05 | Hazards mostly fall short (19 of 100 cleared); Back Lanes 1 of 21 | 2-3 | 85 | 24 |
| F06 | Cache choice is blind | 2 | 80 | 11 |
| F07 | Village buttons show no prices | 2 | 70 | 2 |
| F08 | Audio error shown as "previous session crashed"; its report screen traps | 3-4 | 95 | 15; 3 trapped |
| F09 | Level up: COMMIT below the fold, stats unexplained | 3 | 95 | 23 |
| F10 | Map: far nodes silent, no legend, no quest marker | 2 | 80 | 16 |
| F11 | WARD turns make long, safe fights | 2 | 60 | 4 |
| F12 | Bought gear is not equipped, unsaid | 2 | 65 | 4 |
| F13 | Same few foes repeat | 2 | 75 | 10 |
| F14 | Elites cost 12% of VITAE or less in 32 of 37 fights; all won first try | 3 | 90 | 22 |
| F15 | Detail close button sits where END is; turns lost | 3 | 75 | 3 |
| F16 | Questline stops players before the keep: 18 of 24 never left step 1 | 4 | 95 | 18 of 24; 5 ended stuck |
| F17 | Reload in a cutscene, village, quest card or relic drop leaves a dead screen | 3 | 85 | 1 |
| F18 | Back on the encounter screen walks past the fight | 3 | 70 | 1 (+1) |
| F19 | Inventory, deck, shop and labels cut off their text | 3 | 80 | 7 |
| F20 | Foe intent has no number and no tap help | 3 | 85 | 15 (2 disagree) |
| F21 | Dove button spends 4 Conviction on one blind tap | 3 | 85 | 11 (5 like it once learned) |
| F22 | SCRAP target cannot be found | 3 | 75 | 9 |
| F23 | Placeholder and developer text shown to players | 3 | 95 | 12 + 8 + 5 |
| F24 | Deck, reward and fight print different card numbers | 2 | 85 | 12 |
| F25 | MOMENTUM BROKEN with no reason | 2 | 80 | 11 |
| F26 | APPLY and the dice strip move; drag target shifts | 2 | 65 | 12 |
| F27 | Icons without words; controls under thumb size | 2-3 | 80 | 6 |
| F28 | Reload, Back or reopen rolls back wins, rewards, hazards, spending; mid-fight is a free retry | 4 | 80 | 4 |
| F29 | Fight summary play counts wrong | 1 | 50 | 1 |
| F30 | Spare or Finish does not say what either gives | 2 | 85 | 11 |
| F31 | Rewards never offer Elementalist; no family mark on cards | 3 | 85 | 6 |
| F32 | TANGLE and the play cap block cards, nearly invisible | 3 | 90 | 12 |
| F33 | Staged cards pile over the foe's VITAE and statuses | 2-3 | 90 | 6 |
| F34 | Leech, thorns, mercy and Blood for Blood each win alone; turns are END | 3 | 85 | 21 |
| F35 | VITAE on the map or in town differs from fight end, unexplained | 2 | 50 | 4 |
| F36 | Input oddities: END ignored once, double taps fall through | 2 | 40 | 4 |
| F37 | Barnacles fill the hand without limit; three locked, one died | 4 | 95 | 3 (+7 floods) |
| F38 | Smith: "LET THE COALS DIE" undoes all work, reads as leave | 3 | 90 | 5 |
| F39 | Later-step quest cards (bridge, lighthouse, keep gate) offer only LEAVE, no lead | 3 | 90 | 20 |
| F40 | A cleared neighbour travels on one tap | 2-3 | 85 | 11 |
| F41 | Finishing button below the fold on four more screens | 2-3 | 75 | 5 |
| F42 | At 360x740 a bought weapon cannot be equipped | 4 | 90 | 1 of 1 |
| F43 | Small items: one-tap removal, X picker, upgrade picker, shop detail, duplicate quest weapon, wrong victory text | 1-3 | 20-95 | 19 |

Files: `findings/FNN-*.md`.

## Testers read so far (S1)

| Group | Testers | State at last read |
|---|---|---|
| Deck family | 01 defender-a | finished: stuck on the map, 0 defeats, level 6, 12 fights, 2.3 h; fun 7, clarity 4, difficulty 4 |
| Deck family | 02, 03, 04, 05, 06, 07, 08 | level 4 to 9, 10 to 16 fights; 04 at the boss door (step 4); 07 ended stuck (5, 3, 2); the rest on step 1 |
| Playstyle | 09 cautious, 10 reckless, 11 completionist, 12 rusher, 13 saver, 14 spender | level 6 to 7, 12 to 16 fights; 10 holds the key; 12 ended stuck (6, 4, 3); 13 one defeat, rematch won |
| Player type | 15 new-to-deckbuilders, 16 skips-text, 17 genre-expert, 18 reads-everything | level 5 to 7, 10 to 15 fights, all won, all step 1; 15 (6, 3, 3); 16 ended stuck (5, 3, 3); 18 ended stuck (6, 4, 3) |
| Screen | 19 small-phone (360x740), 20 readability, 21 navigation, 22 cards-and-shop | level 5 to 7, 12 to 15 fights, all won; 20 holds the key; 22 on step 2 (7, 5, 3); 19 (6, 4, 3) |
| Breaker | 23 reload/back, 24 input | 23 (6, 5, 2); 24 on step 2; their fight rows are not tuning evidence |

Read in full each check: every tester's ux.md, bugs.md, tuning.md, fights.csv. Screenshots opened so far: 28 by the watcher, 112 more by a Sonnet reader that digests new notes each check (from 09:23 UTC). Tester 01 disclosed a shell loop that only opened map panels to read node names; it chose nothing.

Tuning evidence excluded: tester 23 (voluntary reload restarts, Back) and 24 (input breaking); the lead's scripted warm-up fights (not in any folder). No `scripted` or `tainted` rows so far.

## Evidence commit last read

`2b15864` (2026-12-25 10:50 UTC).

## Still unknown

The keep and the Saint for everyone: the Saint target (about 70% counting one retry) cannot be judged. Everything past the lighthouse: the gate, the keep, the Saint. Whether Read the Wind fails to respond in Back Lanes or is only misread (F05). Whether a forge action costs VITAE (F35). Whether Elementalist is meant to be closed until its relic is found (F31). Whether "The Saint Beneath" is meant to refuse until the keep key (F39). How the thorns, leech and mercy lines fare against the Saint (F34). Whether Back, reload, the audio error and the below-the-fold buttons exist on a phone build. Touch feel, sound and phone speed cannot be judged here at all.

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
- Update (owner, 10:45 UTC, relayed): series 1 is being closed with most testers cut off partway. Series 2 is split: 12 testers on today's game, 12 on the game with `adjustments/series-2.md`, all 24 told how to play. Compare the two halves to judge the adjustments, and S1 with the unchanged half to judge what knowing the game does. Series 3 (the playtest session's suggestion, the owner left its design to that session): all 24 play with only the adjustments that beat the unchanged half; if fewer than 6 testers met the Saint in series 2, reaching and fighting him comes first; this watcher may write a better design into `adjustments/series-3.md` with its reason.
- `adjustments/series-2.md` is drafted (first line `STATUS: DRAFT`) and turns `STATUS: READY` after the last full read of series 1.
- Stop clock: 3 hours without a commit inside a series; 8 hours between a `SERIES N COMPLETE` and the next series' first commit (watcher default).
