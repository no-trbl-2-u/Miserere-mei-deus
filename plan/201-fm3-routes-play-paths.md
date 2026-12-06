# 201 — The feature map says where a player gets, not where a gate exists

> The map marks a route `reachable` when any flow path reaches it, and every shell gate (rest, Anvil, events, labyrinth) is mounted at the root, so a route a player can never reach by play still reads "yes". This adds a second, honest flag, `played`, and says plainly which routes have no play path today.

## Why

### Sources

- **`plan/AUDIT.md`, "Five reachable routes have no play path from a fresh save, only shell-gate edges" (FM1d drive, 2026-10-21; left open 2026-11-22 for want of a spec saying what `reachable` means).**
- **T triage, 2026-12-06:** plot it. Content only from T's brief (D88, D99), so no node, NPC or event is invented here.
- Decisions: D54 (the Labyrinth door is sealed and the module parked), D24 (superseded by D54), D5 (wire an entry, scope with the map re-authoring).

### What exists today (verified on `origin/main` 8ca7ed2dc, 2026-12-06)

The audit named five routes. Chapter 1 has landed since 2026-10-21, so three of them now have a play path and two still do not.

| Route | Played from a fresh save? | Evidence |
|---|---|---|
| `rest` | yes | Rest nodes `bw-w4`, `bw-h5`, `bw-l3` on the Breakwater, camp rests in the later regions (`MapEvents/content.ts`); `e2e:act1-walk` presses REST on `/rest`. |
| `village` | yes | Villages `bw-t4`, `bw-m5`, `cw-18`, `bc-12`, `ld-14`; the walk opens each hub. |
| `blacksmith` | yes | Each village carries the Anvil counter (`villagePool`); the walk presses `village-anvil`, lands on `/blacksmith`, forges and leaves. |
| `dialogue` | **no** | All four maps carry `npcs: []`. `selectPacedEventRoute` says only the dev menu's dialogue jump seeds a dialogue cursor and no map event does. Quest givers speak on the quest screen, not here. The feature-map drive reaches it only by the fixture `apprentice-staged-dialogue`. |
| `labyrinth` | **no, by decision** | D54: `ld-15` is a sealed cutscene, the module is parked; `docs/game-model.md` says the Labyrinth is parked and unreachable. The drive reaches it by the dev world-travel seam. Its re-theme is B9 (134.9, Held). |

- The audit's wording is still true of the drive: `axiomancer-mobile/scripts/feature-map-e2e.mjs` plays only the first road to `bw-w2`, so rest, village and blacksmith show as "dev seam or state fixture only" in its report. The Act 1 walk plays them; the two reports never meet.
- `reachable` is built in `scripts/feature-map.evidence.mjs` (`reachability`) from every `flow` edge, shell-gate edges included. The render already tells the two apart (`isShellGateEdge` in `scripts/feature-map-render.mjs`) for the dead-end list only.
- A gate-fed route cannot be judged from edges: every event route (rest, village, cache, hazard, cutscene, quest) is entered through a gate after a node resolves, so dropping gate edges would mark all of them unplayed, wrongly. Whether a player gets there depends on which node kinds the Act 1 maps carry.

## Design

- **The small version first.** Keep `reachable` and everything that reads it (the drive's input contract, the README table, the notes) exactly as they are: it means "a flow path exists, gates included". Add one flag beside it, `played`, meaning "a player reaches this route by play from a fresh save". Nothing that consumes `reachable` changes.
- **How `played` is set** (`scripts/feature-map.evidence.mjs`, same `{ value, source }` shape):
  - A route reached from `route:index` over flow edges that are not shell-gate edges: yes, with the path as source.
  - A gate-fed route: read from a small table, `scripts/feature-map.gates.json`, one entry per gate route (`rest`, `village`, `village/rest`, `village/shop`, `blacksmith`, `cutscene`, `cache`, `hazard`, `quest`, `travel`, `item-reward`, `combat-encounter`, `dialogue`, `labyrinth`, and any other the builder finds fed only by a gate). An entry names what opens it: a map-event kind, a village counter, or `none` with a reason. Kind entries are `yes` only when the Act 1 maps carry that kind: the evidence reads a committed list of the kinds the Act 1 pools carry, written by a mechanics test from `planAct1Walk`'s pools and checked for staleness (the test fails when the file differs), so a new or removed kind moves the flag and nothing is hand-set.
  - An entry of `none` is `no`, and its `reason` is rendered (README anomaly list and the feature note): dialogue "no map event seeds a dialogue; Act 1 stages no NPC" and labyrinth "sealed, D54; re-theme is B9 (134.9)".
- **The README** gains a `Played` column beside `Reachable` and one anomaly list, "Wired but not played", each route with its reason. The built-but-unreachable and dead-end lists are unchanged.
- **The drive report** (`axiomancer-mobile/scripts/lib/feature-map-drive.mjs`, `formatReport`): each seam-only route is annotated from the map. `played: yes` reads "no play leg here; `e2e:act1-walk` plays it"; `played: no` reads "no play path (see the map's reason)". The drive's rule is unchanged: it still fails a reachable route it never reached, and a seam still counts as a reach.
- **No node, NPC or event is added.** Placing an NPC on a Chapter 1 node is content, plotted only from T's brief. The spec 177 NPC lines are still `[NPC Content Needed]` placeholders in the People voice (spec 177, "Spoken lines stay out"), so there is no brief to link a placement to.

### Decisions made upfront (do not ask)

- `reachable` keeps its meaning and its key: renaming it would change the drive's input contract (`requiredRoutes` reads `reachable.value`) for no gain. `played` is added, not substituted.
- Gate edges stay in the map and in `reachable`; they are marked distinct by the new flag, not removed (removing them would flip routes players do reach).
- The Act 1 kinds list is generated from the engine, never typed by hand; stale means a failing test.

## Acceptance

- **A1** `features.json` carries `played` on every route and dev route, in `{ value, source }` form after `reachable`; `feature-map.test.mjs`'s key-order pin is updated. A route with a non-gate flow path is `yes` with the path as source.
- **A2** A gate-fed route's `played` follows `scripts/feature-map.gates.json` and the generated Act 1 kinds list: `rest`, `village` and `blacksmith` are `yes`; `dialogue` and `labyrinth` are `no`, each with its reason as source. A mechanics test fails when the committed kinds list differs from the Act 1 pools, and the evidence test fails on a gate route with no entry.
- **A3** The README table has a `Played` column and a "Wired but not played" list naming `dialogue` and `labyrinth` with their reasons; each feature note's front matter carries `played`. `feature-map-render.test.mjs` pins the column and the list.
- **A4** The drive report annotates every seam-only route from the map's `played` flag, as in Design, and a test over `formatReport` pins both wordings. The drive's pass and fail rules are unchanged.

## Open questions

1. Should Chapter 1 stage an NPC that opens the dialogue screen, so `dialogue` is played? Default: no; the map says "not played" until T writes who, where and the lines (People voice, spec 177). Or: name the NPC and node now and `/plot` it as content. `[T to confirm #1]`
2. Should the Labyrinth stay "not played, sealed" until B9 (134.9)? Default: yes, as D54 rules. Or: open an entry earlier, which reopens D54 and is T's own decision to make. `[T to confirm #2]`

## Chunks

Measure: 4 open · 0 closed · next A5

- [ ] **201.1** The `played` flag, its gate table, the README column and the "Wired but not played" list · M · closes A1, A2, A3 · needs — · alias: FM3a
  - `scripts/feature-map.evidence.mjs`, `scripts/feature-map.gates.json`, `scripts/feature-map.mjs` and `feature-map-render.mjs`; the mechanics test and committed Act 1 kinds list; the regenerated `docs/feature-map/` (features.json, README, notes, canvases); their tests.
  - Measure: `node scripts/feature-map.mjs` then the render are clean and committed; `rest`, `village` and `blacksmith` read `played: yes`, `dialogue` and `labyrinth` read `no` with reasons.
- [ ] **201.2** The drive report says whether the Act 1 walk plays each seam-only route · S · closes A4 · needs 201.1 · alias: FM3b
  - `axiomancer-mobile/scripts/lib/feature-map-drive.mjs` and `feature-map-drive.test.mjs`.
  - Measure: the drive report for the committed map lists `rest`, `village` and `blacksmith` as played by `e2e:act1-walk`, and `dialogue` and `labyrinth` as having no play path.
