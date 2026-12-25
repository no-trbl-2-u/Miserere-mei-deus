# Chapter 1 playtest, series 2 findings

12 against 12 AI testers, one play each, web build. They show friction and patterns, not true win rates. Odd numbers played today's build (`aeb0cd53`), even numbers the adjusted build (`6a96eb5a`). Series 1 is in [../findings.md](../findings.md).

Adjustments: A1 Barnacle cards capped at 3 in hand; A2 Barnacle card detail shows its rule; A3 clearer quest objective text; A4 elite levels raised (bw-c1 7, bw-l4 9, bw-w5 9); A5 level-up COMMIT always on screen.

## 1. Outcome per group

| Measure | Today (odd) | Adjusted (even) |
|---|---|---|
| Finished | 9 of 12 | 11 of 12 |
| Not finished | 09, 15, 23 | 24 |
| Boss defeats | 3 (05, 13, 17) | 0 |
| Median fun / clarity / difficulty | 6 / 4 / 3 | 6 / 4.5 / 3 |
| Median hours | 2.7 | 2.4 |
| Median fights | 17.5 | 16.5 |

How computed:

- Finished: `verdict.md` and the latest `playstyle.md`, which win over earlier "stuck" notes.
- Scores: median of the 12 `verdict.md` scores. Where a tester split difficulty, the overall or fight score is used.
- Hours: first to last timestamp in each `log.jsonl`, so pauses and send-backs are included.
- Fights: rows per tester in `fights.csv` without hazard rows (13 and 24 logged hazards there). Retries count as rows.
- Defeats: tester verdicts and Saint rows. 09 also stalled twice at the Saint without dying. 05 also reloaded one boss attempt.

## 2. Adjustments

Confidence is in the verdict as written. Personas differ between the halves (odd had cautious, saver, navigation and small-phone; even had reckless, rusher and reads-everything), so only large, direct effects count.

| Adj. | Verdict (adjusted against today) | Confidence |
|---|---|---|
| A1 Barnacle cap | Better | 80 |
| A2 Barnacle rule text | Better | 80 |
| A3 Quest text | Unclear | 70 |
| A4 Elite levels | Unclear | 65 |
| A5 COMMIT on screen | Better | 97 |

| Adj. | Today (odd) | Adjusted (even) |
|---|---|---|
| A1 for | Hand all or nearly all Barnacles: [05](testers/05-merciful-a/shots/146-bug-five-barnacles.webp), [13](testers/13-saver/shots/145-barnacle-softlock.webp), [19](testers/19-small-phone/shots/157-boss-allbarnacle.webp), also 09; 01 saw 7-8. Two boss defeats tied to it (05, 13) | No all-Barnacle hand and no boss defeat. 06, 08, 10 report at most 3 |
| A1 against | 03 and 07 saw only 3 | Dead turns still reported (06, 16, 18, 20, 22). 22 wrote "up to 4 of 5" and "hand filled"; I saw no screenshot showing 4 |
| A2 for | Detail reads ["This effect - minor for now"](testers/19-small-phone/shots/027-fight-problem-barnacle-detail.webp) (17, 19). 03, 05, 17 say play did not teach the removal rule | Detail [states the rule](testers/22-cards-and-shop/shots/053-fight1-barnacle-detail.webp) (also [20](testers/20-readability/shots/032-barnacle-detail.webp)). No tester reports the placeholder detail |
| A2 against | | Card face still reads ": utility" (18, 20, 22). APPLY is still offered on a Barnacle (06, 08, 22, 24), as today (01, 03, 07) |
| A3 for | Long or failed search for the camp: 07, 09, 13, 15, 19, 21, 23 (15 never found it) | Same search: 10, 16, 22 |
| A3 against | | Still lost: [10](testers/10-reckless/ux.md) says the text does not name the Moored Ship; 04 and 18 hit the off-screen road. Turn-in place still unnamed (02, 04, 08, 10, 14) |
| A4 for | Elites called no threat (09, 11, 14, 17, 19, 23) | More VITAE lost: median at lighthouse-path Wrecker 15 (today -3), sea cave 4 (-3), causeway Wreckmaster 6.5 (1). [10](testers/10-reckless/tuning.md) calls the Wrecker tense; 02 lost 92 |
| A4 against | | No elite defeat in either half. Median difficulty 3 in both. Elites still called easy (06, 08, 12, 14) |
| A5 for | [COMMIT hidden](testers/05-merciful-a/shots/039-levelup-no-commit-visible.webp): 10 of 12 (01, 05, 07, 09, 11, 13, 15, 17, 19, 21) | [COMMIT visible](testers/06-merciful-b/shots/034-levelup-ascend.webp): 0 of 12 report it |

Limits on these verdicts:

- A1, A2: the launch guide was corrected on the Barnacle rule around the time testers started, and some read the rule in `docs/game-model.md`. The A1 defeat gap is 2 against 0.
- A3: blurred, because `HOWTOPLAY.md` also named the road to the camp. It leans better (7 against 3), but persona differences could explain that.
- A4: two pinned tests fail on the trial branch (wages rise 252 to 267 against a pinned shilling floor; the Saint's simulated win rate reads 0.90 against a bound of under 0.9, cause unconfirmed). Elite rosters are random, loss samples are small, and negative loss means the fight ended higher than it began.

## 3. Who met the Saint

| Group | Met the Saint | Did not |
|---|---|---|
| Today (odd) | 10 of 12 | 15, 23 |
| Adjusted (even) | 11 of 12 | 24 |

## 4. Findings against series 1

Counts are testers out of 24, from their written notes (my reading, so treat as approximate). Severity 4 is worst: a tester's rating or my grade. F numbers are series 1 IDs.

### Repeats

| F | Finding | Sev | Count | Testers | Proof |
|---|---|---|---|---|---|
| F1 | Timed hazard on a new board | 4 | 24 | all | [15](testers/15-new-to-deckbuilders/ux.md) |
| F21 | Ordinary fights and most elites not dangerous | 3 | 24 | all | [09](testers/09-cautious/tuning.md) |
| F24 | One engine (LEECH, THORNS, VULNERABLE) wins | 3 | 24 | all | [12](testers/12-rusher/tuning.md) |
| F22 | Long fights, END-only once decided | 3 | 23 | all but 10 | [09](testers/09-cautious/tuning.md) |
| F2 | No pointer to the next step or turn-in | 4 | 21 | 01, 02, 04-10, 12-19, 21-24 | [21](testers/21-navigation/ux.md) |
| F3 | Far or unconnected map taps unclear | 4 | 20 | 01, 02, 04-07, 09-13, 15-19, 21-24 | [22](testers/22-cards-and-shop/ux.md) |
| F4 | Fanned hand overlaps, neighbour picked | 4 | 19 | 01-05, 08, 09, 11-20, 22, 24 | [20](testers/20-readability/ux.md) |
| F5 | Barnacles clog the hand | 4 | 19 | 01, 03-11, 13, 16-23 | [13](testers/13-saver/shots/145-barnacle-softlock.webp) |
| F31 | False "previous session crashed" banner after reload | 2 | 13 | 01, 02, 05-07, 09, 13, 15, 17, 21-24 | [23](testers/23-breaker-reload/bugs.md) |
| F25 | Hazard APPLY unclear or seems to do nothing | 3 | 13 | 01, 02, 05, 07-09, 11, 13-15, 18, 22, 24 | [18](testers/18-reads-everything/ux.md) |
| F7 | Drag sometimes plays at once, sometimes stages | 3 | 11 | 03, 04, 06, 08, 10, 11, 13-15, 22, 24 | [14](testers/14-spender/ux.md) |
| F32 | Momentum wheel: why it lights or breaks | 2 | 11 | 04-07, 15, 18, 20-24 | [18](testers/18-reads-everything/ux.md) |
| F23 | COMMIT below the fold (today's build only) | 3 | 10 of 12 | see A5 | [09](testers/09-cautious/ux.md) |
| F12 | No visible SCRAP target | 4 | 9 | 03, 05-07, 09, 11, 17-19 | [07](testers/07-elementalist-a/ux.md) |
| F43 | Upgrade picker unnamed, HOLD unexplained | 3 | 9 | 04, 06, 14-18, 20, 22 | [17](testers/17-genre-expert/ux.md) |
| F13 | Signature button casts on one tap | 3 | 8 | 04, 07, 13, 17, 19, 20, 22, 24 | [20](testers/20-readability/ux.md) |
| F8 | Barnacle face reads ": utility" (both builds) | 3 | 7 | 05, 17-22 | [18](testers/18-reads-everything/shots/030-card-barnacle.webp) |
| F36 | Hazard shows 0% with one meter part full | 3 | 7 | 02, 04, 11, 13, 15, 19, 21 | [15](testers/15-new-to-deckbuilders/ux.md) |
| F63 | Failing a hazard still pays | 2 | 7 | 04, 07, 11, 13, 18, 23, 24 | [23](testers/23-breaker-reload/ux.md) |
| F15 | Blacksmith exit drops paid work | 4 | 6 | 07, 09, 12, 15, 17, 22 | [17](testers/17-genre-expert/ux.md) |
| F17 | Browser Back or swipe leaves the screen | 4 | 6 | 02, 04, 07, 12, 20, 23 | [23](testers/23-breaker-reload/bugs.md) |
| F30 | Second dice row shifts the layout | 2 | 6 | 01, 06, 09, 12, 13, 22 | [06](testers/06-merciful-b/ux.md) |
| F66 to own item | Quest pays gear already owned (one-off in series 1) | 3 | 5 | 04, 07, 10, 20, 22 | [10](testers/10-reckless/shots/138-quest-duplicate-blade.webp) |
| F6 | Foe intent icon unexplained (16 in series 1) | 3 | 4 | 15, 19, 20, 22 | [20](testers/20-readability/ux.md) |
| F16 | Crash report screen has no way out | 4 | 4 | 02, 09, 23, 24 | [23](testers/23-breaker-reload/bugs.md) |
| F19 | Reload loses rewards or leaves dead screens | 4 | 2 | 01, 23 | [23](testers/23-breaker-reload/bugs.md) |

Series 1 IDs not listed here were not recounted. Do not read that as fixed.

### New, or newly reachable

| Finding | Sev | Count | Testers | Proof |
|---|---|---|---|---|
| Boss XP (+1280) jumps several levels after the last fight that could use them | 3 | 15 | 01, 04-08, 10-14, 17, 18, 20, 22 | [14](testers/14-spender/shots/123-reward-saint-beneath-victory.webp) |
| No chapter-complete moment after the last turn-in | 3 | 9 | 04-06, 11, 12, 14, 17, 21, 22 | [12](testers/12-rusher/shots/128-chapter-after-leave.webp) |
| Keep road line passes under the windmill node and looks joined to it | 4 | 7 | 01, 03, 04, 06, 12, 21, 22 | [12](testers/12-rusher/shots/103-map-sealed-west.webp) |
| Dice honing too cheap, removes dice risk | 3 | 6 | 04, 05, 12, 16, 17, 19 | [12](testers/12-rusher/tuning.md) |
| Releasing HOLD on an elite upgrade opens the memoir | 2 | 2 | 08, 12 | [12](testers/12-rusher/bugs.md) |

### Code-checked facts (from [the README notes](../README.md))

| Report | What the code says | Confidence in the note |
|---|---|---|
| Road from The Wreck shut (19, 22, 23) | No road bug. The Wreck joins only the pier and the Moored Ship, often off screen | 92 |
| Keep road sealed from the windmill (21, 23, 24) | Expected. The windmill joins only Gallows Crossroads | 95 |
| Final turn-in softlocked (07) | Not a softlock. The River Bridge turn-in worked in a store-level test; the web UI was not replayed | 92 |
| Map wording | Every unreachable, unwalked node says "This path is sealed", including non-adjacent ones. A walked, non-adjacent node says "walked already" | read from code |

The two not-finished map cases (23, 24) sit under the keep road note. The wording and drawing problems remain as friction. 09 stopped at the Saint and 15 never found the camp.

## Caveats

| Caveat | Detail |
|---|---|
| Rule breaches | Scripted map tapping or walking, self-reported: odd 03, 05, 07, 09, 11, 13, 15, 17, 23; even 04, 06, 10, 16, 22, 24. Weigh map friction and route order with care. 11 also used helper scripts |
| Other breach | 21 saw a few lines of other testers' results; not used for a move, per 21 |
| Send-backs | Several testers stopped early and were sent back by the lead, some after a guide update |
| Guide updates | Many testers read later `HOWTOPLAY.md` lines only after finishing |
| Hazard clock | Agent latency makes it harsher than for a person (GUESS) |
| Scope | Web build only: nothing on touch feel, sound or phone speed. Not true win rates |
