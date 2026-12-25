STATUS: COMPLETE

# Chapter 1 findings and pitches (2026-12-25)

Watcher output for the Chapter 1 playtest evidence branch `playtest/chapter-1-2026-12-25`
(`docs/reports/chapter1-playtest-2026-12-25/`). Read-only on that branch; this folder is the only place written.
Counts are labelled by series: S1, S2, S3.

## 1. State of Chapter 1 today

Three series are read in full (evidence `75b64d9`). S1: 24 AI testers, untold, today's game. S2: 24 told how to play, half with five adjustments. S3: 24 with six fixes, half also with two danger changes. Single runs on a web build: patterns, not win rates.

Finished the chapter: S1 0 of 24; S2 20; S3 22. Scores barely moved: fun 6 to 7, clarity 4 to 5, difficulty 3.

What works: art, writing and voices; the town; Spare and Finish; building a thorns, leech or MERCY deck; the Saint as a set piece.

What is broken, in order:
- Finding the way (F16, F39, F47, F45). Top-three complaint of 19, 22 and 23 testers. With the route written into the quest, players still lose 15 to 40 minutes at the keep road.
- No danger (F03, F14, F34). About 1,160 fights, 9 defeats: 6 by a hand of Barnacles, 3 by a hidden 60-round limit (F48). With Barnacles capped, 33 of 34 beat the Saint first try. Elites cost 1 to 2% of VITAE.
- Fight input (F02, F49): a card plays on release; 22 of 24 in S3.
- Hazards (F05, F50): about 1 try in 6 cleared, even with the rules.
- Fixed in test, not in the game: Barnacle lock (F37), COMMIT off screen (F09), dead end at step 1.
- Placeholder text, false crash screen, Back, reload and smith exit losing progress (F23, F08, F28, F38).

Ready for outside players? No. An untold player does not leave the first quest step (S1), and a told one finds no danger. After the first five changes in section 2: yes for a friendly test of finding and feel; not for a test of difficulty.

## Pitches, ranked (effect against effort)

| Rank | Pitch | Kind | Effort | Conf | Testers (S1 unless marked) |
|---|---|---|---|---|---|
| 3 | [P02](pitches/P02-level-up-commit-in-view.md) Keep the finishing button on screen (level up and four more screens) | UX | small | 95 | 22 |
| 4 | [P06](pitches/P06-remove-placeholder-and-developer-text.md) Replace placeholder and developer text | bug | small | 95 | 12 + 8 + 5 |
| 2 | [P15](pitches/P15-barnacles-cannot-lock-the-hand.md) Barnacles must not be able to fill the whole hand | bug | small | 95 | 5 locked: all 3 defeats, both boss fights |
| 5 | [P16](pitches/P16-smith-exit-says-what-it-keeps.md) Make the smith exits say what each keeps | UX | small | 85 | 4 |
| 1 | [P03](pitches/P03-map-shows-where-to-go.md) Make the quest and the map say where to go next | UX | medium | 95 | 19 of 24 name it; 18 never left step 1 |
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
| 18 | [P18](pitches/P18-show-the-round-limit.md) Say when a long fight is about to end, and why it ended | UX | small | 80 | S3: 1, three tries |

P05, P07, P08, P09, P11, P12 touch the fight screen, which is out of bounds for the series adjustments; they are for the owner. No tuning pitch yet: F03, F14 and F34 say fights are too safe, but no tester has met the Saint, so the size of a change cannot be judged; the series-2 adjustment file will carry the tuning proposal once series 1 is complete.

## 2. The ten best UI and UX changes (effect against effort)

| # | Change | Effort | Proof | Conf |
|---|---|---|---|---|
| 1 | Mark the quest target on the map; light the nodes one road away; tap a walked node to walk there (P03) | medium | top three of 19, 22, 23 testers | 95 |
| 2 | Redraw the keep road so it does not pass under the windmill (F47) | small | S3: 12 testers, 15 to 40 minutes each | 85 |
| 3 | Cap Barnacles at 3 in hand and print their rule on the card face (P15) | small | 6 defeats before, none after | 95 |
| 4 | COMMIT in a fixed footer at level up; stop the last stat row being cut (P02) | small | hunting: 23, 10, then 0 | 95 |
| 5 | Never play a card on release; lift the touched card (P09, F49) | medium | S3: 22 of 24 | 85 |
| 6 | Show the chapter-complete screen at the last turn-in, not after MOVE (F45) | small | 2 of 22 finishers saw it | 85 |
| 7 | Show the round count late in a long fight; name the cause on Defeat (P18) | small | 3 defeats at full VITAE | 80 |
| 8 | Hazards: first one untimed, a staged card can be taken back, the result says which meter fell short (P17, F50) | medium | about 1 in 6 cleared | 75 |
| 9 | Replace placeholder and developer text; stop the false crash screen (P06, P01) | small | S1: 12 and 6 testers | 90 |
| 10 | Smith exits say what they keep; Back and reload never lose a win (P16, P04) | small to medium | S1 and S2: 4 and 2 | 75 |

Next in line: keep the "no road from here" tip on screen and off the quest line (K5); name the dice and mark a miss (P08); number the foe's next move (P07). Changes 5, 7 and 8 touch the fight and hazard screens, which are the owner's designs.

## 3. Tuning: strategy and order

Yardsticks, as relayed and unconfirmed here: Saint about 70% counting one retry; play-built decks win 50 to 85%; an elite costs about a third of VITAE.

| Step | Do | Measure | Seen so far |
|---|---|---|---|
| 0 | Ship the Barnacle cap and the round-limit notice first | nothing yet | they change every number below |
| 1 | Give the Saint danger from his own side: his hits, his clock, what his Barnacles do at 3 | first-try wins; VITAE left; rounds; by deck family | 33 of 34 first try with the cap; winners keep about 80% of VITAE |
| 2 | Then the three engines, one at a time: stacked VULNERABLE (803% seen), THORNS with it, LEECH with no cap | largest stack; share of damage done with no input; rounds | fading THORNS and shorter LEECH added length, no danger (S3) |
| 3 | Elites: a lever larger than +2 levels | % of VITAE lost per elite; defeats and retries | 1 to 2.5% median in every arm; +2 levels did nothing (S2) |
| 4 | Slow decks: a healing deck must be able to win or lose inside the limit | rounds; stalls | 2 testers stalled the Saint (F46) |
| 5 | The boss reward: 1,280 XP, level 8 to 15 | level at the start of chapter 2 | every winner (F44) |
| 6 | Hazards, apart from fights, after change 8 above | cleared of tried, by route | about 1 in 6 |

By deck (S3, one or two runs each, too few to trust): Blood Price bursts end the Saint in 6 to 11 rounds; Defender thorns win slowly at full VITAE; Merciful wins by MERCY bursts; Elementalist was the only family pushed near death (07: 230 to 4). By playstyle: the saver (10 cards, no burst) is the only one who lost; the rusher and the reckless won at level 7 to 9.

Missing data: human hands on a phone; more than two runs per deck family; any defeat or retry at an elite; the Saint with the cap and real danger; touch, sound and phone speed; whether D1 alone matters.

## 4. Where testers disagree, and questions for the owner

Disagree:
- Difficulty: 13 rates the Saint 9; 07 calls him "tense and fair" at 4 VITAE left; 20 others say he never threatened.
- Barnacles: "boring" dead turns (03, 07, 08) against "his only pressure" (02).
- Engines: "satisfying to build" (11) against "cap or decay" (02, 09, 12, 14, 17, 19).
- Length: the danger half calls fights long; the other half does not.
- "HONE reads as DONE" (22, severity 4): the picture reads HONE to the digest.

Only the owner can answer:
1. Where should the Saint's danger come from, now that the cap removes the only thing that beat anyone?
2. Is defeat at round 60 meant, or a safety net that players should never see?
3. Should the chapter end at the bridge turn-in, or after MOVE?
4. Is the keep road meant to start at the Gallows Crossroads?
5. Are the yardsticks right (70%, 50 to 85%, a third)?
6. Is 1,280 XP for the Saint meant?
7. Is Elementalist meant to stay closed until its relic is found (F31)?
8. The quest lines used in the tests are test wording. Keep, or rewrite?

## Findings

| # | Finding | Sev | Conf | Testers (S1) |
|---|---|---|---|---|
| F01 | Dice unnamed; a miss looks usable | 3 | 90 | 17 |
| F02 | Hand overlap hides text, mis-grabs, plays the wrong card | 3 | 90 | 19 |
| F03 | Normal fights carry no danger | 3 | 85 | 24; about 330 fights, 3 defeats (all F37) |
| F04 | Reward cards: tiny text, hidden reader, confusing set header | 2 | 80 | 11 |
| F05 | Hazards mostly fall short (21 of 110 cleared); Chapel 0 of 15, Back Lanes 1 of 21 | 2-3 | 85 | 24 |
| F06 | Cache choice is blind | 2 | 80 | 11 |
| F07 | Village buttons show no prices | 2 | 70 | 2 |
| F08 | Audio error shown as "previous session crashed"; its report screen traps | 3-4 | 95 | 15; 3 trapped |
| F09 | Level up: COMMIT below the fold, stats unexplained | 3 | 95 | 23 |
| F10 | Map: far nodes silent, no legend, no quest marker | 2 | 80 | 16 |
| F11 | WARD turns make long, safe fights | 2 | 60 | 4 |
| F12 | Bought gear is not equipped, unsaid | 2 | 65 | 4 |
| F13 | Same few foes repeat | 2 | 75 | 10 |
| F14 | Elites cost 12% of VITAE or less in most of 42 fights; all won first try | 3 | 90 | 23 |
| F15 | Detail close button sits where END is; turns lost | 3 | 75 | 3 |
| F16 | Questline stops players before the keep: 18 of 24 never left step 1 | 4 | 95 | 18 of 24; 19 name it |
| F17 | Reload in a cutscene, village, quest card or relic drop leaves a dead screen | 3 | 85 | 1 |
| F18 | Back on the encounter screen walks past the fight | 3 | 70 | 1 (+1) |
| F19 | Inventory, deck, shop and labels cut off their text | 3 | 80 | 7 |
| F20 | Foe intent has no number and no tap help | 3 | 85 | 15 (2 disagree) |
| F21 | Dove button spends 4 Conviction on one blind tap | 3 | 85 | 11 (5 like it once learned) |
| F22 | SCRAP target cannot be found | 3 | 75 | 9 |
| F23 | Placeholder and developer text shown to players | 3 | 95 | 12 + 8 + 5 |
| F24 | Deck, reward, smith and fight print different card numbers | 2 | 85 | 13 |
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
| F37 | Barnacles fill the hand without limit; all three defeats, both boss fights | 4 | 97 | 5 (+10 floods) |
| F38 | Smith: "LET THE COALS DIE" undoes all work, reads as leave | 3 | 90 | 5 |
| F39 | Later-step quest cards (bridge, lighthouse, keep gate) offer only LEAVE, no lead | 3 | 90 | 20 |
| F40 | A cleared neighbour travels on one tap | 2-3 | 85 | 11 |
| F41 | Finishing button below the fold on four more screens | 2-3 | 75 | 5 |
| F42 | At 360x740 a bought weapon cannot be equipped | 4 | 90 | 1 of 1 |
| F43 | Small items: one-tap removal, X picker, upgrade picker, shop detail, duplicate quest weapon, wrong victory text | 1-3 | 20-95 | 19 |
| F44 | Beating the Saint pays 1,280 XP, level 8 to 15 in one step (S2) | 2 | 85 | 12 |
| F45 | The chapter-end screen hides behind MOVE; a named turn-in place is still not findable (S2, S3) | 3 | 90 | 42 finished; in S3 2 of 22 saw the screen |
| F46 | A healing deck can neither win nor lose the Saint (S2, S3) | 3 | 80 | 2 |
| F47 | The keep road is drawn through the windmill but does not join it (S2, S3) | 3 | 90 | S2: 7 to 9; S3: 12 |
| F48 | A fight that reaches round 60 ends in Defeat, no count and no cause shown (S3) | 3 | 95 | 1, three tries |
| F49 | Letting go of a card plays it at once, with no APPLY (S3) | 3 | 85 | 22 |
| F50 | A hazard nearly met reports "0% OF THE GOAL" (S3) | 3 | 80 | 12 |

Files: `findings/FNN-*.md`.

## Testers read so far (S1, final)

All 24, every file, to the last commit. Format: fights won-lost, level, quest step, how it ended, fun / clarity / difficulty.

| Group | Tester | Fights | Level | Step | Ended | Scores |
|---|---|---|---|---|---|---|
| Deck family | 01 defender-a | 12-0 | 6 | 1 | stuck | 7 / 4 / 4 |
| Deck family | 02 defender-b | 12-0 | 6 | 1 | closed | 7 / 5 / 3 |
| Deck family | 03 blood-price-a | 13-0 | 6 | 1 | stuck | 6 / 4 / 3 |
| Deck family | 04 blood-price-b | 16-1 | 9 | 4 | lost the boss once | 6 / 4 / 4 |
| Deck family | 05 merciful-a | 10-0 | 4 | 1 | closed | 7 / 4 / 5 |
| Deck family | 06 merciful-b | 13-0 | 6 | 1 | closed | 6 / 4 / 3 |
| Deck family | 07 elementalist-a | 14-0 | 6 | 1 | stuck | 5 / 3 / 2 |
| Deck family | 08 elementalist-b | 14-0 | 7 | 1 | closed | 5 / 4 / 3 |
| Playstyle | 09 cautious | 14-0 | 8 | 1 | closed, seeking the key | 6 / 4 / 3 |
| Playstyle | 10 reckless | 15-0 | 6 | 4 | closed in boss turn 1 | 6 / 4 / 3 |
| Playstyle | 11 completionist | 12-0 | 6 | 1 | closed | 6 / 4 / 3 |
| Playstyle | 12 rusher | 14-0 | 7 | 1 | stuck | 6 / 4 / 3 |
| Playstyle | 13 saver | 14-1 | 7 | 1 | closed | 6 / 4 / 4 |
| Playstyle | 14 spender | 13-0 | 7 | 1 | closed at the keep gate | 6 / 4 / 3 |
| Player type | 15 new-to-deckbuilders | 13-0 | 5 | 1 | stuck | 5 / 2 / 2 |
| Player type | 16 skips-text | 10-0 | 5 | 1 | stuck | 5 / 3 / 3 |
| Player type | 17 genre-expert | 16-0 | 8 | 2 | closed | 7 / 4 / 3 |
| Player type | 18 reads-everything | 12-0 | 5 | 1 | stuck | 6 / 4 / 3 |
| Screen | 19 small-phone | 12-0 | 5 | 1 | stuck | 5 / 3 / 3 |
| Screen | 20 readability | 14-0 | 7 | 3 | closed | 6 / 4 / 2 |
| Screen | 21 navigation | 15-0 | 7 | 1 | closed | 5 / 3 / 2 |
| Screen | 22 cards-and-shop | 15-1 | 6 | 4 | lost the boss once | 7 / 5 / 3 |
| Breaker | 23 reload/back | 14-0 | 4 | 1 | closed | 6 / 5 / 2 |
| Breaker | 24 input | 13-0 | 7 | 2 | closed | 6 / 4 / 2 |

By group, too few plays to trust any difference: every deck family won every normal fight; the two Elementalist testers never got an Elementalist card and scored fun lowest (5, 5); the new-to-deckbuilders tester scored clarity lowest (2); the small phone could not equip gear.

Top-three changes named across the 24 verdicts: say where to go 19; explain or fix dice, cards and input in a fight 15; teach hazards 14; map usability 13; harder or more varied fights 8; COMMIT at level up 5; card family marked or offered 5; Barnacles and SCRAP 4.

Screenshots opened: 29 by the watcher, 128 more by a Sonnet reader that digested new notes each check from 09:23 UTC (each listed with what it shows; where a picture did not support a note, the finding says so). Tuning evidence excluded: 23 and 24 (breakers), one row marked `scripted` (19), the lead's warm-up fights. Not used: the lead's own summary files in the evidence folder.

## Evidence commit last read

`75b64d9` (2026-12-25 20:17 UTC), evidence README first line `STATUS: ALL SERIES COMPLETE`. All 72 tester folders read (S1 24, S2 24, S3 24). The S1 table above is S1 only; S2 and S3 per-tester results are in `series-comparison.md` and the findings.

## Still unknown

How a human plays any of this on a phone. Win rates: every number here is one or two runs per deck. Defeat and retry at an elite: none happened in 72 runs. The Saint with the cap and real danger. Whether fading THORNS alone (D1) matters. Whether the round limit is meant. Whether Elementalist is meant to stay closed (F31). Sound, touch feel, phone speed.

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
- `adjustments/series-2.md` is `STATUS: READY` (11:20 UTC, after the last full read of series 1). `adjustments/series-3.md` is `STATUS: READY` (15:35 UTC). It asks for a split again: all 24 get the kept fixes (K1 to K6); odd-numbered testers also get two danger changes (D1, D2). A4 is dropped. `series-comparison.md` and `walkthrough.md` hold the series 2 results. The lead applied A1 to A5 as five commits on `playtest/chapter-1-s2-2026-12-25` (`6a96eb5`; 7 files, the ones named in the adjustments file). Series 2 folders: `series-2/testers/`; odd numbers unchanged, even numbers changed; testers are not told which.
- Stop clock: 3 hours without a commit inside a series; 8 hours between a `SERIES N COMPLETE` and the next series' first commit (watcher default).
- 20:17 UTC: evidence reads `STATUS: ALL SERIES COMPLETE`. Last full read of series 3 done at `75b64d9`; this README closed. The hourly fallback task is switched off.
