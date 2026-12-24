# 323 — Card sessions: the four live families made whole, then the first pair bridge, then a fifth family (held)

> Every live family's FREE lines are worth choosing, the Defender and the Merciful are measured, the Chosen's two families share a first set of bridge cards, and the fifth family's Session 0 waits for T's fresh idea once Chapter 1 is complete.

## Why

### Sources

- **Plotted by T's stand-in (2026-12-21)**, during T's overnight heads-down, for 134.4 (B6, the card sessions) and 134.3 (B5). The design record, with every call, the pipeline diagram and the lane coverage table, is [`plan/revamp/card-sessions.md`](revamp/card-sessions.md). T answered the calls on 2026-12-21; each is recorded under Open questions.
- **Part plan:** `plan/revamp/cards.md` §B5, §B6, "Deck model" (pairs are the goal; D68, D71, D100, D104, D107) and "The card process: Plan B" (D73, D74).
- **Decisions:** D73 (one slice per lane, families of sub-lanes, bridge cards), D88 and D99 (cards only from a brief T wrote or approved), D102 (lane-creator v1), D103 (the Spell law), D110 (colours after the picks), D57 (a measurement is not a gate).
- **T's rule (VISION, `identity/principles.md`):** every card has a FREE line someone would actually choose; a dead card is a bug, fixed by making the line better.
- **Truth sources:** the four trial-set files at 6fbd61d (read directly: the `axio-query` catalog export failed in the stand-in's worktree); `docs/reports/measured/latest.md` at 6fbd61d (no Defender or Merciful column); `kb:References/deckbuilding/deck-economy-thinning-and-bloat (src-004, src-006)`; `kb:References/deckbuilding/card-design-and-keywords (src-003)`; `kb:References/mtg/color-pie-as-permission-system (src-001)`; `kb:dawncaster/keywords/synergy (src-001)`.
- **Absorbs** the CANDIDATES row "The Defender in measured truth" (score 6.0, 2026-10-27) as 323.1.

## Design

- **Steps 10 and 11 of `/lane-creator`.** `docs/lane-creator.md` gains a health pass (step 10) and a pair bridge (step 11), written by the plot PR that carries this spec. Both run in a session with T, as steps 1 to 7 do; nothing fires on its own.
- **Measured first.** The Defender and the Merciful join `MEASURED_DECK_LANES` (`Combat/combat.measured-truth.ts`) with their test decks, each with a 20-of-30 sampled family, as the Elementalist did in EM1. THORNS and REFLECT damage and RADIANCE damage are counted as damage dealt; no new column is designed here.
- **The FREE-line floor report.** A probe plays every lane card's FREE line once in an empty fight state (turn 1, full VITAE, no statuses on either side, nothing dealt or taken, empty discard and EXILE) and once in a primed state (the foe holding 3 of every status a line reads, the player at half VITAE with 3 GUARD and 3 THORNS, one card of each family played this turn). It records what each line did. It flags a line that does nothing in the empty state, and an unconditional line whose effect is no more than the best grey FREE line's (DEAL 2, GUARD 2, VULNERABLE 10% for 1 turn) and names no keyword of its family. It writes `docs/reports/cards/free-lines.md`: one table per family, the flag and the two outcomes per card. A report, not a gate (D57): no test fails on a flag.
- **The FREE-differs-from-PAID list** (T, 2026-12-21). The same report ends with a second table: every lane card whose FREE line does a different effect from its PAID line. It compares the effect keywords on each line (DEAL, GUARD, HEAL, VULNERABLE, THORNS and the rest). The same effect with a different number or duration does not count, a different glyph does not count, a SACRIFICE, DISCARD or EXILE cost does not count, and a keyword only read as a condition ("if the foe has INFERNO", "= the foe's STORM") does not count. A card with one line for both (the Globals) and the three grey starters are left out. The columns are lane, card, FREE, PAID, the effects only the FREE line has and the effects only the PAID line has. The report reproduces the prototype list T was shown (32 of 104 cards then); that prototype is not committed.
- **A health session** (step 10) reads that report, the family's measured columns and, where it exists, the play log's `card-usage` report. T picks which flagged cards to rework from the report (T waits for the probe before choosing). The session drafts three different ideas per picked card, FREE line only, puts them on a small ballot with the shared kit, and records T's verdicts in the family's ledger under `## Health pass (<date>)`. PAID lines, names and colours stay. It ends in T's `/plot` of the build, which edits only that family's `*.cards.ts` file and its test.
- **A pair bridge** (step 11): a card that pays off two families at once. Ten slots, three candidates each, on the shared kit, with a ledger `plan/ballots/rehearsal-bridge-<a>-<b>.md`. A kept bridge card is listed in both families' lanes and is offered whenever either lane is in the reward pool; the reward rule does not change.
- **Two lanes for one card.** Today `laneOfCard` (`Combat/combat.reward-lanes.ts`) takes the first lane that lists a card, and the character deck check counts one card per lane. Both learn that a card may sit in two lanes before the first bridge card ships; no content is added by that chunk.

### Decisions made upfront

- Confirmed by T (2026-12-21): 134.3 closes as delivered by lane-creator v1 (D102), with the receipts in the design record. Why: T ratified v1 as B5's answer and held v2.
- Stand-in for T (2026-12-21): health before bridges before a fifth family. Why: weak lines are bugs, and new cards on top of them spread the filler.
- Confirmed by T (2026-12-21): a health ballot touches FREE lines only. Why: the PAID lines carry each family's identity and T voted them.
- Confirmed by T (2026-12-21): the first pair is the Defender and Blood Price. Why: the Chosen, the only character, starts in both.
- Confirmed by T (2026-12-21): a bridge card sits in both lanes and is offered when either is open. Why: no new reward rule (T prefers fewer, deeper mechanisms).
- Stand-in for T (2026-12-21): the probe's states and the grey yardstick are fixed as above. Why: a report T reads beside the ballot, not a gate; T can change either at the first health session.

### Out of scope

- Any card, name or number change outside a health or bridge ballot T keeps (D88, D99).
- Lane-creator v2's automation after the vote, and the card-creator skill (`docs/lane-creator.md`, "v2").
- Rewards: the D107 pool rule stands.

### Blood Price's voted lines (T, 2026-12-23)

T's verdict on the ballot `health-blood-price-2026-12-22`, pasted and marked complete: four picks, and T's own lines for Uneven Trade and Pinpricks. The pasted text is in `plan/ballots/rehearsal-blood-price.md`. Numbers are base values before stats and upgrades.

| Card | Line | Today | After |
|---|---|---|---|
| Uneven Trade `bp-p-09b` | FREE | SACRIFICE 4, the foe loses 6 VITAE | SACRIFICE 4, DEAL 6 |
| Uneven Trade | PAID | SACRIFICE 8, the foe loses 17 VITAE, VULNERABLE 35% for 1 turn. EXILE | SACRIFICE 8, DEAL 17, VULNERABLE 35% for 1 turn. EXILE |
| Pinpricks `bp-e-02d` | FREE | SACRIFICE 1, twice | SACRIFICE 1, SACRIFICE 1 |
| Feeding Mark `bp-m-07a` | FREE | VULNERABLE 10% for 1 turn | VULNERABLE 10% for 1 turn, DEAL 3 |
| Reclaim `bp-m-02b` | FREE | DEAL 2 | DEAL 2, HEAL damage dealt |
| Reclaim | PAID | DEAL 6, HEAL = the damage dealt | DEAL 6, HEAL damage dealt |
| Grim Resolve `bp-m-05b` | FREE | GUARD 2 | GUARD 3, CONVICTION 1 |

Raised Stakes keeps today's line. Every other line, name, cost, colour and picture stays.

- **The marks need no screen code.** With these lines `freeFace` already gives a split tile on Uneven Trade (`−4` and `6`), Pinpricks (two SACRIFICE halves, `−1` and `−1`), Feeding Mark (`+10%` and `3`) and Grim Resolve (`3` and `◆ +1`), and a hexagon `2` on Reclaim with its PAID 6 boxed (tried in a scratch copy, 2026-12-23).
- **Pinpricks changes its words only.** It already makes two SACRIFICES.
- **Steps run left to right:** Feeding Mark's own DEAL takes its VULNERABLE; Uneven Trade's PAID DEAL lands before its VULNERABLE.
- **Reclaim heals exactly what its DEAL took,** on both lines, as its PAID line does today.
- **`HEAL damage dealt` is T's wording,** without `=`. Only Reclaim prints it, so no other card changes. `docs/card-voice.md` records it.
- **Uneven Trade's DEAL is a real DEAL:** it grows with Body, takes VULNERABLE, FROZEN and SHOCK, and WARD soaks it. "The foe loses" did none of that. The printed 6 and 17 stay the base numbers.

| Body | FREE today | FREE as DEAL 6 | PAID today | PAID as DEAL 17 |
|---|---|---|---|---|
| 5 | 6 | 6 | 17 | 17 |
| 10 | 6 | 12 | 17 | 34 |
| 34 | 6 | 40 | 17 | 115 |

**What it does to the bosses.** A scratch run of the Blood Price test deck, simulated player, 600 runs a cell on seeds 1 and 1001, foes at the app's doubled VITAE. Not a committed measurement. Grim Resolve and Feeding Mark are not in that deck, so they are not measured.

| Creditor | Today | Uneven Trade alone | All five cards |
|---|---|---|---|
| plain, even stats | 24% | 25% | 28% |
| plain, all Body | 51% | 60% | 63% |
| half upgraded, even stats | 51% | 52% | 54% |
| half upgraded, all Body | 75% | 80% | 82% |

The Collier, the Beaconward and the Saint Beneath move by 5 points or less.

- **[T to confirm #1]** Uneven Trade keeps 6 and 17 although its DEAL now grows with Body. Default: keep them. Alternative: lower the PAID base.
- **[T to confirm #2]** The Creditor gets easier for Blood Price: the plain deck on even stats goes from 24% to 28%, just past the 25% he was set for. Default: accept it and look at him once, after all four families' new lines are in. Alternative: retune him with this chunk.

### The Defender's voted lines (T, 2026-12-23)

T's verdict on the ballot `health-defender-2026-12-22`, pasted and marked complete: pick M-02b, and T's own line for E-04. The pasted text is in `plan/ballots/rehearsal-defender.md`. Numbers are base values.

| Card | Line | Today | After |
|---|---|---|---|
| Mend the Shell `df-m-02b` | FREE | HEAL = your GUARD | THORNS 2, HEAL 2 |
| Hedge Strike `df-e-04a` | FREE | DEAL 2, GUARD 2, THORNS 1 | GUARD 2, THORNS 2 |

Both PAID lines, names, costs, colours and pictures stay. Tried in a scratch copy on 2026-12-23.

- **Upgrades grow both lines.** Mend the Shell goes 3 and 4, then 4 and 6; Hedge Strike goes 4 and 3. Mend the Shell had no number to grow, so it leaves the list of cards an upgrade cannot help (19 become 18).
- **Hedge Strike stays an Attack** whose FREE line no longer hits. PAID still does.
- **The marks need no screen code:** both FREE lines are two keywords, so both wear a split tile.

### The Merciful's voted lines (T, 2026-12-23)

T's verdict on the ballot `health-merciful-2026-12-22`, pasted and marked complete: picks P-09a, E-06a and M-05b, T's own lines for P-05, E-03 and M-07, and no card for the empty slots E-05 and M-03. The pasted text is in `plan/ballots/rehearsal-merciful.md`. Numbers are base values.

| Card | Line | Today | After | Mark |
|---|---|---|---|---|
| Hastened Reckoning `mc-p-05a` | FREE | The foe's MERCY bursts 1 turn sooner | MERCY 3 | glyph |
| Scarred Resolve `mc-p-09c` | FREE | GUARD 2 +1 for each 5 VITAE missing | GUARD = half your missing VITAE | hexagon ½ on the GUARD glyph |
| Swelling Grace `mc-e-03b` | FREE | +3 to each HEAL this turn | HEAL 3, DRAW 1 | split tile |
| Kindled Prayer `mc-e-06a` | FREE | Your next HEAL this turn is RADIANCE | Each HEAL this turn is RADIANCE | hexagon 1× |
| Deep Well `mc-m-05c` | FREE | +4 max VITAE this combat, DRAW 1 | RADIANCE 4 | glyph |
| Kind Cut `mc-m-07c` | FREE | DEAL 1, MERCY 1, DRAW 1 | MERCY 3, DRAW 1 | split tile |
| Kind Cut | PAID | DEAL 2, MERCY 2, DRAW 1 | MERCY 3, DEAL 3, DRAW 1 | |

Every other PAID line, and every name, cost, colour and picture, stays. Tried in a scratch copy on 2026-12-23.

- **Swelling Grace turns uncommon** (rank 2 to 3): two keywords on a FREE line is over the common budget. It then takes two upgrades instead of one.
- **An upgrade no longer helps Scarred Resolve:** both its lines read missing VITAE and print no number. Hastened Reckoning now has one to grow, so the count of cards an upgrade cannot help stays 18.
- **Half rounds down,** as Shared Mending's does.
- **Kindled Prayer needs one engine verb:** each HEAL this turn is RADIANCE, at its own DEAL.
- **The marks need a small screen change.** `freeFace` learns to read `= half your X` against `= your X`, and a PAID `with 2× DEAL` that FREE leaves out as 1×.
- **Not measured.** The win-rate run measures the Merciful after the merge.

### The Elementalist's voted lines (T, 2026-12-23)

T's verdict on the ballot `health-elementalist-2026-12-22`, pasted and marked complete: picks P-05b, P-08b, M-01a, M-04k and M-09a, and T's own line for P-09. The pasted text is in `plan/ballots/rehearsal-elementalist.md`. Numbers are base values.

| Card | Line | Today | After | Mark |
|---|---|---|---|---|
| Call Lightning Twice `el-p-05b` | FREE | STORM 1, DEAL = foe's STORM | STORM 2 | glyph |
| Call Lightning Twice | PAID | The foe loses VITAE = foe's STORM, twice. EXILE | DEAL 2× foe's STORM. EXILE | |
| Stir the Thundersnow `el-p-08b` | FREE | GUARD = foe's BLIZZARD + STORM | BLIZZARD 2, STORM 1 | split tile |
| Hurl Your Fire `el-p-09a` | FREE | DEAL 2 + your INFERNO | INFERNO 2, STORM 1 | split tile |
| Douse the Flames `el-m-01a` | FREE | Remove your INFERNO | HEAL 1× your INFERNO, remove your INFERNO | hexagon 1× on the HEAL glyph |
| Weave the Three `el-m-04a` | FREE | INFERNO 1, BLIZZARD 1, STORM 1 | the same line | one hexagon, 1; all three PAID amounts pilled |
| Spit Fire `el-m-09c` | FREE | Move half your INFERNO to the foe | HEAL = half your INFERNO, move half your INFERNO to the foe | one hexagon, ½ |
| Spit Fire | PAID | HEAL = your INFERNO, move all your INFERNO to the foe | HEAL = your INFERNO, move 1× your INFERNO to the foe | |

Every other PAID line, and every name, cost, colour and picture, stays. Tried in a scratch copy on 2026-12-24.

- **Stir the Thundersnow's PAID gets no EXILE.** T asked for it only if the Elementalist scores too high, and ruled "leave it off" on the report of 2026-12-24.
- **Call Lightning Twice's PAID is one DEAL now.** WARD soaks it and VULNERABLE raises it; "the foe loses" did neither. It is a Spell, so it keeps EXILE.
- **An upgrade now helps Stir the Thundersnow:** its FREE line has numbers. The cards an upgrade cannot help go from 18 to 17.
- **Half rounds down.**
- **The marks need a small screen change.** `freeFace` reads one amount printed in every place as one hexagon. A line with "or" still shows both.

| The plain Elementalist deck against the Creditor | Today | After |
|---|---|---|
| even stats | 48% | 54% |
| body and mind | 71% | 75% |
| all body | 84% | 86% |

Authored foe VITAE, 300 runs a cell, the mean of seeds 1 and 1001; a scratch run, not a committed measurement.

## Acceptance

- **A8** The first pair-bridge ballot, the Defender and Blood Price: Session 0, ten slot pitches, the ballot, T's verdicts in its ledger, and the trial set plotted (attended).
- **A9** The fifth family's Session 0 is in a new ledger `plan/ballots/rehearsal-<family>.md` (attended). Held until Chapter 1 is complete; T then pitches a fresh fantasy.
- **A14** The six Elementalist cards print and do the lines T voted at every upgrade level, every other line of theirs is unchanged, and each wears the mark in the table.

## Open questions

1. Confirmed by T (2026-12-21): B5 is delivered by lane-creator v1 and 134.3 closes (this PR carries the close).
2. Confirmed by T (2026-12-21): bridges cross families, starting with the Chosen's pair (Defender and Blood Price).
3. Confirmed by T (2026-12-21): a bridge card is offered when either of its lanes is open.
4. Confirmed by T (2026-12-21): T picks the cards from the probe's report; the ballot rewrites FREE lines only (default stands).
5. Confirmed by T (2026-12-21): "Defer. I want to do something fresh once we get Chapter 1 completed". Rot and Omen and Loaded Dice are dropped as the default pitches. The fifth family's Session 0 (A9, 323.9) is Held until Chapter 1 is complete, and T then pitches a fresh fantasy.

## Chunks

Measure: 3 open · 11 closed · next A15

- [ ] **323.8** The first pair bridge: the Defender and Blood Price (attended) · M · closes A8 · needs — · alias: LS1h
  - `/lane-creator` step 11: Session 0 for the pair (which keywords meet), ten slot pitches, thirty candidates, the vote, the verdicts, sims, revisions, and T's `/plot` of the trial set listed in both lanes.
  - Measure: the bridge ledger holds every step's section; the trial set is a roadmap row.
- [ ] **323.9** The fifth family's Session 0 (attended, held until Chapter 1 is complete) · S · closes A9 · needs — · alias: LS1i
  - `/lane-creator` step 1, opened on T's fresh fantasy, pitched once Chapter 1 is complete (T, 2026-12-21: "I want to do something fresh once we get Chapter 1 completed").
  - Measure: the new ledger's Session 0 section is written with T's rulings.

**Gate note:** tests run capped (vitest `--maxWorkers=2`, jest `--maxWorkers=1`), never a bare `npm run verify`. 323.1 to 323.3 touch `src/Combat/**` or `src/Cards/**`, so each also runs the mobile gate (AGENTS.md, cross-package checklist).
- [ ] **323.13** The Elementalist's voted lines · S · closes A14 · needs — · alias: LS1m
  - Owns `Cards/library/elementalist.cards.ts` and its test, the count in `card-upgrade-law.engine.test.ts`, and in mobile `free-face.engine.ts` with its test and the `card-text-parsers` snapshot.
  - No foe, relic or engine number changes.
