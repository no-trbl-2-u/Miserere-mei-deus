# Card ledger, Blood Price (the live trial set)

> [!NOTE]
> **The live trial set is revision 2 (below, D81):** 25 of the cards T kept
> on 2026-10-11 and five SACRIFICE cards T added the same day in place of
> the five Curse cards. T recorded the verdicts on 2026-10-11 (below) and
> Phase BT wired the kept cards in as a removable trial set (D75, D80;
> `plan/revamp/cards.md` → "The trial set"):
> `axiomancer-mechanics/src/Cards/library/blood-price.cards.ts`, registered
> by one `TRIAL_SETS` line in `cards.library.ts`, with the Blood Price lane
> and T's test deck. The cards are live content; this ledger is their
> record. The rest of the ballot stays cut, and any change to a card goes
> through a session with T (THE CARD HOLD, D37).

> Run as a paper rehearsal of Plan B (D73) on 2026-09-30 in an attended
> session with T. The ballot, its sandbox sims (branch
> `sandbox/blood-price-sims`) and T's verdicts led to the trial set.

## Session 0 — rulings (T, 2026-09-30)

| Call | Ruling |
|---|---|
| First family | **Blood Price**: "I pay in my own blood for power." |
| Family shape | **One family, three sub-lanes, about 10 cards each**: Payoff (benefits for sacrificing), Engine (helps trigger SACRIFICE), Misc (related utility; replaces the earlier Heal sub-lane) |
| First pool target | **30 cards** (3 × 10) plus grey. This replaces D73's "3 families × 1 lane" (≈36); the D73 amendment is filed in the decisions log |
| Bridges | Bridge cards join sub-lanes within a family (D73), so Blood Price can have them as soon as two sub-lanes exist |
| First slice | ~~Payoff~~ → **all three sub-lanes on one ballot** (T, 2026-09-30): 3 tabs × 10 slots × 3 candidates = 90 candidates, about 30 survivors |
| Other family fantasies (The Vigil, Rot and Omen, Loaded Dice) | Not picked; still open |
| §1 session rules | Not ratified; the rehearsal tests them |
| Scrap floor (T) | Scrapping any card gives 1 Conviction, so every card line must be worth more than that: no line gives only "gain 1 Conviction". Seven ballot candidates were revised to meet it (P-08a, P-08c, E-01a, E-01c, M-05a, M-05b, M-05c) |
| Global text template (T) | The duration is shown as badges (FREE ⏳3, PAID ∞), the text opens with a trigger from a closed set (⟳ turn start, 🩸 SACRIFICE, 📜 Curse played), and a PAID line shows only what changes. Applied to all 12 Global candidates (P-10, E-03, E-09, M-08). Details in `plan/revamp/cards.md` |

## Sub-lane pitches (draft slot roles, plain text)

### Payoff (being balloted)

| Slot | Type | Role |
|---|---|---|
| P-01 | Attack | SACRIFICE small, big DEAL |
| P-02 | Skill | SACRIFICE, big GUARD |
| P-03 | Attack | DEAL more at half VITAE or less |
| P-04 | Attack | A huge hit that only works at low VITAE |
| P-05 | Spell | VULNERABLE that grows with VITAE lost (capped) |
| P-06 | Skill | GUARD that grows with VITAE lost (capped) |
| P-07 | Attack | A finisher fed by what you have paid (capped) |
| P-08 | Skill | SACRIFICE for Conviction |
| P-09 | Spell | SACRIFICE n, the foe loses n (ignores GUARD) |
| P-10 | Global | Each SACRIFICE also hurts the foe |

### Engine (being balloted; ballot slot roles refined)

| Slot | Type | Role |
|---|---|---|
| E-01 | Spell | Add the grey Curse to hand; gain Conviction |
| E-02 | Skill | SACRIFICE 1, twice (counts as 2 sacrifices) |
| E-03 | Global | At the start of your turn, SACRIFICE 2 |
| E-04 | Spell | Your next SACRIFICE this turn costs 0 but still counts |
| E-05 | Skill | Play a Curse from hand at no VITAE cost |
| E-06 | Attack | DEAL, then SACRIFICE 3 |
| E-07 | Spell | Double your next SACRIFICE (and its payoffs) |
| E-08 | Skill | Return a Curse from discard to hand |
| E-09 | Global | When you play a Curse, gain 1 Conviction |
| E-10 | Spell | SACRIFICE any amount you choose (X) |

### Misc (replaces Heal, T 2026-09-30)

Related utility that is neither payoff nor engine.

| Slot | Type | Role |
|---|---|---|
| M-01 | Skill | Plain healing |
| M-02 | Attack | DEAL and heal from it |
| M-03 | Skill | Stronger defence at low VITAE |
| M-04 | Spell | Get rid of a Curse |
| M-05 | Skill | Conviction for being at low VITAE |
| M-06 | Skill | Last stand: cannot drop below 1 |
| M-07 | Spell | Mark the foe; heal when you hurt it |
| M-08 | Global | Heal each turn |
| M-09 | Skill | Healing past max becomes GUARD |
| M-10 | Spell | Return the pain you took (capped) |

## Ballot

- **Ballot sheet:** [`rehearsal-blood-price.ballot.html`](rehearsal-blood-price.ballot.html).
  It has three tabs (Payoff, Engine, Misc) with 10 slots × 3 candidates each,
  90 candidates in all.
- **Format change from T:** on 2026-09-30 T replaced the one-question-per-slot
  ballot with this sheet: a card image per candidate, a checkbox, and a
  Generate button that produces the verdict text.
- **Purple drafts (2026-10-10):** eight heart proposals, option "d" in eight
  blue-only slots (P-06d, P-08d, E-02d, E-03d, E-10d, M-01d, M-03d, M-08d),
  built from TETHER, LEECH, VULNERABLE and the existing keywords, so a deck
  can reach 10 red / 10 blue / 10 purple. Added to the ballot for T.
- **Rulings (T, 2026-10-10):** "the foe loses n" is unscaled and not a DEAL;
  HEAL is a mind-scaled keyword capped at max VITAE, and "heal the damage
  dealt" heals the actual amount; a SACRIFICE triggered n times counts as
  n; WAIVE (next SACRIFICE this turn costs no VITAE, still counts); playing
  a Curse at no VITAE cost is a WAIVED SACRIFICE; TETHER and LEECH as in
  D80. Printed numbers stand (no tuning).

## Verdicts (T, 2026-10-11)

**Kept: 30 cards, one per slot** (11 red / 9 blue / 10 purple), plus the
grey Curse the E-01 cards add:

| Sub-lane | Kept |
|---|---|
| Payoff | P-01a, P-02a, P-03a, P-04c, P-05b, P-06d, P-07b, P-08d, P-09b, P-10c |
| Engine | E-01a, E-02d, E-03d, E-04c, E-05c, E-06b, E-07b, E-08b, E-09c, E-10d |
| Misc | M-01d, M-02b, M-03d, M-04c, M-05b, M-06c, M-07a, M-08d, M-09a, M-10a |

All eight purple "d" drafts are kept. **Cut:** every other option, 68 in
all (the 90 ballot proposals and 8 drafts, less the 30 kept). No merges.

**Test deck (20 cards, T):** E-09c, P-03a, M-04c, M-02b, E-06b, P-02a,
E-04c, E-05c, M-09a, M-06c, P-05b, M-07a, E-03d, M-01d, M-08d, E-08b,
M-05b, E-07b, M-10a, P-10c. It is the lane's test deck in the dev menu
(`/dev` → CARDS → TEST LANE DECK → Blood Price).

Card ids are `bp-<slot><option>` in lower case (`bp-p-01a`); the Curse is
`bp-curse`. Names are the placeholder "Blood Price P-01a" until T names
the cards.

## Outtakes

The 68 cut proposals (`rehearsal-blood-price.ballot.html`).

## Revisions

### Revision 2 (T, attended, 2026-10-11; Phase BT1, D81)

T approved every change below; THE CARD HOLD (D37) is satisfied for
exactly these.

**Cut (all Curse-specific):** E-01a, E-05c, E-08b, M-04c, E-09c. The grey
Curse stays defined for foes to add later, but no card adds it and it is in
no lane, deck or reward pool. Saves drop the cut ids on load
(`dropUnknownCardIds`).

**Added (placeholder names, in the cut slots):**

| Id | Name | Type, colour | FREE | PAID |
|---|---|---|---|---|
| `bp-e-01n` | Bloodletting | Spell, blue | SACRIFICE 3, gain 2 Conviction | SACRIFICE 6, gain 4 Conviction |
| `bp-e-05n` | Open Vein | Skill, purple | TETHER 2, SACRIFICE 2 | TETHER 3, SACRIFICE 4, LEECH 2 (reworded 2026-10-11, T: TETHER first so its own SACRIFICE lands) |
| `bp-e-08n` | Blood for Blood | Attack, red | SACRIFICE 3, DEAL 6 | SACRIFICE any amount X (max 12), DEAL 2X (body-scaled). Rank 5 (rare) since Phase UP1c, 2026-10-23: DEAL 9 FREE, 3X PAID. Upgrades (T, 2026-10-23): FREE DEAL 13 / 18 / 25; PAID X cap 15 / 18 / 21, and `+++` is 4X |
| `bp-e-09n` | Crimson Pact | Global, red | 🩸 When you SACRIFICE n: your next DEAL this turn deals +n. ⏳3 | the same, ∞ |
| `bp-m-04n` | Transfusion | Skill, blue | SACRIFICE 3, HEAL 6 at the start of your next turn | SACRIFICE 5, HEAL 12 at the start of your next turn |

Open Vein runs in printed order: its own SACRIFICE comes before its TETHER,
so it does not feed that TETHER. Crimson Pact's +n is unscaled, stacks
across SACRIFICES, goes to the next DEAL (TETHER's hit is a DEAL and takes
it), and expires at the end of the turn.

**Buffs (only these numbers):** P-01a DEAL 5→7 (FREE), 12→16 (PAID);
P-02a GUARD 5→7, 12→16; P-09b the foe loses 4→6 (FREE), 8→12 (PAID, keeps
its VULNERABLE); E-06b DEAL 4→6 (FREE), 7→9 twice (PAID); P-05b VULNERABLE
+15%→+20% (FREE), +40%→+50% (PAID). Costs unchanged.

**Globals changed:** M-08d is now 🩸 "When you SACRIFICE: LEECH 1."
(FREE ⏳3, PAID ∞, no PAID line). E-03d is "⟳ Start of your turn:
SACRIFICE 2, LEECH 1." (was LEECH 2; PAID ∞, the same text).

**LEECH, new rule (replaces the decaying one):** a debuff on the foe with
turns and potency. Each LEECH n adds 3 turns and adds n (heart-scaled when
applied) to the potency, the first application included. At the start of
each foe turn the foe loses the potency in VITAE (plain loss, not a DEAL)
and you HEAL what it lost (capped at max VITAE); then a turn ticks off. At
0 turns LEECH ends and the potency resets. The potency never decays.

**The lane:** the 25 kept and the 5 added, 30 cards: 11 red, 8 blue, 11
purple.

**The relic (same session):** the Bleeding Signet (placeholder), +20 max
VITAE while worn, grants Crimson Covenant (4 Conviction: TETHER 3, and the
next SACRIFICE this turn counts twice). It is worn beside the Suppliant's
Ring (a character wears three trinkets). Not in shops, loot or rewards.

**The test deck (20, chosen by role, not by sim score):** 13 cards
SACRIFICE; every payoff has its SACRIFICE source in the deck; no Curse or
half-VITAE card; 7 red, 6 blue, 7 purple; no copies.

| Card | Role |
|---|---|
| P-01a | SACRIFICE 2/4 for DEAL 7/16: the main hit, and a SACRIFICE source |
| E-06b | DEAL 6 (PAID 9 twice), then SACRIFICE: damage that also feeds the payoffs |
| E-08n Blood for Blood | SACRIFICE 3 or X for DEAL 6 or 2X: the sink for spare VITAE |
| P-09b | SACRIFICE 4/8, the foe loses 6/12: damage GUARD cannot stop |
| E-09n Crimson Pact | Payoff Global: each SACRIFICE n adds +n to the next DEAL |
| P-10c | Payoff Global: each SACRIFICE n is GUARD n (FREE) or DEAL n (PAID) |
| M-02b | DEAL 6 and heal what it dealt: red damage that pays VITAE back |
| P-02a | SACRIFICE 2/4 for GUARD 7/16: the wall, and a SACRIFICE source |
| E-01n Bloodletting | SACRIFICE 3/6 for 2/4 Conviction: a trigger that funds Crimson Covenant |
| M-04n Transfusion | SACRIFICE 3/5 now, HEAL 6/12 next turn: a trigger that refunds itself |
| M-09a | HEAL 4/10, overflow to GUARD: sustain |
| E-04c | WAIVE the next SACRIFICE: a free trigger for Pact, P-10c and M-08d |
| E-07b | Double the next SACRIFICE: doubles a payoff turn |
| E-05n Open Vein | SACRIFICE, then TETHER 2/3 (PAID adds LEECH 2): turns later SACRIFICES into damage |
| E-02d | SACRIFICE 1 twice (PAID: TETHER 2, three times): many instances for per-SACRIFICE payoffs |
| E-10d | TETHER 1 with its own SACRIFICE (PAID: any amount): TETHER that feeds itself |
| E-03d | ⟳ Global: SACRIFICE 2, LEECH 1 each turn: the automatic trigger |
| P-08d | SACRIFICE 2 for Conviction (PAID: TETHER 3, then SACRIFICE 4) |
| P-05b | SACRIFICE 3/6 for VULNERABLE +20/50%: multiplies DEAL and TETHER |
| M-08d | 🩸 Global: each SACRIFICE adds LEECH 1: the LEECH stacker |

**Fight length (T's target):** Float-Eye about 3 player turns, Brine Hag
about 5, the Doorwarden about 7. The measured table and the proposed number
changes are in D81; card numbers change only when T approves.

## The Spell law (Phase SP1, 2026-10-24)

D103: every Spell ends its PAID line with EXILE and its PAID payoffs rise one
upgrade step. This lane's nine Spells changed: P-04c HEAL twice to three times
the VITAE lost this round; P-05b VULNERABLE +50% to +70%; P-09b the foe loses
12 to 17 VITAE and VULNERABLE +25% to +35%; E-01n Conviction 4 to 5; E-04c
Conviction 1 to 2; E-07b Conviction 2 to 3; E-10d the X cap 15 to 21; M-07a
VULNERABLE +25% to +35% and HEAL 2 to 4 per hit; M-10a the cap 15 to 21. Each
now EXILEs on PAID (P-04c already did). FREE lines are unchanged.

- **2026-10-31, action names (Phase CA3e, T's CA3 plot):** two cards renamed to verbs: What Is Owed to Collect the Debt (bp-p-06d), Famished to Gorge (bp-m-03d). Source: T, 2026-10-30, "rename the card itself so that the card is a verb"; names table in `plan/phases/phase_CA3_lane_card_art.md`. Names only.

## A/B key blood-price-ab-2026-12-21

The A/B ballot (spec 191.11, phase DT1j), drafted on 2026-12-21 by T's stand-in in T's overnight session; it opens for
T's vote once T merges the PR that adds it. It tests the drafting guidance adopted that day
(`docs/lane-creator-drafting.md`) on Blood Price, the family with the fewest notes (none): does the guidance carry to a family T wrote nothing about? Each slot holds its original candidates and as many new drafts,
shuffled under neutral ids on `plan/ballots/blood-price-ab.ballot.html`. Confirmed by T (2026-12-21): the originals' "(max n)" caps are stripped on the page, so a cap does not mark an original; the first-ballot votes recorded above are unchanged. Its eight purple "d" drafts, whose text was never on the 2026-09-30 page, are on it as originals, from sandbox commit 7ae374fad, so those slots hold four originals and four drafts. The page never says which card is which, and does not
show any card's `why`. This key is the only record of it: 196 cards, 98 new, over 30 slots. A kept or liked new draft
is a hit (spec 191, A15); a kept draft is ballot material and never enters the game by this ballot (D88, D99).

```
page: plan/ballots/blood-price-ab.ballot.html
P-01a = original
P-01b = original
P-01c = new
P-01d = new
P-01e = new
P-01f = original
P-02a = new
P-02b = original
P-02c = new
P-02d = new
P-02e = original
P-02f = original
P-03a = new
P-03b = new
P-03c = new
P-03d = original
P-03e = original
P-03f = original
P-04a = original
P-04b = new
P-04c = original
P-04d = new
P-04e = original
P-04f = new
P-05a = original
P-05b = new
P-05c = new
P-05d = original
P-05e = original
P-05f = new
P-06a = original
P-06b = original
P-06c = new
P-06d = new
P-06e = new
P-06f = new
P-06g = original
P-06h = original
P-07a = new
P-07b = new
P-07c = new
P-07d = original
P-07e = original
P-07f = original
P-08a = new
P-08b = new
P-08c = original
P-08d = new
P-08e = original
P-08f = original
P-08g = original
P-08h = new
P-09a = new
P-09b = original
P-09c = new
P-09d = new
P-09e = original
P-09f = original
P-10a = new
P-10b = original
P-10c = original
P-10d = original
P-10e = new
P-10f = new
E-01a = original
E-01b = new
E-01c = new
E-01d = new
E-01e = original
E-01f = original
E-02a = original
E-02b = new
E-02c = original
E-02d = new
E-02e = original
E-02f = new
E-02g = new
E-02h = original
E-03a = original
E-03b = original
E-03c = new
E-03d = original
E-03e = new
E-03f = new
E-03g = new
E-03h = original
E-04a = original
E-04b = original
E-04c = new
E-04d = original
E-04e = new
E-04f = new
E-05a = original
E-05b = new
E-05c = new
E-05d = original
E-05e = original
E-05f = new
E-06a = new
E-06b = new
E-06c = original
E-06d = original
E-06e = original
E-06f = new
E-07a = original
E-07b = original
E-07c = new
E-07d = original
E-07e = new
E-07f = new
E-08a = original
E-08b = original
E-08c = new
E-08d = new
E-08e = new
E-08f = original
E-09a = new
E-09b = original
E-09c = new
E-09d = new
E-09e = original
E-09f = original
E-10a = original
E-10b = new
E-10c = new
E-10d = new
E-10e = new
E-10f = original
E-10g = original
E-10h = original
M-01a = original
M-01b = new
M-01c = new
M-01d = original
M-01e = original
M-01f = new
M-01g = original
M-01h = new
M-02a = original
M-02b = original
M-02c = new
M-02d = original
M-02e = new
M-02f = new
M-03a = original
M-03b = new
M-03c = new
M-03d = new
M-03e = original
M-03f = original
M-03g = original
M-03h = new
M-04a = original
M-04b = new
M-04c = new
M-04d = original
M-04e = new
M-04f = original
M-05a = new
M-05b = original
M-05c = new
M-05d = original
M-05e = original
M-05f = new
M-06a = new
M-06b = original
M-06c = original
M-06d = new
M-06e = new
M-06f = original
M-07a = original
M-07b = new
M-07c = original
M-07d = new
M-07e = original
M-07f = new
M-08a = original
M-08b = new
M-08c = original
M-08d = new
M-08e = original
M-08f = new
M-08g = original
M-08h = new
M-09a = original
M-09b = original
M-09c = new
M-09d = new
M-09e = original
M-09f = new
M-10a = new
M-10b = new
M-10c = new
M-10d = original
M-10e = original
M-10f = original
```

Each original's id on the family's first ballot, for the result:

```
P-01a was P-01a
P-01b was P-01c
P-01f was P-01b
P-02b was P-02c
P-02e was P-02a
P-02f was P-02b
P-03d was P-03b
P-03e was P-03c
P-03f was P-03a
P-04a was P-04a
P-04c was P-04c
P-04e was P-04b
P-05a was P-05a
P-05d was P-05b
P-05e was P-05c
P-06a was P-06a
P-06b was P-06c
P-06g was P-06b
P-06h was P-06d
P-07d was P-07b
P-07e was P-07a
P-07f was P-07c
P-08c was P-08c
P-08e was P-08a
P-08f was P-08d
P-08g was P-08b
P-09b was P-09b
P-09e was P-09a
P-09f was P-09c
P-10b was P-10a
P-10c was P-10c
P-10d was P-10b
E-01a was E-01b
E-01e was E-01c
E-01f was E-01a
E-02a was E-02a
E-02c was E-02b
E-02e was E-02c
E-02h was E-02d
E-03a was E-03d
E-03b was E-03b
E-03d was E-03a
E-03h was E-03c
E-04a was E-04c
E-04b was E-04a
E-04d was E-04b
E-05a was E-05a
E-05d was E-05c
E-05e was E-05b
E-06c was E-06a
E-06d was E-06c
E-06e was E-06b
E-07a was E-07a
E-07b was E-07b
E-07d was E-07c
E-08a was E-08b
E-08b was E-08c
E-08f was E-08a
E-09b was E-09c
E-09e was E-09a
E-09f was E-09b
E-10a was E-10c
E-10f was E-10b
E-10g was E-10a
E-10h was E-10d
M-01a was M-01c
M-01d was M-01d
M-01e was M-01a
M-01g was M-01b
M-02a was M-02b
M-02b was M-02c
M-02d was M-02a
M-03a was M-03d
M-03e was M-03c
M-03f was M-03b
M-03g was M-03a
M-04a was M-04a
M-04d was M-04c
M-04f was M-04b
M-05b was M-05c
M-05d was M-05b
M-05e was M-05a
M-06b was M-06b
M-06c was M-06a
M-06f was M-06c
M-07a was M-07b
M-07c was M-07a
M-07e was M-07c
M-08a was M-08d
M-08c was M-08b
M-08e was M-08a
M-08g was M-08c
M-09a was M-09b
M-09b was M-09a
M-09e was M-09c
M-10d was M-10b
M-10e was M-10c
M-10f was M-10a
```

## Health pass (2026-12-22)

Ballot [`health-blood-price.ballot.html`](health-blood-price.ballot.html), id `health-blood-price-2026-12-22` (spec 323.4, with this
family's share of T's FREE session, 326.4). FREE lines only; PAID, name, cost, colour and art stay. Agents chose the
cards (T, 2026-12-22); T votes. Balance is not measured. One pick a card: `a`, `b`, `c`, or `k` for today's line. An
untouched card is `NO PICK` and keeps today's line. No "liked, not chosen" box.

T, 2026-12-23: open this FREE-line ballot now; the Blood Price A/B ballot can wait. The voting stays with T.

| Slot | Card | Why it is on the ballot |
|---|---|---|
| P-09 | Uneven Trade | On the FREE session list; the face shows the blood paid and nothing gained. |
| E-02 | Pinpricks | On the FREE session list; alone it only costs VITAE. |
| E-07 | Raised Stakes | On the FREE session list; it does nothing unless a SACRIFICE follows. |
| M-07 | Feeding Mark | On the FREE session list and flagged at or under grey. |
| M-02 | Reclaim | Flagged at or under grey. |
| M-05 | Grim Resolve | Flagged at or under grey. |

Left off: the cards that do nothing in the empty state (Returned Twofold, Full Tally, Siphon, Not Yet, Repaid in
Kind). They are conditional by design, and the family loses VITAE constantly.

No mark under spec 326 (read through `freeFace`): P-09a, P-09k, E-02a, E-02k, E-07b, E-07c, E-07k, M-05b.

### Verdict, 2026-12-23 (pasted by T, marked complete)

The pasted text is the verdict in force; it needs no `final` row in D1.

```
BALLOT: health-blood-price-2026-12-22 (Blood Price, health pass, FREE lines only)
picked 4 of 6
P-09: NO PICK | note: Sacrifice 4, Deal 6 (split glyph) and update the paid line to switch to DEAL
E-02: NO PICK | note: Sacrifice 1, Sacrifice 1 (Still do two glyphs)
E-07: KEEP E-07k | cut: E-07a, E-07b, E-07c
M-07: KEEP M-07b | cut: M-07a, M-07c, M-07k
M-02: KEEP M-02a | cut: M-02b, M-02c, M-02k | note: Change wording to "HEAL damage dealt"
M-05: KEEP M-05a | cut: M-05b, M-05c, M-05k
```

T marked the paste complete, so the notes on P-09 and E-02 are the verdict on those two cards. The P-09 note also
changes the PAID line. Plotted as LS1j (spec 323).
