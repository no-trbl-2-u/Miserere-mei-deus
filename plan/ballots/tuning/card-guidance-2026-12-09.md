# Card drafting guidance, note pass, 2026-12-09

A staged proposal (spec 191, A13, chunk 191.10). **Nothing here is applied.** `docs/lane-creator-drafting.md` is unchanged by this chunk; T rules on each line below in an attended session (191.5), and only then does a line land there. No model scored anything: this is a read of T's own notes, not a measurement (D57).

- Source: every slot note and family-wide note in the four card ledgers, read through `node scripts/skill-tune/card-data.mjs --json` on 2026-12-09.
- Notes read: 49 slot notes (Blood Price 0, Elementalist 20, Defender 19 including the M-10 cut-slot note, Merciful 10) and 2 family-wide notes (Elementalist 1, Defender 1; Merciful and Blood Price none).
- Reasons on keeps (spec 191, DT1h): none exist yet, since no ballot has carried the reason line. Liked marks: none.
- Wording: each line is guidance ("prefer", "lean toward", "avoid"), never a rule. T, 2026-12-08: "That can change as there are more notes created." A line may be replaced when later notes disagree.
- Ids are `<family>/<slot>`: `el` the Elementalist, `def` the Defender, `mer` the Merciful. Blood Price carries no notes, so no line cites it.

## Diff to docs/lane-creator-drafting.md

Replaces "None has been adopted yet." under `## Guidance` with:

```diff
 ## Guidance
 
-None has been adopted yet.
+1. Draft a slot's candidates as different ideas for the slot's job, never one idea at three sets of numbers. Two
+   candidates that differ only in their numbers, or only by one added clause, are one candidate: replace one.
+2. Lean toward a FREE line that is a small flat bundle (two fixed numbers, or one effect) and a PAID line that is the
+   same bundle at about double, with at most one new clause. Avoid a PAID line that is a different card.
+3. For a Global, prefer a PAID line that reads exactly as the FREE line does; paying is what makes it permanent.
+   Avoid "instead" and a second effect in a Global's PAID line.
+4. Where a slot's effect is a standing rhythm (grows each turn, repeats at the start of each turn), lean toward a
+   Global over a Spell or Skill.
+5. Prefer a PAID line that acts on the status directly ("Trigger the foe's STORM", "Double the foe's CHILL and
+   STORM", "Heal for your INFERNO") over a scaling formula.
+6. State VULNERABLE and REFLECT as percentages (25%, 100%), never as turns, as the other cards do.
+7. Write effects in the order they resolve: set the status up before the payoff that reads it, and say a condition
+   plainly ("If the foe attacks on its turn, REFLECT 50% before they DEAL damage").
+8. Where a slot's job wants a keyword the family lacks, name the keyword you wish you had in the candidate's `why`
+   and draft one candidate on it, rather than stretching the old keywords into a long clause.
```

## Guidance lines and their sources

1. **Variety (first, T's stated preference).** Source: T, 2026-12-08, in `/oversight`: "I also like the variations of the same card. So 3 pitches of the same card with just different numbers, is not what I would like." The ledgers show where it happens: `mer/P-02` (a and b are one RADIANCE card, b adding a GUARD), `mer/P-03` (a and c are one MERCY card, c adding GUARD), `mer/P-01` (a and b differ by two DEAL points). T keeps two different takes when it can: `mer/P-06` ("I want both, don't mix them").
2. **FREE small and flat, PAID the same bundle doubled.** Sources: `def/M-01` (FREE "DRAW 1, GUARD 4", PAID "DRAW 2, GUARD 8"), `def/M-08` (FREE "DEAL 2, THORNS 2", PAID "DEAL 4, THORNS 2, DRAW 1"), `def/E-07` (PAID "DEAL 10, THORNS 5"), `def/P-04` (FREE "REFLECT 25%, THORNS 2"), `def/M-09` (FREE "GUARD 4"), `def/M-04` (FREE "GUARD 4"), `el/P-04` (FREE "Deal 3, Chill 2"), `el/E-10` (FREE "draw 1, storm 1"), `el/M-04` (FREE "Inferno 1, chill 1, storm 1", PAID "3, 3, 3"), `mer/M-06` ("2 / 5"), `mer/M-08` ("mercy 3/5"), `mer/P-10` ("RADIANCE 5"). In each, T rewrote a clause-heavy or conditional line into flat numbers.
3. **A Global's PAID reads as its FREE.** Sources: `el/P-10` ("Globals should not read 'instead'. They should only have one paid line (reads exactly how you have the free line). The benefit of paying is that it's permanent"), `el/M-08` ("For globals, paid and free should typically be the same"), `mer/E-09`, `mer/M-06`, `mer/P-10` and `def/E-09` (a kept Global with no PAID line, or the same line).
4. **Standing rhythms become Globals.** Sources: `el/E-06` ("Turn this into a global card where it reads the storm grows by 1 extra"), `def/M-10` ("Change this card entirely to a Global that reads: 'Start of your turn: REFLECT 15%'"), `el` family note ("I'd like a new, different global: Paid: Start of your turn: Storm 1 then heal equal to the amount of storm on the foe").
5. **PAID acts on the status.** Sources: `el/P-05` ("Paid should read: Trigger the Foe's storm"), `el/P-08` ("Paid should be Double the foe's chill and storm"), `el/M-01` ("Heal for twice your inferno. Remove your inferno"), `el/M-09` ("Heal for your inferno. Move your inferno on to the foe"), `mer/P-03` ("Paid: Trigger the Foe's MERCY. EXILE."), `def/M-02` ("HEAL equal to your GUARD + your THORNS"), `def/P-07` ("Gain THORNS 3 for each card discarded").
6. **Percentages.** Sources: `def/P-03` ("Vulnerable 25% ... VULNERABLE 100%"), `def/M-03` ("Replace Vulnerable with percentages like the other cards"), `def/P-04` and `def/P-09` (REFLECT as a percentage).
7. **Order and plain conditions.** Sources: `def/P-03` ("Put the Vulnerable before the DEAL strikes"), `mer/E-08` ("Mercy first then RADIANCE"), `def/P-08` (reword to "If you took no damage this turn, deal your next THORNS damage twice"), `def/P-09` (reword to "If the foe attacks on their turn, REFLECT 50% before they DEAL damage").
8. **A missing keyword is named, not simulated.** Sources: `def/M-07` ("RETRIEVE 1 (new keyword, this will be available for all lanes, like draw)"), `mer/P-05` ("a global keyword: HURRY which ticks down all effects"), `mer/M-02` ("A new global keyword opportunity: BEFRIENDABLE (I'm open to other words though)"). T decides whether the keyword exists; the line only asks the draft to say so. A keyword is a card-spec change, so T may cut this line (T to rule in 191.5).

## Not drafted

- **"No max" / "remove the max"** (`el/P-03`, `el/P-04`, `el/P-08`, `el/P-09`, `el/E-02`, `el/E-04`, `el/E-07`, `el/E-09`, `el/M-02` and `el/M-07`, `def/P-01`, `def/P-02`): shared by twelve notes, but it is already a standing rule, "No caps" in `docs/lane-creator.md` (T, 2026-10-26), and the guidance file never overrides or repeats the rules. The notes are the history of that rule, not a new group. Nothing left to learn.
- **Spell and EXILE shapes** (`def/E-06`, `def/P-07`, `mer/P-03`, `mer/P-05`): the Spell rules (PAID is a huge impact, "EXILE." printed at the end, never "for the rest of combat") are in `docs/lane-creator.md`; the notes follow them.
- **REFLECT stacking** (`def` family note): a ruling on how the keyword behaves, for the card spec and the engine, not a drafting taste.
- **Stacking keywords** (`el/M-04`: "We need to discuss what it means to stack these keywords"): an open design question, not guidance.
- **One-offs, each a single note with no second like it:** `el/M-05` ("Each unique element?"), `def/P-06` (FREE and PAID rewritten wholly, a different card), `def/E-09` (lose 3 VITAE for THORNS 3: a self-cost Global, once), `mer/E-09` ("Whenever you heal past your max, draw a card"), `mer/P-09` ("Guard x where X is equal to your VITAE missing"), `mer/P-06` ("I want both" is a MERGE, cited in line 1 only), `def/M-04` (PAID "You don't lose your GUARD at the end of the enemy's turn" is one card's idea), `def/M-09` (a discard-triggered THORNS, once).
- **Blood Price:** thirty clean keeps, no notes, no reasons. It has nothing to learn from and is the family the A/B ballot (191.11) will test the guidance on.

## Ruling (191.5)

Stand-in for T (2026-12-21), in T's overnight session: T was asleep and asked for a stand-in to make T's calls as
draft PRs. Nothing here is T's word until T merges the PR that carries it; T may edit or close it. The ruling: **adopt
in part** (six lines as drafted, three edited, none cut). `docs/lane-creator-drafting.md` now holds the lines below.

- Ballots seen: blood-price-2026-09-30, elementalist-2026-10-22, defender-2026-10-26, merciful-2026-10-29

| Line | Ruling | Why |
|---|---|---|
| 1. Variety | Stand-in for T (2026-12-21): adopt | It is T's own words from 2026-12-08, and the Merciful ledger shows the three-numbers trap. |
| 2. FREE flat, PAID doubled | Stand-in for T (2026-12-21): adopt, edited | T rewrote twelve lines this way; the edit lets PAID add line 5's status act and defers to the Spell rules, so the lines never pull against each other. |
| 3. A Global's PAID reads as its FREE | Stand-in for T (2026-12-21): adopt | T said it twice in plain words (`el/P-10`, `el/M-08`). |
| 4. Standing rhythms become Globals | Stand-in for T (2026-12-21): adopt | Three notes ask for it, and it echoes T's "rest of combat is just a global". |
| 5. PAID acts on the status | Stand-in for T (2026-12-21): adopt | Seven notes across three families; it is the clearest taste in the ledgers. |
| 6. Percentages | Stand-in for T (2026-12-21): adopt, edited | VULNERABLE keeps its turns in the game (Word: 10% for 1 turn), so "never as turns" was wrong; the edit says "never as a bare count", which is what `def/M-03` asked. |
| 7. Order and plain conditions | Stand-in for T (2026-12-21): adopt | Four notes, and it is how the engine resolves a line. |
| 8. A missing keyword is named | Stand-in for T (2026-12-21): adopt, edited | Naming the wish in the `why` keeps T's door open; drafting the card on a keyword that does not exist makes a candidate nobody can build or fairly compare, and a keyword is T's card-spec call. |

The A/B ballots (191.11) test these eight lines. Their result, and T's own word on whether the guidance stays, changes
or goes, is 191.12's.
