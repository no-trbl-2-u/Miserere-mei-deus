# 330 — No empty rooms: four screens stop showing what can never fill

> The Satchel's Stuff tab and the Self tab's Afflictions and Blessings hide while they are empty, the Breakwater's description is finally shown, and a locked character square answers a tap.

## Why

### Sources

- **T's calls, 2026-12-24** (attended session on the "Chapter 1 gap map" of 2026-12-23, gaps 18, 19, 24 and 5):
  - The Stuff tab is hidden while empty.
  - Afflictions and Blessings is hidden while empty.
  - The map's description is shown once on arrival, then whenever the map's name is tapped.
  - Character select keeps all eight squares.
- **Decisions:** D108 (T, 2026-10-26: a two-row carousel of squares, locked squares a question mark, three characters for December). Showing fewer squares would reverse it, so the squares stay.

### What exists (read in code, 2026-12-24, at d20315b)

- **Stuff** is the `material` category (`axiomancer-mobile/state/presenters/inventory.engine.ts`, `buildTabs`). The only material grant in the game is the Labyrinth's (`World/Labyrinth/labyrinth.pools.ts`), and the Labyrinth is held (spec 322), so the tab is empty for every Chapter 1 player.
- **Afflictions and Blessings** reads `player.effects` (`state/presenters/character.engine.ts`). Fight effects end with the fight and are not written back, and no map content sets a lasting effect, so the section always reads "none at hand".
- **The map's description** is written on the map definition (`World/Continents/Coastal-Village/breakwater-chapter.ts`, two sentences) and no screen reads it. `state/presenters/exploration.engine.ts` uses node descriptions only.
- **Locked squares** render as a plain view with a question mark and the label "Locked"; a tap does nothing (`app/character-select/index.tsx`, `renderSquare`). The words "No one answers yet" exist in `CHARACTER_SELECT_COPY.lockedHeadline` and show only in the all-locked dev state.

## Design

- **Stuff:** `buildTabs` leaves the Stuff tab out while the player holds no item of its category; the tab returns the moment one is held. If Stuff is the selected tab when it empties, selection falls to the first tab.
- **Afflictions and Blessings:** the section (heading and "none at hand" line) is left out of the Self tab while `player.effects` is empty, and shown as today when it is not.
- **The map's description:**
  - On the first arrival at a map in a run, the map screen shows the description once, in the same quiet line treatment the screen uses for a node's own line, dismissed by a tap or by the first move.
  - After that, tapping the map's name in the header shows it again; a second tap or a move hides it.
  - "Seen once" is a per-run `GameState.flags` entry (`ui:map-described:<map>`), the same pattern as the first-fight hint (`state/combat/play-hint.ts`). No save field is added.
  - It applies to every map that has a description; a map without one shows nothing and its name is not tappable.
- **Locked squares:** a locked square becomes pressable. Tapping it selects it: the detail area shows the question-mark portrait, the existing headline "No one answers yet" and no stats, and CONFIRM is disabled. Tapping a real character restores her. No new words are written; `lockedLine` ("Every square is locked.") stays for the all-locked state only.

### Decisions made upfront (do not ask)

- Hiding, not removing: the Stuff tab and the Afflictions section stay in code, because the Labyrinth and later chapters can fill them.
- No material or lasting effect is added to Chapter 1 to fill these screens (content is T's, D88).
- The description is the text as written; this spec changes no word of it.

## Acceptance

- **A1** With no material held the Satchel shows no Stuff tab; with one held it shows it; emptying it while selected moves selection to the first tab.
- **A2** With no effects the Self tab shows no Afflictions and Blessings section; with an effect it shows the section as today.
- **A3** A new run's first arrival on the Breakwater shows the map's description once; a reload of the same run does not show it again unprompted.
- **A4** Tapping the map's name shows the description, and a second tap or a move hides it.
- **A5** Tapping a locked square shows "No one answers yet", disables CONFIRM, and tapping a real character restores her and enables CONFIRM.

## Open questions

None. T answered all four on 2026-12-24.

## Chunks

Measure: 5 open · 0 closed · next A6

- [ ] **330.1** The Stuff tab hides while empty · S · closes A1 · needs — · alias: ES1a
  - Owns: mobile `state/presenters/inventory.engine.ts`, `state/e2e/inventory.engine.test.ts`, `state/e2e/inventory.screen.test.tsx`, `app/(tabs)/inventory/index.tsx` if selection needs it.
- [ ] **330.2** Afflictions and Blessings hides while empty · S · closes A2 · needs — · alias: ES1b
  - Owns: mobile `state/presenters/character.engine.ts`, `app/(tabs)/character/index.tsx`, `state/e2e/character.engine.test.ts`.
- [ ] **330.3** The map shows its description on arrival and on a tap of its name · S · closes A3, A4 · needs — · alias: ES1c
  - Owns: mobile `state/presenters/exploration.engine.ts`, the map screen's header component under `app/(tabs)/exploration/`, `state/e2e/exploration.engine.test.ts`.
  - Read footgun `owed-arrival-eats-deferred-resolve` before touching the screen's mount effect.
- [ ] **330.4** A locked square answers a tap · S · closes A5 · needs — · alias: ES1d
  - Owns: mobile `state/presenters/character-select.engine.ts`, `app/character-select/index.tsx`, `state/presenters/__tests__/character-select.test.ts`.
