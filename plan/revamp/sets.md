# Revamp — sets (SB1)

> Part plan for set bonuses: what a set is, what wearing one gives, and how
> it shows on screen. Phase **SB1** (spec 131, chunk 131.1). Sat on
> 2026-12-21 by a stand-in for T during T's overnight heads-down, together
> with the relic pass (B1, `relics.md` § "B1 — the relic pass, sat").
> Status: DRAFT until T merges the PR that carries it. Nothing here is T's
> word until then. The build rows are spec 320.

## Sources

- T, 2026-10-26, on the EQ2 plot's call 3 (quoted in spec 131 and D105):
  weapons and armor "can still be only weapons or armor and not GRANT a
  lane, but they could still help by completing a set, which could help the
  player with set bonuses including but not limited to increasing the 2
  lane-specific rewards to 3 lane-specific rewards".
- Decisions: D100 (lane relics stack: 3 give 2 lane cards, 5 give 3), D105
  (one weapon, one armor, three relic slots), D104 and D107 (only worn
  relics put a lane in the reward pool), D108 (starting lanes widen the
  pool and add no slot), D71 and D73 (a relic names its lane), D47 (relics
  grant signatures), D88 and D99 (relics, weapons and armor are content).
- The code today (`axiomancer-mechanics/src`, main at b311a0c1f):
  - `Items/relic.library.ts`: twelve relics, three per lane, each with a
    `laneId` and a signature.
  - `Items/equipment.library.ts`: one weapon and one armor per lane in
    `EQUIPMENT_LANE`, plus the grey pair, which is in no lane.
  - `Combat/combat.rewards.ts`: `laneSlotCount` already holds D100's table
    (`>= 5` gives 3). `rewardLaneSlots` counts worn relics only
    (`Items/relic-lanes.ts`, `wornPieces` reads `equipment.relics`), so the
    5 row cannot be reached.
- Prior art (`kb-query`):
  - Dawncaster's Aeternal vestments count pieces of one family: "Activate to
    gain HOLY for each Aeternal vestment equipped"
    (kb:dawncaster/cards/0024-aeternal-mitre-20988 (src-001)). A set can be a family
    count, not a separate list of named sets.
  - Slay the Spire keeps relics independent, with no sets; its board game
    deals relics from Relic and Boss Relic decks
    (kb:slay-the-spire-the-board-game/rules/setup (src-002)) and treats them
    as item-area resources that modify play
    (kb:slay-the-spire-the-board-game/rules/actions (src-002)).
  - Diablo II/III tiered set items (2/4/6 pieces) and Hades' duo boons:
    UNGROUNDED (not in the corpus). From memory, a tiered table rewards
    staying in one family; the danger is a full set that is the only right
    build.

## The picture

```mermaid
flowchart LR
  subgraph Worn["What is worn (D105)"]
    R1["Relic slot 1"]
    R2["Relic slot 2"]
    R3["Relic slot 3"]
    W["Weapon"]
    A["Armor"]
  end
  subgraph Lane["One lane, e.g. Blood Price"]
    Pool["Reward pool<br/>(D107, D108)"]
    Sig["Signatures<br/>(D47)"]
    Set["Set count<br/>0 to 5"]
  end
  R1 -- "opens the lane" --> Pool
  R1 -- "grants" --> Sig
  R1 -- "counts 1" --> Set
  R2 -- "counts 1" --> Set
  R3 -- "counts 1" --> Set
  W -- "counts 1, only if a relic<br/>of the lane is worn" --> Set
  A -- "counts 1, only if a relic<br/>of the lane is worn" --> Set
  W -. "never opens a lane,<br/>never grants a signature" .-x Pool
  Set -- "laneSlotCount:<br/>1-2 give 1, 3-4 give 2, 5 give 3" --> Reward["3-card reward:<br/>lane cards + random cards"]
  Pool --> Reward
```

```
Blood Price set (5 pieces)          worn   lane cards in a 3-card reward
------------------------------      ----   -----------------------------
Crimson Circlet   (relic)            [x]
Ruby Signet       (relic)            [ ]
Bleeding Signet   (relic)            [ ]
Siphoning Blade   (weapon)           [x]
Bloodward Mail    (armor)            [x]   3 of 5  ->  2 lane cards, 1 random
```

## The calls

Each call is written as the stand-in made it. T changes any of them by
editing this file before merging, or by closing the PR.

- **S1** Stand-in for T (2026-12-21): a set is one lane's kit, its three
  relics plus its weapon and its armor, five pieces. There are no named
  sets beside the lanes; the set's name is the lane's name. — why: one
  mechanism (the lane) already decides the pool, the slots and the
  signatures, and every lane already has exactly five pieces, so D100's 5
  row becomes reachable with no new data (Dawncaster's Aeternal family
  count is the same shape).
- **S2** Stand-in for T (2026-12-21): a piece belongs to one set at most,
  its lane's. The grey weapon and armor belong to none. — why: a piece in
  two sets would make one item the right answer for every build.
- **S3** Stand-in for T (2026-12-21): weapons and armor still grant no lane
  and no signature (EQ2 calls 1 and 2, T's words above). A weapon or armor
  counts toward its set only while at least one relic of that lane is worn.
  The relic is the key. — why: without the key, a lane weapon alone would
  pull lane cards from a lane the relics never opened, which is granting a
  lane by another name. A starting lane (D108) is not a key: it widens the
  pool and adds no slot.
- **S4** Stand-in for T (2026-12-21): the bonus table is D100's table,
  counted in set pieces instead of relics. — why: T named this bonus, and
  `laneSlotCount` already holds the table.

  | Set pieces worn (key worn) | Lane cards | Random cards | Rule it changes |
  |---|---|---|---|
  | 0 | 0 | 3 | none |
  | 1-2 | 1 | 2 | D100 row 2, now counted in pieces |
  | 3-4 | 2 | 1 | D100 row 3, now counted in pieces |
  | 5 (3 relics, the weapon, the armor) | 3 | 0 | D100 row 4, reachable for the first time |

  So one relic plus its lane's weapon and armor gives 2 lane cards, which
  used to take three relics. The whole set gives all three.
- **S5** Stand-in for T (2026-12-21): a set gives no other bonus for now: no
  stat line, no signature change, no reward change beyond the slots. — why:
  every relic already carries a stat line, and a stat or Conviction bonus
  on the full set would make "wear one lane's five" the always-correct
  build. The slots bend what the deck becomes, not how hard a fight is.
  Call for T #1 below.
- **S6** Stand-in for T (2026-12-21): a tie between two sets is broken by
  the reward's seeded roll, as `rewardLaneSlots` breaks a relic tie today.
  — why: no new rule.
- **S7** Stand-in for T (2026-12-21): a set is read from what is worn, never
  saved. No save field, no migration. — why: a derived value cannot drift
  from the gear.
- **S8** Stand-in for T (2026-12-21): the rule applies wherever
  `rewardLaneSlots` applies today: the combat reward and every reward that
  calls it (D104). The elite's "one of your own lanes" promise is
  untouched. — why: one rule, every card reward.
- **S9** Stand-in for T (2026-12-21): the record lives here, `plan/revamp/
  sets.md`, and `relics.md` points at it (spec 131's accepted default).

## On screen (A3)

Where the player sees a set. The words in quotes are **drafts for T**
(D88); the builder ships them as written unless T edits them here first.

- **Item detail** (`equipment-detail.engine.ts`, the relic's "Lane:" line
  today). Every lane relic, weapon and armor shows one more line under it:
  - draft: "Set: Blood Price, 3 of 5 worn"
  - and the next tier, draft: "At 5: all three card rewards are Blood
    Price." At 1-2 the next-tier line reads, draft: "At 3: two of the three
    card rewards are Blood Price." At 5 it reads, draft: "Set complete."
  - A weapon or armor worn with no relic of its lane shows, draft: "Set:
    Blood Price. Wear a Blood Price relic to count it."
- **The equipment dock** (`EquipmentDock.tsx`). Under the five slots, one
  line for the set with the most pieces worn: the lane's name and five pips,
  filled for each counted piece. Nothing shows when no set has a piece
  counted. One line, not one per lane: the dock stays a dock.
- **The reward screen** (`combat-reward.copy.ts`). The existing lane slot
  line names the set count when weapon or armor added to it, draft: "Blood
  Price set, 3 of 5: two cards from Blood Price."

## What it does not do

- It does not let a weapon or armor open a lane or grant a signature.
- It does not add a fourth relic slot or a named-set item list.
- It does not change any relic's, weapon's or armor's numbers.

## Calls for T

1. **Confirmed by T (2026-12-21): "For now, no, but in the future, stat bonuses".** No bonus now. **A second bonus for the full set.** Chosen: none (S5). The alternative:
   the full set also makes that lane's signatures cost 1 less Conviction. If
   T picks it, spec 320.1 gains one constant and one test, and the item
   detail's "Set complete." line names the discount.
2. **Confirmed by T (2026-12-21): the key as chosen.** **The key.** Chosen: weapon and armor count only with a relic of the lane
   worn (S3). The alternative: they always count, but only toward a lane
   already in the pool (a starting lane would then count as a key). If T
   picks it, 320.1's key check reads the pool instead of the worn relics.

## Build rows

Spec 320 (`plan/320-ls1-lane-sets.md`): 320.1 the engine rule, 320.2 the
screens. No set content is needed: every lane already has its five pieces.
