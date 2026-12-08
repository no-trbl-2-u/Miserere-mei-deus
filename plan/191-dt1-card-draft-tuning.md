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

- **T, 2026-12-08, in `/oversight`:** "I would just like lane creator to pitch cards closer to what I would like." And: "I also like the variations of the same card. So 3 pitches of the same card with just different numbers, is not what I would like." Then, asked what else goes in: a short why on keeps, liked cards kept as a reserve, and a liked new draft counting as a hit on the A/B ballot (all three, 2026-12-08). T calls what is learned *guidance*, not rules: "That can change as there are more notes created." Asked whether a ballot should let T mark "I like this pitched card, but I am choosing the other one": yes, in this plot.
- **Where the automated rounds stand.** The card judge failed its floor twice (191.3, 191.7: 30% of slots against a 50% floor), and the first round (191.4, 2026-12-07) proposed nothing under it. T's taste reaches the drafting step only by hand today. This plot takes the direct route: T's own notes become staged guidance, and T, not the judge, measures it on a blind ballot.

## Design

- **The target is one new file.** `docs/lane-creator-drafting.md`, "Learned from T's picks", empty at first. Step 3 of `/lane-creator` reads it after the rules it already reads. A tuning round may propose edits to that file only; `docs/lane-creator.md`, `docs/card-spec.md` and `docs/card-voice.md` are frozen to the round [T to confirm #1].
- **The data.** `scripts/skill-tune/card-data.mjs` joins each ledger to its ballot page and emits one record per slot: family, sub-lane, slot id, the slot pitch, the three or four candidates (type, FREE, PAID, why), the kept id, the cut ids, T's note, and whether the keep is **clean** (no note) or **edited** (a note changes it). Generated on demand, never committed.
- **The split is by family.** A round tunes on three families and is scored on the fourth, each family taking a turn as the held-out one. A new family joins the rotation when its ballot closes.
- **The score has two parts.**
  - **Judge top pick:** for a held-out slot, a judge prompt sees the slot pitch, the family's rulings and the candidates, unlabelled and shuffled, and names the one T would keep. Chance is one in three.
  - **Draft against keep:** the round drafts a fresh candidate for the slot from the pitch, the rulings and the guidance; the judge sees it beside T's kept card. A draft scores when the judge cannot tell it from the keep or prefers it.
- **The live number.** Clean keeps per ballot: the share of slots T keeps with no note. It is printed for every closed family and is the number a tuned guidance should raise on the next real ballot. It is reported, never gated.
- **The judge is measured before it is trusted.** Its top-pick agreement with T is reported per held-out family with the slot count. Below the floor (default 50% across the rotation) the round reports "not measurable" and proposes nothing [T to confirm #2].
- **A round.** As spec 190's: draft, collect the misses with T's notes, propose at most three small edits to the guidance file, score each candidate on the held-out family, keep only a strict improvement. The engine is the one T picked in spec 190, Node (`scripts/skill-tune/round.mjs`; T, 2026-12-07); this spec builds no second engine.
- **Staged, never applied.** A round writes `plan/ballots/tuning/card-drafting-<YYYY-MM-DD>.md`: the diff of the guidance file, the scores per held-out family, the judge's agreement, and three before-and-after drafts. Its PR never carries the edit to the guidance file, because a `loop:pr` PR merges without T (D95). T adopts or rejects in an attended session.
- **Drafts stay in the scratchpad.** A drafted candidate is scoring material. None is committed, named, put on a ballot or put in the game (D88, D99). The one exception is the A/B ballots (191.11, T, 2026-12-08), whose drafts go on a ballot for T's vote and still never into the game.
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

- **T's taste, by the direct route (T, 2026-12-08).** Three additions, beside the automated rounds rather than instead of them:
  - **Liked, not chosen.** A card-family ballot gives each candidate a second, optional box: "liked, not chosen". The slot's verdict line gains `| liked: <ids>` when any is ticked and is unchanged when none is, so every verdict already in D1 and every ledger still reads. `scripts/skill-tune/card-data.mjs` reads the segment into a `liked` list per slot; a liked candidate is a near miss (on target, beaten by the keep), a plain cut is off target. Narrator ballots do not show the box: it is on for a ballot whose data asks for it, and card families ask [T to confirm #3].
  - **A short why on a keep.** Beside each keep, an optional one-line reason (a few words: "cleanest trigger", "the PAID jump feels right"). It adds `| reason: <text>` after `liked:` and before `note:`; a reason is not an edit, so a keep with a reason and no note is still clean. `card-data.mjs` reads it as `reason`. A keep with no note and no reason says only "this one"; a reason says what made it right, which the note pass learns from as it does from notes.
  - **The reserve.** Every liked-not-chosen card, and every new draft T keeps on either A/B ballot, joins `plan/ballots/card-reserve.md`, regenerated from the ledgers by `node scripts/skill-tune/card-reserve.mjs` (never hand-edited): the card's text, its family, slot and ballot, and why it is there (liked, or kept on an A/B ballot). Step 3 of `/lane-creator` reads it: where a reserved card fits a new slot's job, it may stand as one of the slot's candidates, as it is or reworked to the new family's rulings, under a fresh id like any candidate. A reserved card is ballot material only; it reaches the game only as a keep on a later ballot (D88, D99).
  - **The note pass.** A session reads every slot note and family-wide note in the four card ledgers (and liked marks, once any exist) and drafts guidance lines for `docs/lane-creator-drafting.md`, staged as `plan/ballots/tuning/card-guidance-<YYYY-MM-DD>.md`. Each line is worded as guidance ("prefer", "lean toward", "avoid"), never as a rule, and cites the notes it comes from (ledger and slot id). The first line is T's stated preference, in T's sense: a slot's three candidates are three different ideas for the slot's job, never one idea at three sets of numbers. Nothing is applied: T rules line by line in 191.5. A line may be replaced when later notes disagree with it.
  - **The A/B ballots.** After T adopts guidance, an attended session redrafts the slots of a closed family under it and puts them on a blind ballot beside the slot's original candidates, shuffled and unlabelled. T keeps one per slot as on any card ballot, and may mark liked cards. The result counts a slot as a hit when T kept or liked a new draft in it (T, 2026-12-08: liked counts as a hit). The headline is hits over slots; keeps alone and liked marks alone are reported beside it, per slot and overall, with the slot count. It replaces the judge as the measure of the guidance until a judge passes its floor. Confirmed by T (2026-12-08): run it twice, on the family with the most notes and the family with the least, "to try to get an idea of my preferences". By `card-data.mjs`, the Elementalist has the most (20 of 30 slots carry a note, plus one family-wide note) and Blood Price the least (none). So there are two ballots of thirty slots each: Blood Price, which the guidance never learned from (does the guidance carry to a family T wrote nothing about?), and the Elementalist, whose notes the guidance is built from (do the drafts now land where T's notes pointed?). Each result is reported on its own and side by side, never pooled.
- **Nothing reaches the game.** The A/B ballots' new drafts are ballot material: a kept new draft is recorded in the result, not added to the family's keeps, the card library or any lane (D88, D99). Moving a kept draft into the game is a separate step by T's word.

## Acceptance

- **A7** T's word on the first proposal (adopt, adopt in part, reject) is recorded in the proposal file, and the guidance file matches it (attended).
- **A8** The status script from spec 190 counts card slots newer than the last ruled proposal; step 5 of `/lane-creator` names it; a test pins the count on a fixture ledger.
- **A11** A card-family ballot shows a "liked, not chosen" box on each candidate and an optional reason line beside each keep; ticking a box adds `| liked: <ids>` and a reason adds `| reason: <text>` to the slot's verdict line, and leaving both blank leaves the line exactly as today; `card-data.mjs` returns `liked` and `reason` per slot, counts a keep with only a reason as clean, and reads every existing ledger unchanged; a narrator ballot shows neither; tests pin all of it.
- **A12** `node scripts/skill-tune/card-reserve.mjs` writes `plan/ballots/card-reserve.md` from the ledgers: every liked-not-chosen card and every new draft kept on an A/B ballot, with its text, family, slot, ballot and why; a test pins it on a fixture ledger; step 3 of `/lane-creator` names the file and how a reserved card may stand as a candidate.
- **A13** `plan/ballots/tuning/card-guidance-<date>.md` stages draft guidance lines for `docs/lane-creator-drafting.md`, each worded as guidance and citing the ledger notes it comes from, the first being T's three-different-ideas preference; `docs/lane-creator-drafting.md` itself is unchanged by the chunk.
- **A14** Two blind A/B ballots on the ballot shell, one for Blood Price and one for the Elementalist, each hold, for each slot of its family, its original candidates and as many new drafts written under the adopted guidance, shuffled with no mark of which is which; each key (which ids are new) is kept out of the page T votes on (attended).
- **A15** T's two A/B verdicts are in their families' ledgers, and each ballot's A/B result, side by side and not pooled (hits, where a slot is a hit when T kept or liked a new draft in it, and keeps and liked marks apart, per slot and overall, with the slot count) is in the guidance proposal file, with T's word on whether the guidance stays, changes or goes (attended).

## Open questions

1. [T to confirm #1] May a round propose edits only to the new guidance file? Default: yes, the flow, the card spec and the card voice are frozen. Or: `docs/lane-creator.md` too, still staged.
2. [T to confirm #2] The judge's floor. Default: it names T's keep in 50% of held-out slots across the rotation (chance is 33%). Or: another number; or no floor, with the agreement printed beside every score.
3. Resolved (T, 2026-12-01, "flip it"): 191.3 measures the card judge now, on spec 190's judge harness (190.2, on `main`), before T picks an engine; 191.4 needs T's engine pick (190.5).
4. [T to confirm #3] The "liked, not chosen" box is shown on card-family ballots only. Or: on every ballot, narrator ballots included.
5. Confirmed by T (2026-12-08), #4: two A/B ballots, all thirty slots each: Blood Price (fewest notes: none) and the Elementalist (most notes: 20 slot notes and one family-wide note).

## Chunks

Measure: 7 open · 8 closed · next A16

- [ ] **191.5** T rules on the first proposal (attended) · S · closes A7 · needs 191.10 · alias: DT1e
  - T reads the note pass's staged guidance (191.10) line by line, and adopts, edits or cuts each line. The 2026-12-07 round proposed nothing (its judge is below the floor), so its file records only that T saw it. The session applies T's word to the guidance file and records it in both proposal files.
  - Measure: the proposal file carries T's word and the guidance file matches it.
- [ ] **191.6** Each closed card ballot asks for the next round · S · closes A8 · needs 191.5 · alias: DT1f
  - The card target in the status script, its test, and one line in step 5 of `/lane-creator`.
  - Measure: on a fixture ledger with three new slots the status prints 3.
- [ ] **191.8** A "liked, not chosen" box and a short why on keeps, on card ballots · S · closes A11 · needs — · alias: DT1h
  - `plan/ballots/ballot-shell.html` (the second box beside the keep box, on when the ballot's data sets it; the optional reason line beside a keep; the verdict line's `| liked:` then `| reason:` segments after `cut:` and before `note:`, a `|` typed in a reason replaced so the line still parses), `scripts/ballot-kit.test.mjs` (the box and the reason on and off, the line with and without each), `scripts/skill-tune/card-data.mjs` and its test (the `liked` list and `reason`; a keep with only a reason is clean; the four ledgers still parse), `plan/ballots/README.md` ("Adding the next ballot": card families turn it on; "Reading a verdict back": the segment), and step 3 of `.claude/commands/lane-creator.md` (the ballot turns it on).
  - Existing ballot pages are not rebuilt; the next card ballot is the first to carry it.
  - Measure: `node --test scripts/ballot-kit.test.mjs` and the card-data test pass; a fixture line with `| liked: P-01b | reason: cleanest trigger` reads as one liked id and a clean keep with its reason.
- [ ] **191.9** The reserve: liked cards kept for later slots and lanes · S · closes A12 · needs 191.8 · alias: DT1l
  - `scripts/skill-tune/card-reserve.mjs` and its test (a fixture ledger with two liked cards gives two reserve entries; a ledger with none gives none); the generated `plan/ballots/card-reserve.md` (empty today, since no ballot has a liked mark yet), with a header saying it is generated; one line in step 3 of `.claude/commands/lane-creator.md` and in `docs/lane-creator.md` naming it; one line in step 5 (the verdicts) to regenerate it after a card ballot closes. The A/B ballots' kept drafts join it once DT1k records them (the script reads each A/B key in its ledger).
  - Measure: the test passes; the file regenerates byte for byte from the ledgers.
- [ ] **191.10** The note pass: T's ballot notes drafted into staged guidance · S · closes A13 · needs — · alias: DT1i
  - Read every note and keep reason in `plan/ballots/rehearsal-{blood-price,elementalist,defender,merciful}.md` (slot notes and family-wide notes; Blood Price's table rows; reasons exist only on ballots after DT1h) through `card-data.mjs`, group them by what they ask of a draft (wording, numbers, triggers, caps, PAID against FREE, Spells, variety), and write one guidance line per group that two or more notes share, plus T's three-different-ideas line first. A one-off note stays a one-off: it is listed under "Not drafted" with why.
  - Write `plan/ballots/tuning/card-guidance-<date>.md`: the proposed text of `## Guidance` as a diff, each line with its sources, and the "Not drafted" list. No model scores anything; no change to `docs/lane-creator-drafting.md`.
  - Measure: the proposal file exists; every guidance line cites at least one ledger slot or family note; the first line is the variety line.
- [ ] **191.11** The A/B ballots: the guidance tested on the family with the fewest notes (Blood Price) and the one with the most (the Elementalist) (attended) · L · closes A14 · needs 191.5, 191.8 · alias: DT1j
  - A session T starts, as step 3 of `/lane-creator` with the adopted guidance, once per family (Blood Price first, then the Elementalist; one session may do both): new drafts for each slot of the family (as many as the slot's original candidates), the ballot data file with originals and drafts shuffled under neutral ids and the liked box on, the key in the ledger only, the `BALLOTS` entry. Every draft meets step 3's rules as any candidate does. The Elementalist's drafts are written under the guidance only, never from its slot notes directly, so the ballot tests the guidance and not a copy of the notes.
  - Land it as the plan PR and send T both ballot links.
  - Measure: each ballot opens with every slot of its family, its candidates unlabelled; each key accounts for every id.
- [ ] **191.12** T votes both A/B ballots and the results are recorded (attended) · S · closes A15 · needs 191.11 · alias: DT1k
  - T votes both on the phone; the session reads each `final` verdict (step 5 of `/lane-creator`), writes it into its family's ledger, joins it to its key, and writes both A/B results, side by side, into the guidance proposal file (a slot is a hit when a new draft was kept or liked), and regenerates the reserve. T says whether the guidance stays, changes or goes; the session applies T's word to `docs/lane-creator-drafting.md` and records it.
  - Measure: the proposal file carries both results, each with its slot count, and T's word, and the guidance file matches it.
