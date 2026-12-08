---
date: 2026-12-08
---
## Add plan/191-dt1-card-draft-tuning.md
~~~ section Why
- **T, 2026-12-08, in `/oversight`:** "I would just like lane creator to pitch cards closer to what I would like." And: "I also like the variations of the same card. So 3 pitches of the same card with just different numbers, is not what I would like." Then, asked what else goes in: a short why on keeps, liked cards kept as a reserve, and a liked new draft counting as a hit on the A/B ballot (all three, 2026-12-08). T calls what is learned *guidance*, not rules: "That can change as there are more notes created." Asked whether a ballot should let T mark "I like this pitched card, but I am choosing the other one": yes, in this plot.
- **Where the automated rounds stand.** The card judge failed its floor twice (191.3, 191.7: 30% of slots against a 50% floor), and the first round (191.4, 2026-12-07) proposed nothing under it. T's taste reaches the drafting step only by hand today. This plot takes the direct route: T's own notes become staged guidance, and T, not the judge, measures it on a blind ballot.
~~~
~~~ section Design
- **T's taste, by the direct route (T, 2026-12-08).** Three additions, beside the automated rounds rather than instead of them:
  - **Liked, not chosen.** A card-family ballot gives each candidate a second, optional box: "liked, not chosen". The slot's verdict line gains `| liked: <ids>` when any is ticked and is unchanged when none is, so every verdict already in D1 and every ledger still reads. `scripts/skill-tune/card-data.mjs` reads the segment into a `liked` list per slot; a liked candidate is a near miss (on target, beaten by the keep), a plain cut is off target. Narrator ballots do not show the box: it is on for a ballot whose data asks for it, and card families ask [T to confirm #3].
  - **A short why on a keep.** Beside each keep, an optional one-line reason (a few words: "cleanest trigger", "the PAID jump feels right"). It adds `| reason: <text>` after `liked:` and before `note:`; a reason is not an edit, so a keep with a reason and no note is still clean. `card-data.mjs` reads it as `reason`. A keep with no note and no reason says only "this one"; a reason says what made it right, which the note pass learns from as it does from notes.
  - **The reserve.** Every liked-not-chosen card, and every new draft T keeps on either A/B ballot, joins `plan/ballots/card-reserve.md`, regenerated from the ledgers by `node scripts/skill-tune/card-reserve.mjs` (never hand-edited): the card's text, its family, slot and ballot, and why it is there (liked, or kept on an A/B ballot). Step 3 of `/lane-creator` reads it: where a reserved card fits a new slot's job, it may stand as one of the slot's candidates, as it is or reworked to the new family's rulings, under a fresh id like any candidate. A reserved card is ballot material only; it reaches the game only as a keep on a later ballot (D88, D99).
  - **The note pass.** A session reads every slot note and family-wide note in the four card ledgers (and liked marks, once any exist) and drafts guidance lines for `docs/lane-creator-drafting.md`, staged as `plan/ballots/tuning/card-guidance-<YYYY-MM-DD>.md`. Each line is worded as guidance ("prefer", "lean toward", "avoid"), never as a rule, and cites the notes it comes from (ledger and slot id). The first line is T's stated preference, in T's sense: a slot's three candidates are three different ideas for the slot's job, never one idea at three sets of numbers. Nothing is applied: T rules line by line in 191.5. A line may be replaced when later notes disagree with it.
  - **The A/B ballots.** After T adopts guidance, an attended session redrafts the slots of a closed family under it and puts them on a blind ballot beside the slot's original candidates, shuffled and unlabelled. T keeps one per slot as on any card ballot, and may mark liked cards. The result counts a slot as a hit when T kept or liked a new draft in it (T, 2026-12-08: liked counts as a hit). The headline is hits over slots; keeps alone and liked marks alone are reported beside it, per slot and overall, with the slot count. It replaces the judge as the measure of the guidance until a judge passes its floor. Confirmed by T (2026-12-08): run it twice, on the family with the most notes and the family with the least, "to try to get an idea of my preferences". By `card-data.mjs`, the Elementalist has the most (20 of 30 slots carry a note, plus one family-wide note) and Blood Price the least (none). So there are two ballots of thirty slots each: Blood Price, which the guidance never learned from (does the guidance carry to a family T wrote nothing about?), and the Elementalist, whose notes the guidance is built from (do the drafts now land where T's notes pointed?). Each result is reported on its own and side by side, never pooled.
- **Nothing reaches the game.** The A/B ballots' new drafts are ballot material: a kept new draft is recorded in the result, not added to the family's keeps, the card library or any lane (D88, D99). Moving a kept draft into the game is a separate step by T's word.
~~~
~~~ acceptance
- **A?liked** A card-family ballot shows a "liked, not chosen" box on each candidate and an optional reason line beside each keep; ticking a box adds `| liked: <ids>` and a reason adds `| reason: <text>` to the slot's verdict line, and leaving both blank leaves the line exactly as today; `card-data.mjs` returns `liked` and `reason` per slot, counts a keep with only a reason as clean, and reads every existing ledger unchanged; a narrator ballot shows neither; tests pin all of it.
- **A?reserve** `node scripts/skill-tune/card-reserve.mjs` writes `plan/ballots/card-reserve.md` from the ledgers: every liked-not-chosen card and every new draft kept on an A/B ballot, with its text, family, slot, ballot and why; a test pins it on a fixture ledger; step 3 of `/lane-creator` names the file and how a reserved card may stand as a candidate.
- **A?notes** `plan/ballots/tuning/card-guidance-<date>.md` stages draft guidance lines for `docs/lane-creator-drafting.md`, each worded as guidance and citing the ledger notes it comes from, the first being T's three-different-ideas preference; `docs/lane-creator-drafting.md` itself is unchanged by the chunk.
- **A?abballot** Two blind A/B ballots on the ballot shell, one for Blood Price and one for the Elementalist, each hold, for each slot of its family, its original candidates and as many new drafts written under the adopted guidance, shuffled with no mark of which is which; each key (which ids are new) is kept out of the page T votes on (attended).
- **A?abresult** T's two A/B verdicts are in their families' ledgers, and each ballot's A/B result, side by side and not pooled (hits, where a slot is a hit when T kept or liked a new draft in it, and keeps and liked marks apart, per slot and overall, with the slot count) is in the guidance proposal file, with T's word on whether the guidance stays, changes or goes (attended).
~~~
~~~ chunks
- [ ] **191.?liked** A "liked, not chosen" box and a short why on keeps, on card ballots · S · closes A?liked · needs — · alias: DT1h
  - `plan/ballots/ballot-shell.html` (the second box beside the keep box, on when the ballot's data sets it; the optional reason line beside a keep; the verdict line's `| liked:` then `| reason:` segments after `cut:` and before `note:`, a `|` typed in a reason replaced so the line still parses), `scripts/ballot-kit.test.mjs` (the box and the reason on and off, the line with and without each), `scripts/skill-tune/card-data.mjs` and its test (the `liked` list and `reason`; a keep with only a reason is clean; the four ledgers still parse), `plan/ballots/README.md` ("Adding the next ballot": card families turn it on; "Reading a verdict back": the segment), and step 3 of `.claude/commands/lane-creator.md` (the ballot turns it on).
  - Existing ballot pages are not rebuilt; the next card ballot is the first to carry it.
  - Measure: `node --test scripts/ballot-kit.test.mjs` and the card-data test pass; a fixture line with `| liked: P-01b | reason: cleanest trigger` reads as one liked id and a clean keep with its reason.
- [ ] **191.?reserve** The reserve: liked cards kept for later slots and lanes · S · closes A?reserve · needs 191.?liked · alias: DT1l
  - `scripts/skill-tune/card-reserve.mjs` and its test (a fixture ledger with two liked cards gives two reserve entries; a ledger with none gives none); the generated `plan/ballots/card-reserve.md` (empty today, since no ballot has a liked mark yet), with a header saying it is generated; one line in step 3 of `.claude/commands/lane-creator.md` and in `docs/lane-creator.md` naming it; one line in step 5 (the verdicts) to regenerate it after a card ballot closes. The A/B ballots' kept drafts join it once DT1k records them (the script reads each A/B key in its ledger).
  - Measure: the test passes; the file regenerates byte for byte from the ledgers.
- [ ] **191.?notes** The note pass: T's ballot notes drafted into staged guidance · S · closes A?notes · needs — · alias: DT1i
  - Read every note and keep reason in `plan/ballots/rehearsal-{blood-price,elementalist,defender,merciful}.md` (slot notes and family-wide notes; Blood Price's table rows; reasons exist only on ballots after DT1h) through `card-data.mjs`, group them by what they ask of a draft (wording, numbers, triggers, caps, PAID against FREE, Spells, variety), and write one guidance line per group that two or more notes share, plus T's three-different-ideas line first. A one-off note stays a one-off: it is listed under "Not drafted" with why.
  - Write `plan/ballots/tuning/card-guidance-<date>.md`: the proposed text of `## Guidance` as a diff, each line with its sources, and the "Not drafted" list. No model scores anything; no change to `docs/lane-creator-drafting.md`.
  - Measure: the proposal file exists; every guidance line cites at least one ledger slot or family note; the first line is the variety line.
- [ ] **191.?ab** The A/B ballots: the guidance tested on the family with the fewest notes (Blood Price) and the one with the most (the Elementalist) (attended) · L · closes A?abballot · needs 191.5, 191.?liked · alias: DT1j
  - A session T starts, as step 3 of `/lane-creator` with the adopted guidance, once per family (Blood Price first, then the Elementalist; one session may do both): new drafts for each slot of the family (as many as the slot's original candidates), the ballot data file with originals and drafts shuffled under neutral ids and the liked box on, the key in the ledger only, the `BALLOTS` entry. Every draft meets step 3's rules as any candidate does. The Elementalist's drafts are written under the guidance only, never from its slot notes directly, so the ballot tests the guidance and not a copy of the notes.
  - Land it as the plan PR and send T both ballot links.
  - Measure: each ballot opens with every slot of its family, its candidates unlabelled; each key accounts for every id.
- [ ] **191.?abresult** T votes both A/B ballots and the results are recorded (attended) · S · closes A?abresult · needs 191.?ab · alias: DT1k
  - T votes both on the phone; the session reads each `final` verdict (step 5 of `/lane-creator`), writes it into its family's ledger, joins it to its key, and writes both A/B results, side by side, into the guidance proposal file (a slot is a hit when a new draft was kept or liked), and regenerates the reserve. T says whether the guidance stays, changes or goes; the session applies T's word to `docs/lane-creator-drafting.md` and records it.
  - Measure: the proposal file carries both results, each with its slot count, and T's word, and the guidance file matches it.
~~~
~~~ questions
- [T to confirm #3] The "liked, not chosen" box is shown on card-family ballots only. Or: on every ballot, narrator ballots included.
- Confirmed by T (2026-12-08), #4: two A/B ballots, all thirty slots each: Blood Price (fewest notes: none) and the Elementalist (most notes: 20 slot notes and one family-wide note).
~~~

## Edit plan/191-dt1-card-draft-tuning.md
~~~ old
- **Drafts stay in the scratchpad.** A drafted candidate is scoring material. None is committed, named, put on a ballot or put in the game (D88, D99).
~~~
~~~ new
- **Drafts stay in the scratchpad.** A drafted candidate is scoring material. None is committed, named, put on a ballot or put in the game (D88, D99). The one exception is the A/B ballots (191.?ab, T, 2026-12-08), whose drafts go on a ballot for T's vote and still never into the game.
~~~

## Edit plan/191-dt1-card-draft-tuning.md
~~~ old
- [ ] **191.5** T rules on the first proposal (attended) · S · closes A7 · needs — · alias: DT1e
  - T reads the three before-and-after drafts and the diff, and adopts, adopts in part or rejects. The session applies T's word to the guidance file and records it in the proposal file.
~~~
~~~ new
- [ ] **191.5** T rules on the first proposal (attended) · S · closes A7 · needs 191.?notes · alias: DT1e
  - T reads the note pass's staged guidance (191.?notes) line by line, and adopts, edits or cuts each line. The 2026-12-07 round proposed nothing (its judge is below the floor), so its file records only that T saw it. The session applies T's word to the guidance file and records it in both proposal files.
~~~

## Edit plan/README.md
~~~ old
- **191.6** · DT1f: each closed card ballot asks for the next round (T, `/plot asap`, 2026-11-30)
~~~
~~~ new
- **191.6** · DT1f: each closed card ballot asks for the next round (T, `/plot asap`, 2026-11-30)
- **191.?liked** · DT1h: a "liked, not chosen" box on card-ballot candidates (T, `/plot asap`, 2026-12-08)
- **191.?notes** · DT1i: T's ballot notes drafted into staged guidance (T, `/plot asap`, 2026-12-08)
- **191.?reserve** · DT1l: liked cards kept in a reserve for later slots and lanes (T, `/plot asap`, 2026-12-08)
~~~

## Edit plan/README.md
~~~ old
- **191.5** · attended: T rules on the first card-drafting tuning proposal (DT1e) · since: 2026-11-30 · until: T's word · max_age: 45d
~~~
~~~ new
- **191.5** · attended: T rules on the first card-drafting tuning proposal and the note pass's staged guidance (DT1e) · since: 2026-11-30 · until: T's word · max_age: 45d
- **191.?ab** · attended: a session T starts drafts the two card A/B ballots, Blood Price and the Elementalist (DT1j) · since: 2026-12-08 · until: T's word · max_age: 45d
- **191.?abresult** · attended: T votes the two card A/B ballots and rules on the guidance (DT1k) · since: 2026-12-08 · until: T's word · max_age: 45d
~~~

## Edit plan/README.md
~~~ old
| planned (**Asap**: 191.6) |
~~~
~~~ new
| planned (**Asap**: 191.6, 191.?liked, 191.?notes and 191.?reserve) |
~~~
