# 193 — The engine workarounds the comment audit found

> Each `/delete-comments` slice of `axiomancer-mechanics/src` turns the comments that excused a workaround into a chunk here, so the workaround is fixed instead of explained. Slice 1 (NPCs, Atlas, Log, Utils, Effects) found seven; slice 2 (Character, Items) found three more and one content gap.

## Why

### Sources

- **T, 2026-12-01:** "Should we do it for mechanics now?", then chose the small folders first, tests drained too, each folder frozen once drained. On backend, T had asked that excuses be collected and plotted as a spec (spec 192); this is the engine's.
- **The audits:** `docs/comment-audit/mechanics-1-small-folders.md` (M1-M7) and `docs/comment-audit/mechanics-2-character-items.md` (M8-M10, and the Carapace Belt question). Their comments were deleted, so this spec and that table are the only record.

### What exists today

- **M1.** `calculateMaxHealth(level, stats)` (`Utils/index.ts`) ignores `level`; callers in `Game/game.reducer.ts`, `Combat/combat.stage-profiles.ts` and `CLI/lane-pacing.cli.ts` still pass it.
- **M2.** `deepClone` (`Utils/index.ts`) round-trips through JSON: it drops `undefined`, functions and symbols, and throws on cycles. 15 non-test callers.
- **M3.** `DialogueMap` and `NPC.dialogue` (`NPCs/types.ts`) are declared for "older NPC data"; no NPC, in the engine or the app, uses them.
- **M4.** `InteractionType` (`Effects/interactions.ts`) has four members; only `amplify_damage` is consumed (`Combat/effect-modifiers.ts`), and the registry uses only it (`axiomancer-mechanics/docs/adr/ADR-0012-status-effect-engine.md`).
- **M5.** `NPCs/e2e/dialogue.engine.test.ts` casts a made-up quest name past the `QuestName` union.
- **M6.** Two tests in `Effects/e2e/status-depth.engine.test.ts` assert arithmetic they compute themselves (one "assumes 2 basic attacks"; one expects no combo to fire).
- **M7.** `damageOverTime.damageType` (`Effects/types.ts`) was "reserved for future immunities"; it is read only as a UI accent (`axiomancer-mobile/state/presenters/tooltip.engine.ts`).
- **M8.** `CharacterPreset.equipment` (`Character/presets.ts`) lists template ids that resolve to nothing; `buildCharacterFromPreset` ignores them.
- **M9.** `RollCacheRewardOptions.playerLevel` (`Items/cache-reward.ts`) is never read.
- **M10.** `GrantItemOptions.replaceIndex` (`Items/item-grant.ts`, and `equipItem`'s options) is an older name for `position`; 16 non-test references.

## Design

- Each fix deletes the workaround or makes the code say what it does. No rule, number or save changes.
- **M2** [T to confirm #1]: `deepClone` becomes `structuredClone`, which keeps `undefined` and handles cycles. Any caller that relied on JSON dropping a field gets a test first.
- **M7** [T to confirm #2]: `damageType` is renamed `accent`, in the type, the effect JSON libraries and the tooltip presenter.
- **Later slices** add their excuses to this spec as new chunks (`## Add`), one chunk per fix.

### Decisions made upfront (do not ask)

- `src/Combat/**`, `src/Effects/**`, `src/NPCs/**` and `src/Game/**` are on the cross-package list: each chunk runs `npm run verify -w axiomancer-mobile`.
- No comment explains a fix; the folders are under the comment ratchet at zero.

### Out of scope

- Comments in folders not yet drained.

## Acceptance

- **A1** `calculateMaxHealth` takes the stats only; every caller is updated; its tests pin the same values as before.
- **A2** `deepClone` keeps `undefined` fields and survives a cycle; a test pins both; every existing test still passes.
- **A3** `DialogueMap` and `NPC.dialogue` are gone, and the app still type-checks.
- **A4** `InteractionType` is `'amplify_damage'` only; every registry entry and consumer type-checks.
- **A5** The dialogue test uses a typed fixture quest, with no cast.
- **A6** The two self-computing tests are gone or drive the real engine; the file's other tests pass unchanged.
- **A7** `damageOverTime.damageType` is `accent` everywhere it was read or written, and the tooltip accent is unchanged.
- **A8** `CharacterPreset.equipment` is gone; every preset builds the same character as before.
- **A9** `playerLevel` is gone from `RollCacheRewardOptions` and its callers; cache rewards for a fixed seed are unchanged.
- **A10** No caller passes `replaceIndex`; the alias is deleted; relic equip tests pass unchanged.

## Open questions

1. `deepClone` as `structuredClone` (default), or keep JSON and rename it `jsonClone`? `[T to confirm #1]`
2. `damageType` renamed `accent` (default), or dropped and the tooltip accent read from the effect's family? `[T to confirm #2]`
3. The Carapace Belt is a quest relic that no quest or drop pays, so no player can get it. Which quest step pays it? Confirmed by T (2026-12-03): no quest step (every Breakwater step already pays an item); it becomes an elite drop (`relicSource: 'elite'`), so every elite with no drop list of its own can drop it. Built in the same PR as this edit.

## Chunks

Measure: 10 open · 0 closed · next A11

- [ ] **193.1** `calculateMaxHealth` drops the `level` it ignores · S · closes A1 · needs — · alias: EC1a
  - `Utils/index.ts`, three callers, the Utils tests.
  - Measure: no caller passes a level; VITAE tests unchanged.
- [ ] **193.2** `deepClone` keeps what JSON drops · S · closes A2 · needs — · alias: EC1b
  - `Utils/index.ts` and a test for `undefined` and a cycle.
  - Measure: the new test passes; mechanics and mobile gates green.
- [ ] **193.3** Dead dialogue map and unconsumed interaction types removed · S · closes A3, A4 · needs — · alias: EC1c
  - `NPCs/types.ts`, `Effects/interactions.ts`.
  - Measure: both types gone; mobile type-checks.
- [ ] **193.4** Tests that check themselves are fixed · S · closes A5, A6 · needs — · alias: EC1d
  - `NPCs/e2e/dialogue.engine.test.ts`, `Effects/e2e/status-depth.engine.test.ts`.
  - Measure: no cast in the dialogue test; no test in status-depth asserts its own arithmetic.
- [ ] **193.5** The DoT `damageType` is named for what it does · S · closes A7 · needs — · alias: EC1e
  - `Effects/types.ts`, the effect JSON libraries, `axiomancer-mobile/state/presenters/tooltip.engine.ts`.
  - Measure: no `damageType` on a DoT payload; tooltip snapshot unchanged.
- [ ] **193.6** Dead preset equipment, cache level and the `replaceIndex` alias removed · S · closes A8, A9, A10 · needs — · alias: EC1f
  - `Character/presets.ts`, `Items/cache-reward.ts` and its callers, `Items/item-grant.ts`, `Character/equipment.reducer.ts`, and the app's callers of `replaceIndex`.
  - Measure: no `equipment:` on a preset, no `playerLevel` on a cache roll, no `replaceIndex` in `src/` or the app.
