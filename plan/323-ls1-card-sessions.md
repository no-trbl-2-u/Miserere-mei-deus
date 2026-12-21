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

## Acceptance

- **A1** `docs/reports/measured/latest.md` carries the Defender's and the Merciful's test-deck columns and their 20-of-30 sampled families, regenerated by the measured-truth job.
- **A2** A new report, `docs/reports/cards/free-lines.md`, lists every lane card's FREE line with its empty-state and primed-state outcome and its flag, generated by one command, with a test that pins a flagged and an unflagged fixture card. Its second table lists every lane card whose FREE line does a different effect from its PAID line (a different number, duration, glyph or cost, or a keyword read only as a condition, does not count); the test pins one card that is on that list and one that is not.
- **A3** A card listed in two lanes is counted once in the reward pool, is credited to both lanes in the reward-lane shares, and passes the character deck check for either lane; a test pins all three with fixture lanes.
- **A4** Blood Price's health pass: T's verdicts on its flagged FREE lines are in its ledger, and the build is plotted (attended).
- **A5** The Defender's health pass, as A4 (attended).
- **A6** The Merciful's health pass, as A4, with T's word on its empty slots E-05 and M-03 (attended).
- **A7** The Elementalist's health pass, as A4 (attended).
- **A8** The first pair-bridge ballot, the Defender and Blood Price: Session 0, ten slot pitches, the ballot, T's verdicts in its ledger, and the trial set plotted (attended).
- **A9** The fifth family's Session 0 is in a new ledger `plan/ballots/rehearsal-<family>.md` (attended). Held until Chapter 1 is complete; T then pitches a fresh fantasy.

## Open questions

1. Confirmed by T (2026-12-21): B5 is delivered by lane-creator v1 and 134.3 closes (this PR carries the close).
2. Confirmed by T (2026-12-21): bridges cross families, starting with the Chosen's pair (Defender and Blood Price).
3. Confirmed by T (2026-12-21): a bridge card is offered when either of its lanes is open.
4. Confirmed by T (2026-12-21): T picks the cards from the probe's report; the ballot rewrites FREE lines only (default stands).
5. Confirmed by T (2026-12-21): "Defer. I want to do something fresh once we get Chapter 1 completed". Rot and Omen and Loaded Dice are dropped as the default pitches. The fifth family's Session 0 (A9, 323.9) is Held until Chapter 1 is complete, and T then pitches a fresh fantasy.

## Chunks

Measure: 9 open · 0 closed · next A10

- [ ] **323.1** The Defender and the Merciful in measured truth · M · closes A1 · needs — · alias: LS1a
  - `defender` and `merciful` join `MEASURED_DECK_LANES` with their test decks, and `defender~20of30` and `merciful~20of30` join the sampled families (EM1's pattern; `combat.measured-truth.ts` and its test). The witness plays the Defender's PAID random-discard lines when it can pay them.
  - Measure: the regenerated report carries the four new columns and its stamp; the measured-truth tests pass.
- [ ] **323.2** The FREE-line floor report · M · closes A2 · needs — · alias: LS1b
  - A probe under `axiomancer-mechanics/src/Cards/` and a script (`npm run free-lines -w axiomancer-mechanics`) write `docs/reports/cards/free-lines.md` as the Design names it, including the second table of cards whose FREE line does a different effect from the PAID line. Report only: nothing fails on a flag.
  - Measure: the report lists 119 lane cards; the test pins one flagged and one unflagged fixture card, and one card on the FREE-differs-from-PAID list and one off it (a same-effect different-number card, and a different-glyph card, are off it).
- [ ] **323.3** A card may sit in two lanes · S · closes A3 · needs — · alias: LS1c
  - `laneOfCard` credits every lane that lists a card; `characterProblems` accepts a two-lane card for either lane; the reward pool still lists it once. No live card changes.
  - Measure: A3's test, with two fixture lanes sharing one card.
- [ ] **323.4** Blood Price's health pass (attended) · M · closes A4 · needs 323.2 · alias: LS1d
  - `/lane-creator` step 10 on Blood Price: T picks from the report's flags (the record reads seven lines at or under grey), three ideas per picked card, the ballot, the verdicts, T's `/plot` of the build.
  - Measure: the ledger's `## Health pass` section holds every picked card's verdict; the build is a roadmap row.
- [ ] **323.5** The Defender's health pass (attended) · M · closes A5 · needs 323.1, 323.2 · alias: LS1e
  - As 323.4, on the Defender, read beside its new measured column.
  - Measure: as 323.4.
- [ ] **323.6** The Merciful's health pass and its two empty slots (attended) · M · closes A6 · needs 323.1, 323.2 · alias: LS1f
  - As 323.4, on the Merciful. T also rules whether E-05 and M-03 get cards (their own three candidates each on the same ballot) or the family stays at 29.
  - Measure: as 323.4, plus T's word on E-05 and M-03 in the ledger.
- [ ] **323.7** The Elementalist's health pass (attended) · M · closes A7 · needs 323.2 · alias: LS1g
  - As 323.4, on the Elementalist. If 191.11's A/B ballot is open, this one waits for its verdict so T never votes the same slots twice at once.
  - Measure: as 323.4.
- [ ] **323.8** The first pair bridge: the Defender and Blood Price (attended) · M · closes A8 · needs 323.3, 323.4, 323.5 · alias: LS1h
  - `/lane-creator` step 11: Session 0 for the pair (which keywords meet), ten slot pitches, thirty candidates, the vote, the verdicts, sims, revisions, and T's `/plot` of the trial set listed in both lanes.
  - Measure: the bridge ledger holds every step's section; the trial set is a roadmap row.
- [ ] **323.9** The fifth family's Session 0 (attended, held until Chapter 1 is complete) · S · closes A9 · needs 323.6, 323.7 · alias: LS1i
  - `/lane-creator` step 1, opened on T's fresh fantasy, pitched once Chapter 1 is complete (T, 2026-12-21: "I want to do something fresh once we get Chapter 1 completed").
  - Measure: the new ledger's Session 0 section is written with T's rulings.

**Gate note:** tests run capped (vitest `--maxWorkers=2`, jest `--maxWorkers=1`), never a bare `npm run verify`. 323.1 to 323.3 touch `src/Combat/**` or `src/Cards/**`, so each also runs the mobile gate (AGENTS.md, cross-package checklist).
