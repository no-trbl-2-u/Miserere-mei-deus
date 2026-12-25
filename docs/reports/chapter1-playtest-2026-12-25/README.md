STATUS: ALL SERIES COMPLETE

# Chapter 1 playtest, 2026-12-25, series 1

For study only. Do not merge.

**24 single plays by AI testers. They show friction and patterns, not true win rates. A web build cannot judge touch feel, sound or phone speed.**

No tester finished Chapter 1. Two reached the last boss (04 lost once; 10 was cut mid-fight by the close-out).

## Files
`findings.md`, `screens.md`, `all-fights.csv` (341 rows), `all-progress.csv` (533 rows), `STUDY.md`, `testers/`.

## How it ran
- Build commit: `aeb0cd53f5028c7fe33b42984cf945a37a3f9a66` (web export, production profile, no API address or token, Sentry DSN empty, all non-local requests blocked).
- Testers: one cloud session each (Agent tool, remote isolation, model sonnet). Brief: `BRIEF.md`. Driver: `tools/`.
- Tester 01 ran 06:35 to 08:45 UTC alone; 02 to 24 ran from 08:47 UTC.
- Added mid-run by the owner: push after every fight and map stop; no autoplay; no preset decks or dev tools.
- 10:31 UTC: the owner had series 1 closed. Testers still playing were stopped; this is why most rows say "closed by order", and it cut off two boss attempts.

## Testers
Hours are wall time from the driver log, rounded. Scores are each tester's own, 1 to 10.

| # | Persona | Model used | How it ended | Hours | Defeats | Fun | Clarity | Difficulty | Folder | Session |
|---|---|---|---|---|---|---|---|---|---|---|
| 01 | defender-a | claude-sonnet-5-6 | stuck: no road to the keep | 2.1 | 0 | 7 | 4 | 4 | [folder](testers/01-defender-a/) | [log](https://claude.ai/code/session_011kiR9QG5Bqdk2ZgEE6W5Jf) |
| 02 | defender-b | claude-sonnet-5-6 | closed by order, L6 | 2.1 | 0 | 7 | 5 | 3 | [folder](testers/02-defender-b/) | [log](https://claude.ai/code/session_011kiR9SNcPgTt2K1UwPds1X) |
| 03 | blood-price-a | claude-sonnet-5-6 | stuck: no route to the keep | 2.1 | 0 | 6 | 4 | 3 | [folder](testers/03-blood-price-a/) | [log](https://claude.ai/code/session_011kiR9Nwq3mTzCU8Kz5gheR) |
| 04 | blood-price-b | claude-sonnet-5-6 | boss lost once; closed before a retry | 2.1 | 1 | 6 | 4 | 4 | [folder](testers/04-blood-price-b/) | [log](https://claude.ai/code/session_011kiR9PQpWyNbJCcjoCpFUA) |
| 05 | merciful-a | claude-sonnet-5-6 | closed by order, mid-fight | 2.1 | 0 | 7 | 4 | 5 | [folder](testers/05-merciful-a/) | [log](https://claude.ai/code/session_011kiR9SE1DpmusU9xV3pZBR) |
| 06 | merciful-b | claude-sonnet-5-6 | closed by order | 2.1 | 0 | 6 | 4 | 3 | [folder](testers/06-merciful-b/) | [log](https://claude.ai/code/session_011kiR9SDbQqnXKTANNVG31S) |
| 07 | elementalist-a | claude-sonnet-5-6 | stuck: keep road shut | 1.8 | 0 | 5 | 3 | 2 | [folder](testers/07-elementalist-a/) | [log](https://claude.ai/code/session_011kiR9QsHWRqbdG4Wr8gfyi) |
| 08 | elementalist-b | claude-sonnet-5-6 | closed by order, L7 | 2.1 | 0 | 5 | 4 | 3 | [folder](testers/08-elementalist-b/) | [log](https://claude.ai/code/session_011kiR9NJ3wdQDYwW6wNBrTm) |
| 09 | cautious | claude-sonnet-5-6 | closed by order, seeking the key | 2.1 | 0 | 6 | 4 | 3 | [folder](testers/09-cautious/) | [log](https://claude.ai/code/session_011kiR9PUR4hFM2a18uVsz35) |
| 10 | reckless | claude-sonnet-5-6 | at the boss, closed mid-fight | 2.1 | 0 | 6 | 4 | 3 | [folder](testers/10-reckless/) | [log](https://claude.ai/code/session_011kiR9Nz6DwKsADWoAzszHm) |
| 11 | completionist | claude-sonnet-5-6 | closed by order, L6 | 2.1 | 0 | 6 | 4 | 3 | [folder](testers/11-completionist/) | [log](https://claude.ai/code/session_011kiR9PFgMBZhGEv2J46eQb) |
| 12 | rusher | claude-sonnet-5-6 | stuck: no key | 1.8 | 0 | 6 | 4 | 3 | [folder](testers/12-rusher/) | [log](https://claude.ai/code/session_011kiR9SWiZEUUEGXHWdwVQ6) |
| 13 | saver | claude-sonnet-5-6 | closed by order, L7 | 2.1 | 1 | 6 | 4 | 4 | [folder](testers/13-saver/) | [log](https://claude.ai/code/session_011kiR9PPPSfgNPFKSHFyVuv) |
| 14 | spender | claude-sonnet-5-6 | closed by order at the keep gate | 2.1 | 0 | 6 | 4 | 3 | [folder](testers/14-spender/) | [log](https://claude.ai/code/session_011kiR9RgUf4KMDJsQrLp8WE) |
| 15 | new-to-deckbuilders | claude-sonnet-5-6 | stuck: no key | 2.2 | 0 | 5 | 2 | 2 (hazards 9) | [folder](testers/15-new-to-deckbuilders/) | [log](https://claude.ai/code/session_011kiR9QXbaNKvfNJaouseH4) |
| 16 | skips-text | claude-sonnet-5-6 | stuck: no key | 1.8 | 0 | 5 | 3 | 3 | [folder](testers/16-skips-text/) | [log](https://claude.ai/code/session_011kiR9QR1TFH8CinffS8w3m) |
| 17 | genre-expert | claude-sonnet-5-6 | closed by order, L8 | 2.1 | 0 | 7 | 4 | 3 | [folder](testers/17-genre-expert/) | [log](https://claude.ai/code/session_011kiR9PdeRyphiYDgnWCuV3) |
| 18 | reads-everything | claude-sonnet-5-6 | stuck: no route to the boss | 2.0 | 0 | 6 | 4 | 3 | [folder](testers/18-reads-everything/) | [log](https://claude.ai/code/session_011kiR9PrGiKBL8aG31KdE8o) |
| 19 | small-phone | claude-sonnet-5-6 | stuck (360x740) | 2.2 | 0 | 5 | 3 | 3 | [folder](testers/19-small-phone/) | [log](https://claude.ai/code/session_011kiR9STVpwbzsaytC1t6cz) |
| 20 | readability | claude-sonnet-5-6 | closed by order, L7 | 2.1 | 0 | 6 | 4 | 2 | [folder](testers/20-readability/) | [log](https://claude.ai/code/session_011kiR9Qj6dgaXFPGqQ9Qnmk) |
| 21 | navigation | claude-sonnet-5-6 | closed by order, mid-fight | 2.1 | 0 | 5 | 3 | 2 | [folder](testers/21-navigation/) | [log](https://claude.ai/code/session_011kiR9RqD1hQnraYS86Eayj) |
| 22 | cards-and-shop | claude-sonnet-5-6 | boss beaten (attempt 2), after the close | 3.0 | 1 | 7 | 5 | 6 | [folder](testers/22-cards-and-shop/) | [log](https://claude.ai/code/session_011kiR9Nq8UKye85s259Pssz) |
| 23 | breaker-reload | claude-sonnet-5-6 | closed by order | 2.2 | 0 | 6 | 5 | 2 | [folder](testers/23-breaker-reload/) | [log](https://claude.ai/code/session_011kiR9S7YXzV7wFNwbe4HPy) |
| 24 | breaker-input | claude-sonnet-5-6 | closed by order, mid-fight | 2.1 | 0 | 6 | 4 | 2 | [folder](testers/24-breaker-input/) | [log](https://claude.ai/code/session_011kiR9Mvb7NnXeN3B1nVVgS) |

## Gaps
- Chapter end, boss and everything after it: not covered. Nothing here judges the Saint Beneath except 04's one loss.
- 02 to 24 had about 2 hours, not the 6-hour cap.
- Screenshots run well over the 60 to 120 asked (about 4,000 in all, about 170 MB).
- Sent back once for stopping by choice: 15, 16, 19, 22, 23.
- One fight row is marked `scripted` (tester 19) and is left out of tuning evidence.
- Some testers used tap loops to read the map or browse a shop carousel, against the brief (noted in their playstyle.md, e.g. 01, 05). No script chose a card, die or reward.
- 13 and 14 had unquoted commas in progress.csv stop names; repaired in `all-progress.csv` only.
- The lead's warm-up fights used a script that chose cards; they are in no folder or CSV.

## Run notes
- A first launch of tester 01 ran inside the lead's container by mistake; it was stopped before playing and its empty folder removed.
- 09:49 UTC: tester 16 stopped early for "session length"; sent back once.
- 09:56 UTC: tester 23 stopped by its own choice; sent back once.
- 10:14 UTC: tester 22 stopped by its own choice; sent back once. The 20 still playing were reminded of the stop conditions.
- 10:15 UTC: tester 15 stopped by its own choice; sent back once.
- 10:17 UTC: tester 19 stopped by its own choice; sent back once.
- Tester 01 ran alone first and ended stuck (no road to the keep). The driver had no pinch zoom then (drag worked and it used it); pinch was added before testers 02 to 24.

## Defaults the lead chose
- Screenshots: WebP at 2x, at most 150 KB.
- Each tester stops at 6 hours of play.
- The repository's hook adds `telemetry/` shards to commits; left as is.

# Series 2 (started)
- Owner: testers are told how to play (`HOWTOPLAY.md`, `docs/game-model.md`). Brief: `BRIEF-series-2.md`. Folders: `series-2/testers/`.
- Split, as relayed by the findings session from the owner: odd-numbered testers play today's game (`aeb0cd53`), even-numbered play it with the five adjustments of its `adjustments/series-2.md` (branch `playtest/chapter-1-s2-2026-12-25`, `6a96eb5a`, never merged). Testers are not told which half they are in.
- 11:25 UTC: the owner asked that testers have the implied rules. `HOWTOPLAY.md` was completed and its Barnacle line corrected; series 2 testers were told to re-read it. It includes the road to the camp, which blurs the measurement of adjustment A3 (clearer quest text).
- Owner: each series' testers file their residue in this PR only and are then archived.
- Series 2 trial branch: pinned test values updated (`4b1d52123`; test-only, testers' builds unaffected). Two tests still fail there, left as found: the elite level change (A4) raises wages from 252 to 267 against a pinned shilling floor, and the Saint's simulated win rate reads 0.90 against a bound of under 0.9 (cause unconfirmed). Read series 2 results for A4 with that in mind.
- 11:43 UTC, after series 1 was marked complete: tester 22 had played on and beat the Saint Beneath on attempt 2 (level 14, 1 defeat). It saw no turn-in and no chapter-end screen and stopped there. The quest turns in at the river bridge, which it did not try. Its table row and the joined CSVs are updated; `findings.md` and `screens.md` predate this.
- 13:00 UTC: `HOWTOPLAY.md` gained the map rule that a node not next to you answers "This path is sealed" (series 2 tester 19 read it as a shut road). Read from the code by the lead: the map shows every unreachable, unwalked node as locked (`exploration.engine.ts` `classifyNode`), and a hazard node is completed on arrival, so failing the Wreck does not hold its road (`state/actions.ts`, the move action). Both halves of series 2 got the rule at the same time.
- 13:02 UTC, on the owner's request: the sheet now says plainly that you can walk back to any visited node, and all 24 series 2 testers were told in the same words. No road is one-way (`World/roads.ts`). Tester 21's windmill-west rest node that "does nothing" fits a node that is not next to the windmill; tester 06 saw its road pass under the windmill.
- 13:32 UTC, checked because series 2 testers 19, 22 and 23 reported a shut road: no road bug (confidence 92). The Wreck joins only the pier and the Moored Ship; the hazard node is completed on arrival (`state/actions.ts`), so it cannot keep holding its road, and a test probe gave exactly those two legal moves. The Moored Ship lies far east of the Wreck, often off screen, and every locked node answers "This path is sealed", including ones that are only not adjacent. Tester 19 later dragged the map and reached the cave.
- 13:55 UTC, checked because series 2 tester 07 reported a softlocked final turn-in: not a softlock (confidence 92). The River Bridge lies on the town side; tapping a walked node that is not adjacent only says "walked already" (`app/(tabs)/exploration/index.tsx`), and the tracker says "Ready to turn in" without naming the place. A temporary store-level test turned the quest in both with the bridge visited before and not. The web UI was not replayed.
- 14:07 UTC, correction to the two map-rule entries above: series 2 testers 02, 17 and 19 report that the lead's mid-run messages reached them only after their runs had ended, so they played with the sheet as it was at launch. Do not assume any series 2 tester played with the sheet's later lines; each tester's own notes are the only evidence. Series 3 testers get the full sheet from the start.
- 14:30 UTC, checked because series 2 testers 21, 23 and 24 reported the keep road sealed from the windmill: expected behaviour, not a defect (confidence 95). The windmill (`bw-w1`) joins only Gallows Crossroads (`bw-w2`); West Cliff Road (`bw-w4`, the rest node) is reached from the crossroads, so from the windmill it answers "This path is sealed". The drawn road passing under the windmill makes it look joined (testers 06 and 12).

# Series 2 results

All 24 ran and are archived. Full comparison: [series-2/findings.md](series-2/findings.md). Data: [all-fights.csv](series-2/all-fights.csv), [all-progress.csv](series-2/all-progress.csv), folders under `series-2/testers/`.

| | Today's game (odd) | Changed game (even) |
|---|---|---|
| Finished | 9 of 12 | 11 of 12 |
| Not finished | 09, 15, 23 | 24 |
| Defeats at the boss | 3 | 0 |

Verdict per change (confidence): A1 Barnacle cap better (80), A2 Barnacle rule text better (80), A3 quest text unclear (70), A4 elite levels unclear (65), A5 COMMIT button better (97). 12 against 12 AI testers: friction and patterns, not win rates. Many testers broke the no-scripted-map-walking rule (see each `playstyle.md`).

# Series 3 (setting up)

- Changes: the findings session's `adjustments/series-3.md`, on the owner's word. All 24 testers get K1 to K6; odd numbers also get D1 and D2. Branch `playtest/chapter-1-s3-2026-12-25`, never merged.
- Sheet: `HOWTOPLAY-series-3.md`, the same for both halves and not edited once testers start. The owner kept all the basic and map rules and took out only the road to the Fishermen's Camp and the "two hops on" hint, so K3 can be measured.
- **K5 is unmeasured**: the sheet explains "This path is sealed".
- K6 is blurred too: the sheet still says the key goes to the Keep Gate and the last step to the river bridge.
- 16:40 UTC: 24 series 3 testers launched (`sessions-series-3.tsv`). Odd numbers build `c7e3b65b` (K1 to K6, D1, D2 and a text commit so the game's own words match D1 and D2); even numbers build `2c68260c` (K1 to K6). Branch check: one mechanics test fails from K1 on, left as found ("Saint Beneath is winnable and not free": bot win rate 0.90, bound under 0.9).

# Series 3 results

All 24 ran and are archived. Full comparison: [series-3/findings.md](series-3/findings.md). Data: [all-fights.csv](series-3/all-fights.csv), [all-progress.csv](series-3/all-progress.csv), folders under `series-3/testers/`.

| | K+D (odd) | K (even) |
|---|---|---|
| Finished | 11 of 12 | 11 of 12 |
| Not finished | 13 | 20 |
| Defeats at the boss | 3 (all tester 13) | 0 |

- 13 lost three times on what appears to be a 60-turn limit that no screen states (unverified).
- 20 could not find the way back to the Keep Gate and stopped against the brief after one send-back.
- K4 (COMMIT button) appears fixed (95). K3 helped testers who read the whole line (55). K5 unmeasured. K6 blurred.

Most repeated, of 24: little fight danger (24), hazard trouble (24), hand overlap (22), release plays a card at once (22); map gives no pointer to the quest (20) ties with the boss XP jump (20).

12 against 12 AI testers: friction and patterns, not true win rates. A web build cannot judge touch feel, sound or phone speed.

