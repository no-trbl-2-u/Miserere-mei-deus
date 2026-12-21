# 320 — Lane sets: a lane's weapon and armor count toward its reward slots, and the screens say so

> A lane's three relics plus its weapon and its armor are one set of five. The weapon and armor count toward the lane's card reward slots while a relic of that lane is worn, so D100's "all five give 3 of 3" row can finally be reached. The item detail, the equipment dock and the reward screen show the set count.

## Why

### Sources

- **SB1 and B1, sat by a stand-in for T (2026-12-21)** during T's overnight heads-down: `plan/revamp/sets.md` (calls S1 to S9) and `plan/revamp/relics.md` § "B1 — the relic pass, sat" (calls B1.1 to B1.8). This spec is the build rows both sittings produce. It is a draft until T merges it; chunks 131.1 and 134.2 stay open and Held until then.
- **T, 2026-10-26** (D105's note, spec 131): weapons and armor "can still be only weapons or armor and not GRANT a lane, but they could still help by completing a set, which could help the player with set bonuses including but not limited to increasing the 2 lane-specific rewards to 3 lane-specific rewards".
- **Decisions:** D100 (the slot table), D105 (one weapon, one armor, three relic slots), D107 and D108 (the pool is the starting lanes plus the worn relics' lanes), D104 (the rule reaches every card reward), D71 and D73 (a relic names its lane), D88 and D99 (content from a spec T approved).
- **The code (main b311a0c1f):**
  - `Combat/combat.rewards.ts`: `laneSlotCount` already maps 5 to 3; `rewardLaneSlots` counts only worn relics through `Items/relic-lanes.ts`'s `wornLaneCounts`.
  - `Items/equipment.library.ts`: `EQUIPMENT_LANE` gives each of the four lanes one weapon and one armor.
  - `Items/relic.library.ts`: three relics per lane.
  - `axiomancer-mobile/state/presenters/equipment-detail.engine.ts` builds the relic's "Lane:" line; `components/inventory/EquipmentDock.tsx` draws the slots; `state/presenters/combat-reward.copy.ts` holds the reward copy.
- **Prior art:** kb:dawncaster/cards/0024-aeternal-mitre-20988 (src-001), a family counted by pieces worn; kb:slay-the-spire-the-board-game/rules/setup (src-002), relics with no sets. Diablo's tiered sets: UNGROUNDED.

## Design

```mermaid
flowchart TD
  A["Reward rolled"] --> B{"Any relic worn<br/>that opens a lane?"}
  B -- no --> Z["No lane slots<br/>(as today)"]
  B -- yes --> C["For each such lane:<br/>count = its worn relics"]
  C --> D{"Lane weapon worn?"}
  D -- yes --> E["count + 1"]
  D -- no --> F
  E --> F{"Lane armor worn?"}
  F -- yes --> G["count + 1"]
  F -- no --> H
  G --> H["Most pieces wins<br/>(seeded roll on a tie)"]
  H --> I["laneSlotCount(count):<br/>1-2 give 1, 3-4 give 2, 5 give 3"]
```

- **The engine rule (320.1).** A new `wornSetCounts(player, lanes, relics, equipment)` in `Items/relic-lanes.ts` returns, per lane, the worn relics of that lane plus 1 for the worn weapon and 1 for the worn armor whose `EQUIPMENT_LANE` lane matches. A lane enters the map only through a worn relic (the key, `sets.md` S3). `rewardLaneSlots` reads it in place of `wornLaneCounts`. `laneSlotCount` is unchanged. `unlockedLaneIds` and the pool still read `wornLaneCounts`: a weapon never adds a lane to the pool.
- **The read for screens (320.1).** `setProgress(player, laneId)` returns `{ laneId, worn, total: 5, counted }`, where `counted` is false when a lane piece is worn without its key. It is exported from `src/index.ts` for mobile. Nothing is saved: the set is read from the gear (`sets.md` S7).
- **The roster guard (320.1, B1.8).** A library test fails if a relic has no `laneId` or no `grantsSignature`. It also fails if a lane with relics lacks exactly three relics, one weapon and one armor in `EQUIPMENT_LANE`.
- **The screens (320.2).** As `sets.md` § "On screen" says:
  - item detail: a set line and a next-tier line on every lane relic, weapon and armor;
  - the dock: one line with the leading set's name and five pips;
  - the reward screen: the set count on the lane slot line.

  The words are given below; T confirmed them as drafted (2026-12-21). The builder ships them as written.

### Words (D88; confirmed by T, 2026-12-21: ship as drafted)

| Where | Draft |
|---|---|
| Item detail, set line | "Set: {lane}, {n} of 5 worn" |
| Item detail, next tier at 1-2 | "At 3: two of the three card rewards are {lane}." |
| Item detail, next tier at 3-4 | "At 5: all three card rewards are {lane}." |
| Item detail, at 5 | "Set complete." |
| Item detail, weapon or armor with no key | "Set: {lane}. Wear a {lane} relic to count it." |
| Reward screen, lane slot line | "{lane} set, {n} of 5: {k} cards from {lane}." |
| Dock | "{lane}" and five pips, no other words |

### Decisions made upfront — DO NOT ASK

- Stand-in for T (2026-12-21): the set is the lane, five pieces; no named sets (`sets.md` S1). — why: one mechanism already carries the lane.
- Stand-in for T (2026-12-21): weapon and armor count only while a relic of the lane is worn (S3). — why: they must not open a lane by another door.
- Stand-in for T (2026-12-21): D100's table, counted in pieces, is the whole bonus (S4, S5). — why: T named this bonus; a stat bonus would make the full set always correct.
- Stand-in for T (2026-12-21): no save change and no migration (S7). — why: the set is derived from what is worn.
- **Measured truth.** The measured decks wear the grey pair, which belongs to no set, so `docs/reports/measured/latest.md` should not move. If it does, the build says so in its PR; it does not tune (D57, D88).

### Consumers to update

- `axiomancer-mechanics/src/Combat/combat.rewards.ts` and `src/Items/relic-lanes.ts`, plus `src/index.ts` for the new exports. These are cross-package impact paths, so the mobile verify runs (AGENTS.md checklist).
- `axiomancer-mechanics/src/Game/run-sim/run-policy.lanes.ts`, if it re-derives lane slots on its own (check; if it calls `rewardLaneSlots` it needs nothing).
- `docs/game-model.md`: the reward slot paragraph gains the set rule.
- `axiomancer-mobile`: `equipment-detail.engine.ts`, `EquipmentDock.tsx`, `combat-reward.copy.ts`; copy lives in `*.copy.ts` (D148).

## Contracts

- `wornSetCounts(player: Wearer, lanes?, relics?, equipment?): Map<string, number>`.
- `setProgress(player: Wearer, laneId: string): { laneId: string; worn: number; total: 5; counted: boolean }`.
- `rewardLaneSlots`'s signature does not change; it gains an optional `equipment` library argument, defaulted, for tests.

## Acceptance

- **A1** One lane relic, its lane's weapon and its lane's armor worn give 2 lane slots. Three relics plus the weapon and armor give 3. The weapon and armor with no relic of their lane give no lane slots and add no lane to the pool. A weapon of lane A worn with a relic of lane B gives lane B 1 slot. Hermetic engine tests at `rewardLaneSlots` and at the combat reward roll prove each case.
- **A2** `setProgress` reports the worn count, the total and whether the pieces are counted, and is exported from `src/index.ts`. `docs/game-model.md` states the set rule.
- **A3** The roster guard test fails on a relic with no lane or no signature, and on a lane missing a piece of its five. It passes on main's libraries.
- **A4** The item detail of every lane relic, weapon and armor shows the set line and the next-tier line in the draft words; the dock shows the leading set and its pips; the reward screen's lane line names the set count. Presenter tests pin each string. A playtester screenshot shows the dock and one item detail with three pieces worn.

## Open questions

- **Confirmed by T (2026-12-21):** the key. A lane's weapon and armor count toward its set only while a relic of that lane is worn.
- **Confirmed by T (2026-12-21):** a bonus besides the slots. "For now, no, but in the future, stat bonuses". No bonus now; D100's table, counted in pieces, is the whole bonus.
- **Confirmed by T (2026-12-21):** the draft words. Ship as drafted.
- **Accepted at merge (default):** no new relics; every lane already has its five pieces.

## Follow-ups

- A later phase gives full sets stat bonuses (T's direction, 2026-12-21; not built here, no chunk yet).

## Chunks

Measure: 4 open · 0 closed · next A5

- [ ] **320.1** Lane sets in the engine: weapon and armor count toward the lane slots, the read for screens, the roster guard · S · closes A1, A2, A3 · needs — · alias: LS1a
  - Mechanics only, plus the mobile verify (impact paths). `npm test` at the root for the comment lint.
- [ ] **320.2** Lane sets on screen: item detail, the dock, the reward line · M · closes A4 · needs 320.1 · alias: LS1b
  - Mobile only. A playtester screenshot for the dock and one item detail.
