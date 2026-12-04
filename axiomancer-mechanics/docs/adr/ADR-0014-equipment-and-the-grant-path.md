# ADR-0014 — Equipment: five worn pieces, positional relics, one grant path

Status: Accepted (moved from code comments by `/delete-comments`)  
Date: 2026-12-01  
Code: `axiomancer-mechanics/src/Character/equipment.reducer.ts`, `equip-delta.ts`, `Items/` (`item-grant.ts`, `equipped.ts`, `relic-lanes.ts`, `relic.library.ts`, `equipment.library.ts`, `equipment-drop.ts`, `types.ts`)  

## Decision

### The loadout

- A character wears at most five pieces: one weapon, one armor, three relic
  positions (`SLOT_CAPACITY`). The cap is the slot model, not a counter.
- **Relics keep their place.** `relics` is positional (index 0..2 is RELIC I,
  II, III); a position is a piece or `null`. Taking a relic off leaves a hole;
  the others do not slide. A packed array shorter than three (an older save)
  is valid: its entries sit at 0..n-1 and the rest are empty. Readers skip
  `null` and tolerate a short array; `relicPositions` pads to three.
- Old slot names (`head`, `hands`, `feet` → `relic`; `body` → `armor`) appear
  only where old saves are read: `Game/game.migrate.ts` and `Game/legacy-slots.ts`
  (`LEGACY_SLOT_MAP`, `reslotRelicPiece`). A test fails any other mention.
- Any relic fits any relic position; its flavour (ring, brooch, circlet) is its
  name alone.

### What worn pieces do

- **Relics** grant exactly one signature (`grantsSignature`), may open one card
  lane (`laneId`) while worn, and may carry stat lines. A worn relic's stat
  lines, signature and lane are read from the relic library by id when there is
  an entry, so a saved copy takes the current entry's. Signatures come from the
  relic slot only, in position order, de-duplicated; an empty loadout gives none
  and combat still starts. A carried, unworn relic opens nothing.
- **Weapons and armor** carry one trigger or condition effect and one dice
  effect, and nothing else: no stat line, no lane, no signature (relics already
  give stats). The grey pair is worn by every new run. `EQUIPMENT_LANE` names a
  lane piece's lane for the drop tables only.
- **Stat folds.** A worn `maxHp` line is folded onto `Character.maxHealth` at
  equip time; the delta is exact because `maxHealth` already holds the previous
  loadout's bonus. Equipping grows current health by the delta; unequipping
  clamps it. Stat allocation and level-up keep the bonus. Worn Heart/Body/Mind
  lines are added to the fighter's stats at combat start (`wornStatBonus`) and
  never to the saved `baseStats`.
- Equipment applies no effect to `Character.effects`.
- Trigger and condition semantics are in `Items/types.ts`: "a card's DEAL" is a
  DEAL a card line makes (RADIANCE and the MERCY burst included), never a
  Global's, TETHER's, THORNS' or REFLECT's; the gear's own HEAL, GUARD, draw and
  Conviction never fire a gear trigger; a `deal-bonus` on a non-DEAL trigger adds
  to the next card DEAL this turn.

### Equipping

- `equipItem`: weapon or armor replaces in place and does not hand back the old
  piece. A relic goes to its `position` when one is given (replacing what is
  there), else the first empty position; with all three full it is a **guarded
  no-op** that returns the same reference. An out-of-range position reads as
  none. `moveRelic` moves or swaps two positions; `unequipItem` empties one.
- **`grantItem` is the one door** for every "the player now has this item"
  transition. `equipItem` fails silently in two ways: a replaced weapon or armor
  is dropped, and a relic into a full row is a no-op that returns the same
  reference, which a shallow check reads as success. Chaining
  `unequipItem → addItem → equipItem` by hand at every grant site drifts, so
  `grantItem` does it once. Its contract: nothing is ever
  destroyed (a displaced piece is in `inventory` and reported as `displaced`);
  worn items live in inventory too, so a displaced piece is re-added only when
  no row has its id; the granted item is deep-cloned. With no position and all
  three relics full, the displaced relic is the last (RELIC III), matching
  `findEquippedInSlot`'s preview.
- `grantWearingIfFree` (dev grants) wears a piece only while a position is
  free and never displaces.
- **The reward screen** is for an item that is `Equipment` and carries a
  signature, an effect or a stat line; everything else gets the inline grant.
  The rule follows the item, never the grant's source.
- Inventory-driven clients mark "worn" by order: the first `SLOT_CAPACITY[slot]`
  equipment items per slot are worn (`Items/equipped.ts` is the one copy).
- The equip delta shows only what changes: the net max-VITAE delta and the
  signatures gained or lost. With a player given, it diffs the whole recomputed
  character, worn Heart/Body/Mind lines included.

### Where pieces come from

- Every drop chance and count is in `EQUIPMENT_DROP_TUNING` (T's starting
  numbers, 2026-11-01). Lane pieces come from elite drops, quest steps, loot
  caches and the shop; the grey pair never drops. A source draws only pieces the
  carrier lacks, so nothing hands over a duplicate. A roll is seeded: the first
  draw is the chance, the second picks; an empty pool draws nothing.
- `relicSource` says which pool an elite drop draws from; any quest may pay any
  relic (T, 2026-10-28). A run starts with no relic.
