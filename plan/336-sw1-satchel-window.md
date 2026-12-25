# 336 — The satchel window: five panes of worn gear over a lightly ruled grid

> The satchel opens on a stained-glass window with one pane for each thing worn (a weapon, three relics, armor), coloured by set. Everything carried sits below it, six across, with very light lines between the pieces.

## Why

### Sources

- **T, 2026-12-24** (attended; two rounds of five designs, then a pick):
  - "The window, but add a very light grid/separators between the equipment in the inventory to help space things".
  - "There can only be 3 relics, a weapon, and armor worn at a time, not every weapon or armor will be part of a set, and there will be many more sets than just the 4 we have now".
  - "Yes, open the plan PR".
- **The picture T picked from:** [`docs/reports/satchel-window/window-light-grid.webp`](../docs/reports/satchel-window/window-light-grid.webp): a full satchel, a swap, and the start of a run. It is a mock at 390 × 844. Sets beyond today's four, and the recoloured pieces, are invented to fill it.
- **The set rule:** `plan/revamp/sets.md` (S3, confirmed by T 2026-12-21): a set is three relics, one weapon and one armor, and the weapon and armor count only while a relic of that set is worn.
- **What this replaces:** the satchel's places in T's kit mixer (D169: B-04 slot rows in brass, B-05 filter tabs on vellum); the "one line, not one per lane" call for the dock in `plan/revamp/sets.md` (a stand-in's, made for four sets); and row S-01, the Satchel, of `plan/ballots/screens-directions.md`, which T settled by this pick.
- D88 and D99: art and words are T's. D170: no burden or weight anywhere.

### What exists (read in code, 2026-12-24, at 383b1e5)

- **The screen** is `axiomancer-mobile/app/(tabs)/inventory/index.tsx`: a header, `EquipmentDock` (the hero's portrait beside five slot rows), `SlotBanner`, `InventoryTabs`, then `ItemGrid` of `ItemCard`s in its own scroll. Worn pieces are listed again in the grid with a WORN badge.
- **Two pop-ups:** `ItemModal` (a tap on a piece) and `EquipmentDetailModal` (a long press on a worn slot). Only this screen mounts either one.
- **Drag** is built and tested: `useDockDrag.tsx` and the pure `inventory.drag.ts` decide a wear, a move, a take-off or a refusal. `axiomancer-mobile/scripts/equipment-dock-drag-e2e.mjs` walks it in a browser.
- **Sets:** the engine already counts every worn set (`wornSetCounts`, `setProgress` in `axiomancer-mechanics/src/Items/relic-lanes.ts`). Only the presenter narrows it: `dockSet` in `lane-set.engine.ts` returns the leading set.
- **Pieces:** 16 weapons and armor (8 in a set, 8 in none) and 12 relics (each in a set). No set has a sign of its own.
- **Item art** is shown at 28 px in the slot rows today.
- **A piece taken off stays in the satchel:** every worn piece, the starting relic included, is also in `player.inventory`.

## Design

No engine rule, no number and no save field changes. Every chunk leaves a whole, playable satchel.

### Every worn set (336.1)

- `lane-set.engine.ts` gains `wornSets(player)`: every counted set, most pieces first, a tie in registry order, each with its lane id, name, count and total. `dockSet` goes, and today's dock prints one line per counted set until 336.2 replaces it.
- It also gains `pieceSet(item)` (a lane id or `null`) and `ownedSets(player)`: every set the player holds a piece of, worn or carried, in registry order.
- **Glass.** A counted set takes a glass colour. Each set has a home colour by its place in the registry (the grey office is not a set), from six: red `#6b1a20`, ochre `#664611`, jade `#1c5a50`, ultramarine `#1f3a6e`, violet `#4a2a5e`, rose `#6e2f52`, then round again. When two worn sets share a home colour, the one whose relic sits further right takes the next free one. Three relics mean three counted sets at most, so six colours never run out however many sets there are.
- Three more states carry no set colour: clear `#4b5160` (a piece in no set), dark `#2a1316` (a set piece that does not count yet) and empty `#111116`. The colours go in `theme/hue.ts`. The pane's ivory text measures 5.8:1 or better on all nine.

### The window (336.2)

- A new `components/inventory/SatchelWindow.tsx` replaces `EquipmentDock` and `SlotBanner` on this screen. Five panes, left to right: weapon, relic I, relic II, relic III, armor. The middle pane stands tallest, the outer two shortest. `LOADOUT_ROWS` keeps its order, because the SELF sheet reads it.
- Each pane: a pointed arch with lead lines, the piece's art at 60 px in a lit roundel, its set's sign above, its name and its kind below. A piece in no set has no sign.
- Under the window, one line per counted set: its sign, its name and its count, side by side ("Defender 2 of 5").
- **Touch stays as it is today.** A tap picks a pane and filters the pieces to what fits it; a second tap clears it. A long press opens the piece. A drag wears, moves between relics, swaps, takes off, or is refused with today's reason line. The panes register with `useDockDrag` in place of the slot rows, and `inventory.drag.ts` does not change.
- The hero's portrait leaves this screen. It stays on SELF.
- The header is one line: the title and the purse in shillings.

### The set row (336.3)

- Under the window, a row that scrolls sideways: All, No set, then a round button with the sign of each set in `ownedSets`. It filters gear only. "No set" shows gear that belongs to none.
- Below it, Gear, Phials and Sealed as plain words with their counts, and Stuff only while any is held, as today. "All" as an item tab goes: the set row's All covers gear.
- A set filter and a picked pane hold together (the Defender's relics). Choosing Phials, Sealed or Stuff clears both and dims the set row.
- **Signs.** One table, lane id to registry icon, beside `item-glyphs.ts`. Until T makes signs it uses icons the app already carries: `effect-bleed` for Blood Price, `effect-burn` for the Elementalist, `action-shield` for the Defender, `effect-regen` for the Merciful. A test fails when a lane that has relics has no row, so a new set cannot ship without one.

### The grid (336.4)

- Carried pieces only: a worn piece is in the window and leaves the list. The Gear count is the carried count.
- Six across at every phone width. Art at 48 px in a 62 px cell at 390 wide, and 57 px cells at 360.
- **T's light grid:** one hairline between cells, across and down, in the ivory ink at 16% opacity. No line round the outside and no box on a cell. The lines run on past the last piece to the foot of the panel. 24% was drawn too and read as boxes.
- The set's sign sits in the cell's lower right corner. A piece in no set has none. A stack of phials shows its count there.
- Order: weapons, then armor, then relics, each in library order. The cell carries the piece's name for a screen reader, with its kind and its set.
- The category headers and the WORN and NOT WORN badges go: everything in the grid is unworn. `docs/game-model.md` says NOT WORN shows here, so that line changes in the same PR.

### The panel (336.5)

- One panel replaces both pop-ups. It opens in the grid's place, under the window, so the window can show the change.
- **The window previews it.** With a carried piece open, its pane shows the piece in place, outlined in ivory, the counts read as they would be, and a pane that would stop counting goes dark. Nothing is worn until the button is pressed.
- In the panel, top to bottom: the piece's set as five small places (its art marked worn, carried or now; a dashed ring for one the player does not own); its name and stat lines; its signature or effect; "In place of" and what is lost (stats, a signature, each set count that drops); the existing line for a set piece with no relic of its set; the button, and Discard where the piece can be discarded.
- A piece in no set has no strip of five.
- **Which relic comes off:** with three worn, all three show, and a tap picks one. It opens on the picked pane's relic, or the one the engine would replace today. With an empty relic place, "In place of" is absent.
- The button keeps today's verbs (WEAR for a relic, EQUIP, UNEQUIP, DRINK). A long press on a pane opens the same panel for a worn piece, with UNEQUIP and what that loses. Phials show today's heal lines. A sealed item has no button.
- Everything shown comes from the engine calls the pop-ups use now (`computeEquipDelta`, `displacedBy`, `equipItem` run on a copy). No rule is worked out in the view.
- Closing: the open piece's pane, any filter, or the phone's back button.

### Both ends (336.6)

- Two state fixtures: the start of a run as a character, and a full satchel holding every weapon, armor and relic the libraries have. Both join the fixture gallery and the `verify:visual` set.
- What nothing mounts any more is deleted with its tests: `EquipmentDock`, `EquipmentSlot`, `SlotBanner`, `ItemModal`, `EquipmentDetailModal`, and the parts of `ItemCard` no other screen reads. `ItemGlyph` and `EquipDeltaPanel` stay; other screens use them.
- `axiomancer-mobile/docs/VISUAL_LANGUAGE.md`, the look table's B-04 and B-05 rows and the drag walk are brought up to date.

### T's phone (336.7, attended)

T opens the satchel on a preview build at the start of a run and with a full bag, and says whether it feels right. What does not comes back through `/plot` or `/bug`.

### Decisions made upfront (do not ask)

- The window is the screen's one bold thing (`docs/design-direction.md`). The set row, the words and the grid stay plain: no brass, no vellum, no plate behind them.
- The glass, the arches and the lead lines are drawn in code. No picture is generated and no new art file ships.
- The preview moves with a short cross-fade, and with none when the phone asks for reduced motion.
- Every text goes through its type role, and every touch target is at least 44 pt.

### Out of scope

- The set signs as art, new sets and new pieces: T's.
- The fight and hazard screens, and the SELF sheet.
- A bonus for a full set (`plan/revamp/sets.md`, call 1: "For now, no").

## Contracts

- `WornSet` (`laneId`, `name`, `worn`, `total`, `glass`), `wornSets`, `ownedSets` and `pieceSet` in `axiomancer-mobile/state/presenters/lane-set.engine.ts`. 336.2 to 336.5 all read them.

## Acceptance

- **A1** With pieces of two sets counted, the satchel names both with their counts; a set with no relic worn is not named.
- **A2** With twelve invented lanes and every way of wearing three relics from them, no two counted sets ever share a glass colour.
- **A3** The window shows five panes in order (weapon, three relics, armor), each empty, clear, coloured or dark by its piece and what counts.
- **A4** A tap picks a pane, a long press opens its piece, and a drag wears, moves, swaps, takes off and refuses with the same results as before.
- **A5** At 360 and at 390 wide, no piece name in a pane is cut off.
- **A6** The set row lists All, No set and only the sets the player owns a piece of; each filters the gear to exactly those pieces.
- **A7** With twelve invented sets the row scrolls sideways and every sign can be reached.
- **A8** A lane that has relics and no sign fails a test that names the lane.
- **A9** The grid holds carried pieces only, six across, with a hairline between cells and none round the outside.
- **A10** At 360 × 740 at least three full rows of pieces show under the window, and 36 pieces scroll.
- **A11** Opening a carried piece shows the change in the window and the counts, and nothing in the save changes until the button is pressed.
- **A12** With three relics worn, the player chooses which one comes off, and that one does.
- **A13** Wear, equip, unequip, drink and discard all work from the panel, and no other pop-up opens on this screen.
- **A14** The start-of-run and full-satchel fixtures each have a visual baseline at 390 × 844, and no file in the app imports a deleted component.
- **A15** (attended) T says the satchel feels right on a phone, at the start of a run and with a full bag.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] The words the picture adds: "Satchel" as the title (today "INVENTORY"), "No set", "Empty", "In place of", "worn", "carried" and "now". Default: ship them as drafts T can edit on the build's own PR.
2. [T to confirm #2] The set signs. Default: the four stand-in icons above until T makes signs.
3. [T to confirm #3] The brass slot rows and vellum tabs T picked for this screen in the kit mixer go, because the picture has neither. Default: yes, on this screen only.

## Chunks

Measure: 15 open · 0 closed · next A16

- [ ] **336.1** Every worn set is counted and named · S · closes A1, A2 · needs — · alias: SW1a
  - Owns: `lane-set.engine.ts` and its test, `theme/hue.ts`, the set line in `EquipmentDock.tsx`.
- [ ] **336.2** The window takes the place of the slot rows · M · closes A3, A4, A5 · needs 336.1 · alias: SW1b
  - Owns: new `SatchelWindow.tsx` and its test, `app/(tabs)/inventory/index.tsx`, `useDockDrag.tsx` (the targets only), `axiomancer-mobile/scripts/equipment-dock-drag-e2e.mjs`.
  - Carry over the cases in `EquipmentDock.drag.test.tsx` and `EquipmentDock.rows.test.tsx`; do not drop one.
- [ ] **336.3** The set row, and Gear, Phials and Sealed as words · M · closes A6, A7, A8 · needs 336.2 · alias: SW1c
  - Owns: new `SetRow.tsx`, `InventoryTabs.tsx`, the filters in `inventory.engine.ts`, the sign table and its test.
- [ ] **336.4** Carried pieces on a very light grid · M · closes A9, A10 · needs 336.3 · alias: SW1d
  - Owns: `ItemGrid.tsx`, a new cell component, the rows in `inventory.engine.ts`, the NOT WORN line in `docs/game-model.md`.
- [ ] **336.5** One panel for the swap, previewed in the window · L · closes A11, A12, A13 · needs 336.4 · alias: SW1e
  - Owns: new `SatchelPanel.tsx` and its presenter, `inventory.modal.engine.ts`, the preview input of `SatchelWindow.tsx`, `index.tsx`.
- [ ] **336.6** A new run and a full bag, pictured; the old parts deleted · S · closes A14 · needs 336.5 · alias: SW1f
  - Owns: `state-fixture.registry.ts`, `axiomancer-mobile/scripts/fixture-gallery.mjs`, the visual set, the deletions, `axiomancer-mobile/docs/VISUAL_LANGUAGE.md`, `looks.ts`.
- [ ] **336.7** T tries it on a phone (attended) · S · closes A15 · needs 336.6 · alias: SW1g
