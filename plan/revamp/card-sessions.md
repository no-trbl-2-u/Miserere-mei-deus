# Card sessions after four families: the stand-in's record (B5, B6)

> Written by T's stand-in on 2026-12-21, during T's overnight heads-down, for the two owner-led chunks
> 134.3 (B5, the card-creator workflow) and 134.4 (B6, the card sessions). Every call below is marked
> `Stand-in for T (2026-12-21)`. None is T's word until T merges the plan PR that carries this file; T may
> edit or close it. Its build rows are spec [323](../323-ls1-card-sessions.md). No card text in the game
> changes here, and every card idea in this file is a draft for T (D88, D99).

## Where the cards stand

Four families are live as removable trial sets, each the shape D74 set: Payoff, Engine and Misc, about ten
cards each, on top of the grey office (`axiomancer-mechanics/src/Cards/cards.library.ts`, `TRIAL_SETS`).

| Family | Fantasy (T) | Live since | Cards | Ledger |
|---|---|---|---|---|
| Blood Price | "I pay in my own blood for power." | BT, 2026-10-11 (revision 2, D81) | 30 + the grey Curse | `plan/ballots/rehearsal-blood-price.md` |
| The Elementalist | "I bend the elements." | EL1c, 2026-10-24 | 30 | `plan/ballots/rehearsal-elementalist.md` |
| The Defender | "I'm a turtle with spikes who discards random cards from my own hand for bigger payouts." | DF1d, 2026-10-27 | 30 | `plan/ballots/rehearsal-defender.md` |
| The Merciful | "My mending is a weapon." | MF1d, 2026-10-30 | 29 | `plan/ballots/rehearsal-merciful.md` |

The one character, the Chosen, starts with the Defender and Blood Price as its two lanes and Rose Wrap
(Defender), Siphon (Blood Price) and Draw the Fever (Merciful) as its lane cards
(`axiomancer-mechanics/src/Character/roster.ts`).

Receipts: the card counts and the FREE lines below were read from the four `*.cards.ts` files at
`origin/main` 6fbd61d. The `axio-query` server's catalog export failed in this worktree, so the libraries
were read directly, as AGENTS.md allows. The measured columns are `docs/reports/measured/latest.md`,
measured at 6fbd61d, 2026-12-21.

## B5: the card-creator workflow is delivered

**Stand-in for T (2026-12-21): close 134.3 as delivered by the lane-creator v1 flow.** Why: T already ruled
it (D102), and four families have run through it.

The receipts, in order:

1. **The shape T asked for.** The card-spec ballot §17 (T, 2026-10-13) ruled B5 a skill, not a UI: from a
   loose idea, ask until aligned, pitch the mechanics, show example cards per sub-lane, then write the
   build briefs (`plan/revamp/cards.md` §B5).
2. **The ratification.** T, 2026-10-23 (D102): "I LOVE this process so far so should we make it official?
   This can be our lane-Creator v1 flow. V2 we can hold off on". `plan/revamp/cards.md` §B5 already reads
   "The skill above is v2, held until v1 has run a few more times."
3. **The tool.** `/lane-creator` (`.claude/commands/lane-creator.md`, T, 2026-10-26) finds the step a family
   is on from its ledger and runs it; `docs/lane-creator.md` holds the nine steps.
4. **It ran.** The Defender (DF1d) and the Merciful (MF1d) went through `/lane-creator` from Session 0 to a
   live trial set. Blood Price and the Elementalist were the rehearsals it was cut from.
5. **It learns.** Spec 191 feeds T's ballot notes back into the drafting step
   (`docs/lane-creator-drafting.md`, the reserve `plan/ballots/card-reserve.md`).

What B5 named that v1 does not do (five example cards per sub-lane before the ballot, and one skill from a
loose idea to three phase briefs) is v2's list in `docs/lane-creator.md`. T held v2, and spec 191 is the
part of v2 T chose to build first. So nothing is left under B5's own row.

## B6: what the card sessions still lack

D73 ruled Plan B: one slice per lane, families of sub-lanes, bridge cards within a family. Read against
what is live:

| B6 asks for | State | Receipt |
|---|---|---|
| One slice per lane | Done four times, each family on one ballot of three sub-lanes | the four ledgers |
| Families of sub-lanes | Done: every family is Payoff, Engine, Misc | `docs/lane-creator.md`, "The rules a lane meets" |
| Bridge cards within a family | Met by construction | below |
| The Global and Curse types, EXILE, SACRIFICE, the first Curse | Done (D69 to D71, BT, SP1) | `plan/revamp/cards.md`, "Card types" |
| A fresh card agent | Replaced by `/lane-creator` and spec 191's drafting guidance | `docs/lane-creator-drafting.md` |

**Bridges within a family are met by construction.** A sub-lane is a ballot tab, not a code lane: the code's
`CardLane` is the whole family, one reward pool and one relic (`Cards/card.lanes.ts`). A card that serves
Payoff and Engine together is just a family card. The Elementalist made the point on purpose: five of its
slots carry two element tags ("a slot with two tags is a pair bridge": P-07, P-08, P-09, E-08, E-09) and
four carry all three.

**Stand-in for T (2026-12-21): B6's open work is three things, in this order: a health pass on the four live
families, the first cross-family bridge ballot, and only then a fifth family.** Why: dead cards are bugs
fixed by making the line better, and a fifth family on top of weak lines spreads the same filler further.

### 1. A health pass on every live family

T's rule: every card has a FREE line someone would actually choose. Two kinds of line fail it.

- **Zero in an empty state.** The line reads off something the fight may not hold yet (a foe status,
  damage this turn, missing VITAE), so played at the wrong moment it does nothing. Many are by design
  (T ruled that RADIANCE at full VITAE hits for 0, so the lane wants you hurt). The flag is for T to judge,
  not a verdict.
- **At or under grey.** An unconditional line no better than the grey office's FREE lines (Blow: DEAL 2;
  Ward: GUARD 2; Word: VULNERABLE 10% for 1 turn) and with nothing of its family in it. Scrapping pays 1
  Conviction, so such a line clears the scrap floor and still loses to a Ward.

`checkScrapFloor` (`Cards/card-rules.ts`) catches only a line that gains nothing but 1 Conviction, and the
measured report's dead-card rate is 0% for every measured deck, because the greedy witness plays whatever
it holds. Neither sees these. KB prior art agrees on the cure: Slay the Spire treated low-pick cards as
"essentially non-functional" and redesigned them rather than leaving them in the pool
(`kb:References/deckbuilding/deck-economy-thinning-and-bloat (src-004)`), and multi-use cards are "the
cheapest insurance against dead draws" (same doc, src-006; `kb:References/deckbuilding/card-design-and-keywords
(src-003)`).

**Stand-in for T (2026-12-21): a health session rewrites FREE lines only, on a small ballot of the flagged
cards, three different ideas per card; PAID lines, names and colours stay.** Why: the PAID lines carry the
families' identity and T voted them; the FREE lines are where the filler sits.

### 2. Cross-family bridges, starting with the Chosen's pair

The deck model's goal is "Pairs are the goal (two lanes per run)" (`plan/revamp/cards.md`, "Deck model"),
and the Chosen already starts in two families. Families already share keywords (the Merciful's Open the
Wound carries SACRIFICE and its Draw the Fever carries LEECH, both Blood Price's), but no card is built to
pay off two families at once. MTG's colour pie gives the frame: an effect may live in several factions, and
a rider is the cheapest way to make a shared effect feel owned
(`kb:References/mtg/color-pie-as-permission-system (src-001)`); Dawncaster's Synergy rewards playing a card
beside another of the same type (`kb:dawncaster/keywords/synergy (src-001)`).

**Stand-in for T (2026-12-21): run one pair-bridge ballot first, for the Chosen's pair, the Defender and
Blood Price: ten slots, three candidates each, each card wanting both families' keywords.** Why: it is the
pair every run of the only character plays, so its bridges are seen at once.

**Stand-in for T (2026-12-21): a bridge card belongs to both families' lanes, and is offered whenever either
lane is in the reward pool.** Why: no new reward rule; a card in two `cardIds` lists already merges once in
the pool. This stretches D73's "within a family", so it is a call for T in the PR.

### 3. A fifth family, last

Blood Price's Session 0 left three fantasies unpicked: The Vigil, Rot and Omen, and Loaded Dice
(`rehearsal-blood-price.md`, Session 0). The Vigil's ground is now largely the Defender's and the
Merciful's. **Confirmed by T (2026-12-21): "Defer. I want to do something fresh once we get Chapter 1 completed".** Rot and Omen and Loaded Dice are dropped as the default pitches, and the fifth family's Session 0 is Held until Chapter 1 is complete. Why: the fantasy is T's sentence. A fifth family also needs the fourth measured first ("The rules a lane
meets"), which 323.1 does.

## The pipeline, now and with spec 323

```mermaid
flowchart LR
  subgraph today["Today: lane-creator v1 (D102) and spec 191"]
    S0["1 Session 0<br/>T's fantasy, keywords"] --> SP["2 Slot pitches"]
    SP --> BAL["3 Ballot<br/>90 candidates<br/>guidance and reserve"]
    BAL --> VOTE["4 T votes on the phone"]
    VOTE --> VER["5 Verdicts in the ledger<br/>reserve regenerated"]
    VER --> SIM["6 Sims (sandbox)"]
    SIM --> REV["7 Revisions<br/>names, colours, relic"]
    REV --> TRIAL["8 Trial set plotted, built"]
    TRIAL --> MEAS["9 Measured truth"]
    VER -.-> TUNE["191: tuning round<br/>guidance staged for T"]
    TUNE -.-> BAL
  end
  subgraph add["Spec 323 adds"]
    MEAS2["323.1 Defender and Merciful<br/>measured"] --> FLOOR["323.2 FREE-line floor report"]
    FLOOR --> HEALTH["10 Health session per family<br/>flagged FREE lines only<br/>323.4 to 323.7"]
    HEALTH --> BRIDGE["11 Pair-bridge ballot<br/>Defender and Blood Price<br/>323.8"]
    TWO["323.3 a card may sit<br/>in two lanes"] --> BRIDGE
    BRIDGE --> FIFTH["323.9 Fifth family<br/>Session 0"]
  end
  MEAS --> MEAS2
  FIFTH --> S0
```

Steps 10 and 11 are written into `docs/lane-creator.md` by the same PR as this record.

## Lane coverage

Each row is one family. "Zero in an empty state" and "at or under grey" are the two flags above, read by
hand from the FREE lines at 6fbd61d; 323.2 replaces this reading with a probe. Numbers are the printed base
numbers before stat scaling.

| Family | Sub-lanes (P / E / M) | Cards | Measured | FREE lines zero in an empty state | FREE lines at or under grey, no family hook | Other gaps |
|---|---|---|---|---|---|---|
| Blood Price | 10 / 10 / 10 | 30 | yes: test deck, and half-upgraded | Full Tally (lost this combat), Repaid in Kind (taken last turn) | Grim Resolve (GUARD 2), Reclaim (DEAL 2), Not Yet (HEAL 2), Collect the Debt, Gorge, Remission (GUARD 3), Siphon (HEAL 3): **7** | no T notes in its ledger (spec 191 counts none), so the drafting guidance never learned from it |
| The Elementalist | 10 / 10 / 10 | 30 | yes: test deck, and 20-of-30 draws | Raise the Drift, Stir the Thundersnow (GUARD = foe's elements), Douse the Flames, Spit Fire (your INFERNO) | Strike the Burning, Burn Together, Ignite the Wound (plain DEAL 3): 3, mild | the strongest measured deck (door p10 0.90 or more); last in line |
| The Defender | 10 / 10 / 10 | 30 | **no** (CANDIDATES "The Defender in measured truth", score 6.0, open since 2026-10-27) | Spite Growth (dealt this turn), Mend the Shell (HEAL = your GUARD) | Loose the Barbs (an Attack whose FREE is only GUARD 4), Draw In (GUARD 4): 2 | a starting lane of the Chosen with no measured column |
| The Merciful | 10 / 9 / 10 | **29** | **no** | Hastened Reckoning, Weight of Grace, Spread the Mantle (foe's MERCY), Call Back a Kindness (a MERCY card played), Kindled Prayer (a HEAL after it), Searing Mend at full VITAE (by T's ruling) | none clear | Engine slot E-05 and Misc slot M-03 are empty; Payoff P-06 keeps two cards (`merciful.cards.ts` header) |

Draft ideas a health ballot might weigh, for T only and never in the game until a ballot keeps one: Grim
Resolve's FREE as "GUARD 2, or 5 at half your VITAE" (its PAID already reads off half VITAE); Mend the
Shell's FREE as "GUARD 3, then HEAL = your GUARD"; Loose the Barbs' FREE as "DEAL 1, GUARD 3". Each keeps its
family's hook and stops the line doing nothing alone.

## Session order

| # | Session | Needs | Why this place |
|---|---|---|---|
| 1 | Blood Price health (323.4) | 323.2 | most filler (7 lines), oldest, no notes, a Chosen starting lane |
| 2 | Defender health (323.5) | 323.1, 323.2 | a Chosen starting lane; measured first |
| 3 | Merciful health and its two empty slots (323.6) | 323.1, 323.2 | 29 of 30; measured first |
| 4 | Elementalist health (323.7) | 323.2 | the strongest measured; 191.11's A/B ballot is also on it |
| 5 | Pair bridge, Defender and Blood Price (323.8) | 323.3, 323.4, 323.5 | the Chosen's pair, after both are healthy |
| 6 | Fifth family Session 0 (323.9) | 323.6, 323.7 | new content after the live four are whole |

**Stand-in for T (2026-12-21): a health session does not wait on spec 191's A/B ballots.** Why: it drafts
under whatever guidance T has adopted that day, and 191's ballots redraft whole slots while a health ballot
touches only flagged FREE lines.
