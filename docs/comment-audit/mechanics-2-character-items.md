# Comment audit: axiomancer-mechanics/src, slice 2 (2026-12-01)

Run by `/delete-comments` on `Character` and `Items`. 477 comments (each `//` line counted alone), 1,763
lines. After it: 0 comments; both folders are under the ratchet with a budget of zero. Each comment is
counted once, in its main bucket, from a per-line classification map (every listed line matched a comment).

| Category | Comments | Of them in tests | Action |
|---|---:|---:|---|
| Tautology | 331 | 170 | deleted |
| Decision Record | 119 | 4 | moved to `axiomancer-mechanics/docs/adr/ADR-0014` (equipment and the grant path), `ADR-0015` (character progression), `ADR-0016` (consumables and loot caches) |
| Stale | 19 | 4 | deleted (below) |
| Excuse | 8 | 0 | deleted; 3 cleanup items and 1 content gap (below) |

## Per source file

| File | Total | Taut. | Decision | Excuse | Stale |
|---|---:|---:|---:|---:|---:|
| `Character/presets.ts` | 32 | 10 | 11 | 5 | 6 |
| `Items/types.ts` | 32 | 20 | 10 | 0 | 2 |
| `Items/item-grant.ts` | 29 | 20 | 8 | 1 | 0 |
| `Character/equip-delta.ts` | 20 | 15 | 5 | 0 | 0 |
| `Character/equipment.reducer.ts` | 19 | 6 | 12 | 0 | 1 |
| `Items/relic.library.ts` | 18 | 11 | 4 | 1 | 2 |
| `Character/types.ts` | 17 | 4 | 12 | 0 | 1 |
| `Character/index.ts` | 16 | 7 | 8 | 0 | 1 |
| `Character/dieGear.reducer.ts` | 15 | 10 | 5 | 0 | 0 |
| `Character/roster.ts` | 14 | 11 | 3 | 0 | 0 |
| `Items/cache-reward.ts` | 14 | 8 | 5 | 1 | 0 |
| `Items/index.ts` | 12 | 8 | 4 | 0 | 0 |
| `Items/equipment.library.ts` | 11 | 8 | 3 | 0 | 0 |
| `Items/equipment-drop.ts` | 10 | 6 | 4 | 0 | 0 |
| `Items/equipment.engine.ts` | 9 | 1 | 7 | 0 | 1 |
| `Character/experience.ts` | 8 | 6 | 2 | 0 | 0 |
| `Items/item.reducer.ts` | 6 | 3 | 2 | 0 | 1 |
| `Character/characters.mock.ts` | 5 | 0 | 5 | 0 | 0 |
| `Items/relic-lanes.ts` | 5 | 3 | 2 | 0 | 0 |
| `Items/equipped.ts` | 4 | 2 | 2 | 0 | 0 |
| `Items/consumable.library.ts` | 3 | 2 | 1 | 0 | 0 |
## Stale: comments that contradicted the code

- **"Equipment's only stat line is `maxHp`"** (`Character/equipment.reducer.ts:1`, `Character/types.ts:40`,
  `Items/equipment.engine.ts:1`, `Items/types.ts:1,54`). Relics now carry Heart/Body/Mind lines (added at combat
  start) and weapons and armor carry fight effects. ADR-0014 states the current model.
- `Items/relic.library.ts:175`: "no quest hands it out yet" on the Mirror Brooch. The Breakwater questline pays it
  (`World/breakwater-chapter.questline.ts`). `:95` named the Bleeding Signet's removed stat line.
- `Character/presets.ts:133-135` (presets once lived in the app) and `:204-206` ("affixed L20 variants", but
  there is no procedural gear). `Character/index.ts:110` (a phase tag). `Items/item.reducer.ts:1` (an older
  signature). Test headers on fixed bugs: `relic-vitae-persistence`, `dead-consumable-payload` (×2),
  `item.reducer.test.ts:41`.

Checked and **not** stale: the presets' grey deck (Blow 5, Ward 3, Word 2) and the roster's (Blow 3, Ward 2,
Word 2) are different decks. Presets mirror `STARTING_CARD_IDS` (the grey lane's `testDeck`); a roster
character's ten cards are `CHARACTER_GREY_DECK` plus three lane cards.

## Excuses → cleanup work

Added to spec 193 (plot PR #1793) as M8-M10, and one question for T.

| # | Was at | What it excused | Fix |
|---|---|---|---|
| M8 | `Character/presets.ts:41,256-259` | `CharacterPreset.equipment` lists template ids that "resolve to nothing" and stay "as vestigial metadata". | Delete the field and its entries. |
| M9 | `Items/cache-reward.ts:26` | `RollCacheRewardOptions.playerLevel` is "reserved for future level-scaling; unused today". | Drop the option and its callers' argument. |
| M10 | `Items/item-grant.ts:75` | `replaceIndex` is kept as "the older name for `position`" (16 non-test references). | Move callers to `position`; delete the alias. |
| Q | `Items/relic.library.ts:191` | The Carapace Belt is a quest relic, but no quest or drop pays it, so no player can get it. | Answered (T, 2026-12-03): it is an elite drop now (`relicSource: 'elite'`). |
