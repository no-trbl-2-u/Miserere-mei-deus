# Map — `travel`, the exploration tab, reachability, camera

## 1. What this screen is for

`app/(tabs)/exploration/index.tsx` draws the current map (`selectExplorationViewModel`, `state/presenters/exploration.engine.ts`) inside a pannable/pinchable `<MapCanvas>` (`components/exploration/MapCanvas.tsx`). Tapping a glowing node opens `<NodeConfirmPanel>`; TRAVEL HERE calls `actions.moveTo` then `resolveCurrentMapEvent`, which hands off to the other guides. Tapping a visited place walks back to it at once, however far, along the visited places between (`actions.walkTo`). A `travel` node is a door: the engine moves you to the next map, the app toasts "You cross into <region>." and saves — nothing to play (`state/actions.ts`). The screen also settles owed arrivals (start node, reload mid-move) on mount.

## 2. Enter it directly

- Any fixture without `arrive` lands here: `sage-bw-door-gate` (bw-k1; chapter boss bw-k2 adjacent; the far-bank door bw-b2 lies past the bridge bw-b1), `fresh-start`, `broke-l1-bw-rest`, `l30-bw-hazard`.
- `/dev` (every section starts closed; `dev-section-<key>-toggle` opens one), under WORLD (`dev-section-world-toggle`): `debug-travel-map-<map>` (start node of any map), `debug-travel-node-<id>` (jump + fire that node's event; travel doors in red), `debug-map-reset-button`, `debug-map-complete-button`, `debug-aporia-act1|2|3` (→ `/labyrinth`).
- Node kinds (`ExplorationNode.kind`): `available` (glowing, tappable), `current`, `completed`, `locked`. The road rule: you walk the roads, both ways, one place at a time. A NEW node is `available` only from next door. A VISITED one can be walked back to from anywhere, across visited places only: a quiet one moves on the tap; a village, a door or a quest place with business opens the confirm panel first. A shut road, a held road or an elite a rest brought back stops the walk.
- No seed globals; `__AXM_JUICE_INSTANT__` is irrelevant here.

## 3. Test IDs

| testID | what it is |
|---|---|
| `map-canvas-wrapper` / `map-canvas` | The viewport and the pannable canvas (pan gesture id `map-pan`) |
| `map-backdrop` / `map-vignette` | Art plate and vignette |
| `map-recenter` | RECENTRE — re-fit the camera on current + available nodes |
| `map-overlays-fixed` / `map-gesture-line` | Viewport-fixed chart furniture: the gesture line (wheel on a mouse, pinch on touch). No legend |
| `node-<id>` | A map node. Its accessibility label says what the tap does: open / walked, a road back / too far / no road / sealed: and the quest's reason / here |
| `node-<id>-road-back` | The dashed ring on a visited node next door |
| `node-confirm-shut-reason` | The panel's reason for a road a quest holds shut |
| `node-confirm-panel` | Selected-node sheet |
| `node-confirm-warning` | On a place that holds a boss, below his level: your level and his, and that there is no leaving. It locks nothing |
| `node-confirm-go` | TRAVEL HERE |
| `node-confirm-cancel` | Close the sheet |
| `quest-tracker` / `quest-tracker-row-<quest>` | The quest card at the map's foot: each errand on up to two lines. A tap opens the memoir |
| `errand-eye` | The eye on the quest card's corner. A tap lights lamps along the way to the first errand on the card, and pulls the camera back once to show all of it; a second tap puts them out. Not there when that errand has no place on this map |
| `errand-eye-aura` / `errand-eye-ring` | The eye glows after 12 s on the map with no tap on a place: turning rays, or a steady gold ring with reduced motion. A tap on a place, another screen or leaving the app starts the wait again; dragging the map does not. Never there while the lamps burn |
| `way-lamps` / `way-step-<from>-<to>` / `way-goal` | The lamps, one group for each step (a passage's are smaller, on a dashed arc), and the glow behind the errand's place |
| `exploration-node-toast` | 2 s toast ("Too far from here. Walk to the place beside it first." / "No road you have walked leads there." / "you stand here" / the name of the far place just walked to) |
| `combat-encounter-live` | A fight, on its own `/combat-encounter` route over the map (see combat.md) |
| `settings-dev-tools-link` | Last row of Settings — the way to `/dev` |

## 4. A correct play, step by step

1. Read the node labels; find a `node-<id>` that is `available` (glowing, pulsing).
2. Tap it → `node-confirm-panel` shows its name and kind.
3. `node-confirm-go`. The move commits (`game/world:moved`), then the node's event fires — follow the matching guide. A `travel` door just toasts and redraws the next map.
4. After the event, you are back here with new `available` nodes. If they are off-screen, `map-recenter`.
5. To go back, tap the visited place you want: one tap walks the whole way. To reach a new place that is "too far", tap the visited place beside it, then the new one.

6. Lost? Tap `errand-eye` and follow the lamps. They show the whole way, past places you have not visited, so you still walk it one new place at a time. They go out when you arrive at another place.

## 5. Looks stuck but isn't

- The lamps stop short of the errand: a quest's shut road is in the way, and they lead to the last place before it. The errand's place still glows.

- Tapping a node out of reach, or the one you stand on, "does nothing": it raises `exploration-node-toast` for 2000 ms, then clears. "Too far" is not a lock: walk to the visited place beside it and tap again. Only a place whose panel gives a reason is shut by a quest.
- TRAVEL HERE is not lost: the move applies in-session; only persistence of it was BUG-03.
- Nodes off-screen after a move: the camera deliberately never fights a manual pan (issue #294); press `map-recenter`.
- Pinch/pan limits (MC1a): scale runs from `minScaleFor` (the whole plate in the pane, black around it) to 3; the pinch and wheel are never edge-clamped, so black past the plate's edge is correct, not a bug. A pan that "stops" has brought a plate edge to the middle of the pane (the pan's own limit); `map-recenter` if lost.
- A fixture boot (`?fixture=`) or a `/dev` JUMP owes no arrival — the map draws quietly; that is correct (only the start node and an interrupted move fire on mount).
- A `travel` node consumed nothing and left the old map "incomplete": travel never consumes; the region toast + save is the whole event.
- `setPointerCapture` console errors: synthetic pointer artefacts.

## 6. Actually stuck

- No `available` node, no open session, no overlay, and `node-confirm-go` never enabled (zero reachable nodes with the map not complete).
- `node-confirm-go` pressed, `action/moveTo` logged with `moved:false`, no toast.
- `game/world:moved` logged but the node's event never fires and the map never draws new options.
- `travel` door toast never appears and `vm.region` does not change.
Record: map id + node id (`node-<id>`), the set of node ids visible, last 30 `action`+`game`+`nav` lines, screenshot of the whole canvas after `map-recenter`. `globalThis.__AXM_SKIP_EVENT__()` is for a stuck *event*, not a stuck map — if the map itself has no move, that is the finding.

## 7. Read the log

`__AXM_LOG__.tail(40, { domains: ['action', 'game', 'nav', 'persistence'] })`:
- `action/moveTo`, `action/resolveCurrentMapEvent`, `action/jumpToNode`, `action/travelToMap` (debug level).
- `game/world:moved` (the step), `game/world:processed` (node consumed), `game/game:saved` after a travel door.
- `nav/route-changed {pathname:'/exploration'}` (tab path may include `/(tabs)`).
- `persistence/fixture-boot` on a fixture run; `persistence/fixture-boot-ignored` means dev tools are off and the fixture was dropped.
