# 191 — Card drafting learns from T's ballot picks

> After every card-family ballot T closes, a tuning round reads the picks and notes, proposes small edits to the guidance `/lane-creator` drafts candidates from, and stages them for T only when they score strictly better on a family the round never saw.

## Why

### Sources

- **T, 2026-11-30:** "Plot what this would look like in order to continuously enhance our ballots (we'd have to focus on the card ledgers though, right?)", then "Card ledgers first", then "Separately" (this spec is the card half; narration is spec 190, plotted the same day in its own PR).
- **T, 2026-11-30, in session:** on the Asap lane ("Both asap"); the engine is picked from spec 190's trial ("Trial both, then pick").
- **T, 2026-10-23 (D102):** lane-creator v2 waits "until we do this process a few more times and see how we can make it better and see if there's more room for automation". Four families have now been through the ballot.
- **SkillOpt** (Microsoft Research, MIT, `github.com/microsoft/SkillOpt`): the method is summarised in spec 190, Why.

### What exists today

- **The flow.** `docs/lane-creator.md` (lane-creator v1) and `.claude/commands/lane-creator.md`. Step 3 drafts three candidates per slot, ninety per family. The rules a draft meets are spread over those two files, `docs/card-spec.md` and `docs/card-voice.md`.
- **The picks.** Four ledgers, `plan/ballots/rehearsal-{blood-price,elementalist,defender,merciful}.md`. Defender, Elementalist and Merciful record one line per slot (`P-01: KEEP P-01a (red) | cut: P-01b, P-01c | note: No max`); Blood Price records its thirty keeps as a table per sub-lane. Each ledger also holds the slot pitches and T's Session 0 rulings.
- **The candidates.** Each family's `rehearsal-<family>.ballot.html` holds the text T voted on, in its `CARDS` data (`id`, `type`, `free`, `paid`, `why`).
- **How a note becomes a rule today.** By hand: "No max" (T, 2026-10-26) and the Spell rule (T, 2026-10-29) were written into `docs/lane-creator.md` by the session that heard them.
- **The keep rate cannot move.** T keeps one candidate per slot, so "kept 29 of 90" is the same for a good ballot and a poor one. This spec measures two other things (Design, "The score").
- **Nothing learns from a pick.** No script reads a keep against its cuts.
- **Related, not replanned.** 134.3 (card-creator workflow, owner-led) and 134.4 (card sessions) are T's sessions. This spec never drafts a card for the game.

## Design

- **The target is one new file.** `docs/lane-creator-drafting.md`, "Learned from T's picks", empty at first. Step 3 of `/lane-creator` reads it after the rules it already reads. A tuning round may propose edits to that file only; `docs/lane-creator.md`, `docs/card-spec.md` and `docs/card-voice.md` are frozen to the round [T to confirm #1].
- **The data.** `scripts/skill-tune/card-data.mjs` joins each ledger to its ballot page and emits one record per slot: family, sub-lane, slot id, the slot pitch, the three or four candidates (type, FREE, PAID, why), the kept id, the cut ids, T's note, and whether the keep is **clean** (no note) or **edited** (a note changes it). Generated on demand, never committed.
- **The split is by family.** A round tunes on three families and is scored on the fourth, each family taking a turn as the held-out one. A new family joins the rotation when its ballot closes.
- **The score has two parts.**
  - **Judge top pick:** for a held-out slot, a judge prompt sees the slot pitch, the family's rulings and the candidates, unlabelled and shuffled, and names the one T would keep. Chance is one in three.
  - **Draft against keep:** the round drafts a fresh candidate for the slot from the pitch, the rulings and the guidance; the judge sees it beside T's kept card. A draft scores when the judge cannot tell it from the keep or prefers it.
- **The live number.** Clean keeps per ballot: the share of slots T keeps with no note. It is printed for every closed family and is the number a tuned guidance should raise on the next real ballot. It is reported, never gated.
- **The judge is measured before it is trusted.** Its top-pick agreement with T is reported per held-out family with the slot count. Below the floor (default 50% across the rotation) the round reports "not measurable" and proposes nothing [T to confirm #2].
- **A round.** As spec 190's: draft, collect the misses with T's notes, propose at most three small edits to the guidance file, score each candidate on the held-out family, keep only a strict improvement. The engine is the one T picks in spec 190; this spec builds no second engine.
- **Staged, never applied.** A round writes `plan/ballots/tuning/card-drafting-<YYYY-MM-DD>.md`: the diff of the guidance file, the scores per held-out family, the judge's agreement, and three before-and-after drafts. Its PR never carries the edit to the guidance file, because a `loop:pr` PR merges without T (D95). T adopts or rejects in an attended session.
- **Drafts stay in the scratchpad.** A drafted candidate is scoring material. None is committed, named, put on a ballot or put in the game (D88, D99).
- **Colours.** Candidates voted before CL1 carry a colour (Blood Price, Elementalist). The data drops every colour, `job` and name field, so the judge and the drafts see text only (D110).
- **Continuous.** Step 5 of `/lane-creator` (the verdicts) gains one line: run the status from spec 190, and when the card target shows new slots, run a round before the next family's step 3.

### Decisions made upfront (do not ask)

- The staging rule is spec 190's proposed decision (tuned text is staged and adopted only by T's word; strict improvement on held-out data; a judge below its floor proposes nothing). This spec follows it and adds none.
- A round edits no file under `axiomancer-mechanics/` or `axiomancer-mobile/`, and no ballot or ledger.
- The reports are measurements, not gated baselines (D57).
- The model is reached the way spec 190 settles it, under the same cap per round.

### Out of scope

- Slot pitches (step 2), the sims (step 6) and the revisions (step 7).
- Any ballot kind other than card families.
- A change to lane-creator's steps beyond the two lines named above.

## Acceptance

- **A1** `node scripts/skill-tune/card-data.mjs` prints one record per slot for all four families with a count per family; a test pins Defender's P-01 (keep P-01a, cuts P-01b and P-01c, note "No max", edited) and Blood Price's table form, and fails on a verdict line or a `CARDS` entry it cannot read.
- **A2** No record carries a colour, a `job` or a card name; a test pins it on the two families voted before CL1.
- **A3** `docs/lane-creator-drafting.md` exists with its header and no guidance, and step 3 in `.claude/commands/lane-creator.md` and `docs/lane-creator.md` names it.
- **A4** The judge's top-pick agreement with T is reported per held-out family with the slot count, beside chance, and the run reports "not measurable" below the floor. The same report prints clean keeps per family.
- **A5** A tuning round writes `plan/ballots/tuning/card-drafting-<date>.md` with the diff, the scores per held-out family, the judge's agreement and three before-and-after drafts, and proposes nothing when no candidate beats the current guidance.
- **A6** A test fails when a tuning round's change set touches `docs/lane-creator-drafting.md` outside an attended adoption, any ballot or ledger, or any file under the two game packages.
- **A7** T's word on the first proposal (adopt, adopt in part, reject) is recorded in the proposal file, and the guidance file matches it (attended).
- **A8** The status script from spec 190 counts card slots newer than the last ruled proposal; step 5 of `/lane-creator` names it; a test pins the count on a fixture ledger.

## Open questions

1. [T to confirm #1] May a round propose edits only to the new guidance file? Default: yes, the flow, the card spec and the card voice are frozen. Or: `docs/lane-creator.md` too, still staged.
2. [T to confirm #2] The judge's floor. Default: it names T's keep in 50% of held-out slots across the rotation (chance is 33%). Or: another number; or no floor, with the agreement printed beside every score.
3. This spec waits on spec 190: 191.3 uses its judge harness (190.2) and 191.4 its engine (T's pick, 190.5). Spec 190 is in another open PR, so 191.3 carries `needs —` and a Held line instead; the line goes when 190.5 closes.

## Chunks

Measure: 8 open · 0 closed · next A9

- [ ] **191.1** Pick records from the four family ledgers and their ballots · M · closes A1, A2 · needs — · alias: DT1a
  - `scripts/skill-tune/card-data.mjs` and its test in the root `npm test`. Reads the four ledgers and the four ballot pages; writes nothing to the repo.
  - Measure: a count of slots, clean keeps and edited keeps per family is printed.
- [ ] **191.2** The learned drafting guidance, one file step 3 reads · S · closes A3 · needs — · alias: DT1b
  - The empty file with its header (what it is, who may edit it), and one line in each of the two lane-creator files. No rule is moved or reworded.
  - Measure: the file exists and both step 3 texts name it.
- [ ] **191.3** The card judge, one family held out at a time · M · closes A4 · needs 191.1 · alias: DT1c
  - Waits on spec 190 (Open question 3): built on its judge harness and model call. The report goes to `docs/reports/skill-tune/card-judge.md` with the commit it ran on.
  - Measure: agreement per held-out family beside chance, clean keeps per family, and "measurable" or "not measurable".
- [ ] **191.4** The first tuning round on card drafting, staged · M · closes A5, A6 · needs 191.2, 191.3 · alias: DT1d
  - One round with the engine T picked in spec 190; the proposal file; the test of A6.
  - Measure: a proposal file exists with its scores, or the run reports that no candidate beat the current guidance.
- [ ] **191.5** T rules on the first proposal (attended) · S · closes A7 · needs 191.4 · alias: DT1e
  - T reads the three before-and-after drafts and the diff, and adopts, adopts in part or rejects. The session applies T's word to the guidance file and records it in the proposal file.
  - Measure: the proposal file carries T's word and the guidance file matches it.
- [ ] **191.6** Each closed card ballot asks for the next round · S · closes A8 · needs 191.5 · alias: DT1f
  - The card target in the status script, its test, and one line in step 5 of `/lane-creator`.
  - Measure: on a fixture ledger with three new slots the status prints 3.
