# ADR-0016 — Consumables pay by the state they are drunk in; caches are seeded

Status: Accepted (moved from code comments by `/delete-comments`)  
Date: 2026-12-01  
Code: `axiomancer-mechanics/src/Items/equipment.engine.ts`, `consumable.library.ts`, `cache-reward.ts`, `item.reducer.ts`, `types.ts`  

## Decision

- **The desperation band.** A potion heals `healAmount`, or the larger
  `healAmountBelowHalf` while the drinker is strictly below
  `DESPERATION_HP_FRACTION` (0.5) of max VITAE. A flat heal is worth the same at
  full health as at death's door, so without the band the best play is to hoard
  it. Prior art: Dawncaster's Healing Potion (`kb:dawncaster/0796-healing-potion`,
  the same 1.5x below half).
- The band is read before any healing, so a drink that lifts the drinker out of
  it still pays the larger amount. The clamp to max VITAE still applies. A record
  with `maxHealth <= 0` is never desperate. `healAmountBelowHalf` without
  `healAmount` pays nothing.
- `resolveConsumableHeal` is the one resolver, shared by the engine and every
  preview (shop line, inventory), so they cannot disagree.
- A consumable carries at least one of `effectId`, `inlineEffect`, `healAmount`
  (a test guards that none ships empty). The inline effect applies before the
  library one. Consumables are drunk from the inventory, never in combat. The
  caller decrements the stack (`useConsumable`).
- **Stacking.** Consumables and materials with a matching id bump the quantity;
  everything else is a new row. `stackItem` is the one rule, used by the grant
  path and the victory-loot fold. `removeItem` takes the first row with the id
  and leaves duplicates.
- **Loot caches.** `rollCacheReward` gives a tier-scaled count of potions
  (`modest` 1-2, `rich` 2-3), cloned at quantity 1, and, when the caller names a
  carrier, sometimes one lane piece it lacks. Same seed and inputs give the same
  bundle (mulberry32). The equipment and card draws use their own offset
  streams, so adding a piece never shifts the consumables, and one seed
  reproduces the whole cache. Relics are never cache loot; currency is the
  cache session's.
