# 329 — The Ledger tells the truth: a run log in the save, read by the Chronicle, the fall count and Fights won

> The save keeps a short log of the run (fights won, falls, errands finished). The Ledger's Chronicle, its fall count and the chapter's "Fights won" all read that one log, a finished errand keeps its words, and the empty keepsakes line goes.

## Why

### Sources

- **T's calls, 2026-12-24** (attended session on the "Chapter 1 gap map" of 2026-12-23, gaps 4, 8, 9, 10 and 12):
  - A finished errand shows its description and its steps, each ticked.
  - The keepsakes line is hidden while the player holds none.
  - Fight deaths count as falls, per run.
  - "Fights won" counts fights won in this run. T: "I'm just going to delete my old save so it doesn't matter", so no handling for older saves is owed.
  - The Chronicle is kept in the save, per run: fights with the foe's name, falls and finished errands. No story moments (the Story tab holds those).
- **Candidate promoted:** "The Chronicle is an in-memory event buffer" (`plan/CANDIDATES.md`, proposed 2026-10-02, accepted by T for after the RC tag).
- **Decisions:** D57 (a measurement is not a gate; nothing here is measured). No rules, card or balance number moves.

### What exists (read in code, 2026-12-24, at d20315b)

- **The Chronicle** is built from `_recentEvents`, a 20-slot ring of every app event held in memory only (`axiomancer-mobile/state/store.ts`). It starts empty, is cleared on load (`state/menu/store-actions.ts`) and is not in the engine's saved slice. The presenter shows at most 12.
- **The fall count** reads `hazard-death:` flags only (`state/hazard/store-actions.ts`). A lost fight calls `playerDied('fight')` and stamps nothing, so the Ledger still says the player has not fallen.
- **"Fights won"** on the chapter-complete screen is `defeatedEnemies(...).length`: kinds of foe, de-duplicated by slug, and the codex survives a run over, so it includes earlier runs (`state/presenters/chapter-complete.engine.ts`).
- **A finished errand** is rebuilt with `description: ''` and `objectives: []` (`buildCompletedRows` in `state/presenters/memoir.engine.ts`). The engine stores completed quest names only; the text is in `World/breakwater-chapter.questline.ts`, and `listQuestlines()` already serves it to the quest tracker.
- **Keepsakes:** no code writes either keepsake flag prefix, so the line can never fill. Souls can: an expired foe debuff banks one (`Combat/combat.engine.ts`), so the souls line stays.
- **The engine seams exist:** `END_COMBAT`, `PLAYER_DIED` (cause `fight` or `hazard`) and `TURN_IN_QUEST_STEP` are reducer actions (`Game/game.reducer.ts`). A run over rebuilds the state (`Game/death.ts`, `runOverState`).
- **Saves:** `game.migrate.ts` loads only the current `GAME_STATE_VERSION` (41) and offers any other save for deletion.

## Design

### The run log (engine)

- `GameState` gains an optional `runLog?: RunLogEntry[]`. An entry is one of:
  - `{ kind: 'fight', foe: string, foeName: string, node: string, spared: boolean }`, appended by `END_COMBAT` on a win (a spare is a win).
  - `{ kind: 'fall', cause: 'fight' | 'hazard', node: string }`, appended by `PLAYER_DIED` when the outcome is a revive. A death that ends the run appends nothing: the run and its log are gone.
  - `{ kind: 'errand', quest: string }`, appended when `TURN_IN_QUEST_STEP` completes a questline's last step.
- The log is per run: `runOverState` and `freshRunKeepingCharacter` start it empty. It is not capped. A full Act 1 clear writes fewer than 150 entries of a few dozen bytes each.
- No timestamps, no XP, no state snapshot. Order is the order of the array.
- Selectors exported from the engine: `runLogFightsWon(state)`, `runLogFalls(state)`, and the log itself.

### The Ledger (mobile)

- **Chronicle:** built from `runLog`, newest first, every entry of the run (the list scrolls; today's cap of 12 goes). A fight reads with the foe's name, a fall with its cause, an errand with its title. Wording reuses the Chronicle's existing line shapes; no new sentence patterns.
- `_recentEvents` stays for what else reads it (`components/ErrorBoundary.tsx`); the Ledger stops reading it.
- **Fall count:** `runLogFalls`. The `hazard-death:` flag stays written (the hazard flow reads it) but the Ledger no longer counts it.
- **Finished errands:** `buildCompletedRows` looks the quest up in `listQuestlines()` and shows its description and its objectives, each marked done with the existing ticked bullet (`QUEST_OBJECTIVE_BULLET`).
- **Keepsakes:** the keepsakes line renders only when the player holds at least one. The souls line is unchanged.

### Fights won

- The chapter-complete row reads `runLogFightsWon`. A save with no `runLog` field shows no row, by the screen's own rule that a stat the state cannot give is left out.

### Save compatibility

- **`GAME_STATE_VERSION` does not move.** `runLog` is optional; a save written before this spec loads unchanged with no log, and the first logged event creates it.

### Decisions made upfront (do not ask)

- One log serves the Chronicle, the fall count and Fights won, so the three cannot disagree.
- A run-ending death is not logged. The count is falls survived in this run, which is what "per run" can mean when a run over clears the run.
- The Labyrinth's defeat path (`resetRun`) is not a fall and is not logged.
- The log is uncapped for the run.

## Contracts

`RunLogEntry` and the two selectors, exported from `axiomancer-mechanics/src/index.ts` as 329.1 writes them.

## Acceptance

- **A1** A won fight, a survived fall (fight and hazard) and a finished errand each append one entry of the shape above; a run over and a fresh run start with an empty log.
- **A2** A save written before this spec, at the same `GAME_STATE_VERSION`, loads unchanged; a state with a log survives save and load byte for byte.
- **A3** A finished errand in the Ledger shows its description and every step ticked; an errand in progress is unchanged.
- **A4** With no keepsake held the Ledger shows no keepsakes line; with one it shows the line.
- **A5** After a reload the Chronicle lists the run's fights (with the foe's name), falls and finished errands, newest first, and a burst of other events removes nothing from it.
- **A6** The fall count rises by one after a survived death in a fight and after one in a hazard.
- **A7** "Fights won" equals the number of fights won in this run (two wins against the same kind of foe count two); a save with no log shows no row.

## Open questions

None. T answered every call on 2026-12-24.

## Chunks

Measure: 7 open · 0 closed · next A8

- [ ] **329.1** The run log in the save · M · closes A1, A2 · needs — · alias: LD1a
  - Owns: `Game/types.ts`, `Game/game.reducer.ts` (the three seams), `Game/death.ts`, `Game/store.ts` (the saved slice), `index.ts` (additive), their tests. Engine only.
  - Changes mechanics' public surface: run the mobile gate too.
- [ ] **329.2** A finished errand keeps its words; the empty keepsakes line goes · S · closes A3, A4 · needs — · alias: LD1b
  - Owns: mobile `state/presenters/memoir.engine.ts`, `state/e2e/memoir.engine.test.ts`, `app/(tabs)/memoir/index.tsx` if the completed card needs a layout change.
- [ ] **329.3** The Chronicle and the fall count read the run log · M · closes A5, A6 · needs 329.1, 329.2 · alias: LD1c
  - Owns: the same mobile files as 329.2, after it, and `state/hazard/store-actions.ts` only where the Ledger read the flag.
- [ ] **329.4** Fights won counts the run's fights · S · closes A7 · needs 329.1 · alias: LD1d
  - Owns: mobile `state/presenters/chapter-complete.engine.ts` and its tests (`state/presenters/__tests__/chapter-complete.*`, `state/e2e/chapter-complete-crossing.engine.test.ts`, `app/__tests__/chapter-complete.screen.test.tsx`). Not `chapter-complete.copy.ts`: the label stands.
