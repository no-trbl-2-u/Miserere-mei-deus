# Combat — `MapEventKind: encounter` (incl. boss)

## 1. What this screen is for

An encounter node resolves to a `combat-prelude` event. `<CombatGate>` (`components/CombatGate.tsx`) engages it at once and pushes the full-screen **`/combat-encounter` route**, which mounts `<CombatEncounterPanel>` (`components/combat/encounter/CombatEncounterPanel.tsx`) running the hazard-pattern combat (Spec 26b: stage a card, power it with a die the Color Law allows, APPLY, END PHASE). The panel's own summary ends the fight and the route leaves. Rules live in `@mechanics`; the panel keeps engine state in local React state, so `state.combat` stays `null` for the whole fight (`app/(tabs)/exploration/index.tsx` Phase 200 comments).

## 2. Enter it directly

- Fixture: `/exploration?fixture=sage-bw-door-gate` — Sage L15 on the keep gate bw-k1 (quest nodes settled), chapter boss **bw-k2** one step away. No `arrive`, so you land on the map; tap `node-bw-k2` → `node-confirm-go`. `fresh-start` gives the first fight (tap the first glowing node).
- `/dev` → open ENCOUNTERS (`dev-section-encounters-toggle`; every `/dev` section starts closed, `dev-section-<key>-toggle` opens it) → `debug-trigger-encounter-encounter` (gentlest foe) or `debug-trigger-encounter-boss`; `debug-enemy-map-<map>` then `debug-enemy-<enemyId>` for a specific foe. Both push `/(tabs)/exploration` and fire the prelude; `<CombatGate>` engages it and pushes `/combat-encounter`.
- `/combat-encounter` is the live fight and holds only a staged fight: opened cold it leaves for the map (`combat-encounter-empty` for that frame). Scripts enter a fight through `scripts/live-fight-entry.mjs`.
- Globals: `__AXM_COMBAT_SEED__` (the live fight's engine seed, dev builds only), `__AXM_DICE_INSTANT_SETTLE__` and `__AXM_JUICE_INSTANT__` (skip roll/juice animations).

## 3. Test IDs

| testID | what it is |
|---|---|
| `combat-encounter-live` | The live fight route (`/combat-encounter`) |
| `combat-reveal` | Pre-fight reveal (foe, phases, your vitae) |
| `combat-reveal-column` | The reveal's name, LEVEL and VITAE column |
| `combat-reveal-stats` | The reveal's LEVEL and VITAE line |
| `combat-reveal-frame-<tier>` | The foe's figure frame on the reveal |
| `combat-reveal-ground-<tier>` | The fading ground behind the figure |
| `combat-reveal-chip` | An elite's ELITE chip on the reveal |
| `combat-reveal-boss-card` | A boss's held title card, the whole reveal; one tap starts the fight (no ENTER, no WITHDRAW) |
| `combat-enter` | ENTER — starts the fight and rolls the first tray |
| `combat-withdraw` | WITHDRAW on the reveal — flee the fight |
| `combat-board` | The board |
| `combat-hud` | Enemy HUD block (vitae, intent) |
| `combat-intent` | The foe's sign (its next move, a kind); **a tap opens `combat-intent-slip`** |
| `combat-intent-slip` / `combat-intent-slip-kind` / `combat-intent-slip-name` / `combat-intent-slip-line` / `combat-intent-slip-words` / `combat-intent-slip-holding` | What the sign means, the words the move carries, and what the foe's WARD holds now. A tap anywhere or a drag closes it |
| `combat-dice-tray` | Your rolled dice, on their shelf (`combat-shelf-tray-<n>`; banked dice on `combat-shelf-banked`) |
| `combat-hole-<id>` | A die that rolled MISS: it fell through the shelf and powers nothing this turn |
| `combat-die-<id>` | One die (`components/combat/encounter/CombatDie.tsx`); tap gesture is `combat-die-tap-<id>` |
| `combat-dice-skip` | Skip the roll ritual |
| `combat-hand` | Hand strip |
| `combat-hand-<uid>` | One card in hand; **a tap stands it** (`aria-selected`), **a second tap stages it**, **held still (450 ms) it is read** (`combat-card-detail`), **a drag to `combat-play-area` stages it too** |
| `combat-card-grey` | The face of a card neither line of which can be played now (TANGLE, a foe's limit on cards, its own cost). It can still be read and scrapped |
| `combat-card-tag` | The red tag on a standing card: why it is grey, or that nothing is left to discard |
| `combat-play-area` | Stage area |
| `combat-staged-<uid>` | The staged card |
| `combat-staged-die` | The die socket on the staged card |
| `combat-apply-<uid>` | APPLY the powered card |
| `combat-conviction` / `combat-trash` / `combat-scrap-here` / `combat-scrap-left` / `combat-scrap-paid` | The Conviction box. While a card from the hand is in the air it grows, says SCRAP HERE and how many scraps still pay ("2 left"); `combat-trash` is the drop target there (always mounted, unseen at rest). "+1" rises when a scrap paid |
| `combat-drop-reject` | Flash when a die is dropped on a wrong-colour card |
| `combat-signature-<id>` | A Signature skill; **a tap opens `combat-skill-details`**, **a hold of 1 s spends it** |
| `combat-skill-details` / `combat-skill-details-name` / `combat-skill-details-cost` / `combat-skill-details-what` / `combat-skill-details-line` / `combat-skill-ring` | The skill's details beside it; the line at the foot says "Hold to spend 4", "Keep holding", "Let go early: nothing spent", or why it cannot be spent. A tap anywhere closes them. The ring fills with the hold |
| `combat-end-phase` | END PHASE (the button at the right of the footer dock) — closes your turn, enemy acts, tray re-rolls |
| `combat-end-consequence` | Consequence line shown above END on a dead tray |
| `combat-end-rounds-left` / `combat-end-hourglass` | From round 45: the rounds left after this one, beside the running hourglass (red for the last two); ending round 60 is a defeat |
| `combat-end-held` | The round-limit line a hold on END opens; a hold never ends the turn |
| `combat-rail` / `combat-rail-vitae` / `combat-rail-vitae-bar` | Footer dock: VITAE value and fill bar |
| `combat-player-medallion` | The player avatar at the left of the footer dock; tap opens `combat-pilgrim-modal` |
| `combat-pilgrim-log` / `combat-log` / `combat-pilgrim-log-back` / `combat-pilgrim-close` | Combat log, inside the pilgrim modal: LOG opens it, BACK returns to the stats |
| `combat-card-detail` / `combat-card-detail-close` | Card detail modal (deliberate; has a dismiss) |
| `combat-mercy` / `combat-mercy-spare` / `combat-mercy-finish` | The mercy check: now and then a normal foe, falling, asks spare or finish. `/dev` ENCOUNTERS, `debug-mercy-check-toggle`, forces it |
| `combat-summary-spare-reward` / `combat-summary-spare-left` / `combat-summary-spare-journal` | A spared foe's one table roll, pictured and named in the panel over CONTINUE; the card not taken beside it, face down until it burns to an outline (a tap ends it); and the journal entry the spare opened. `/devspare?gift=` previews each gift |
| `combat-rewards` / `combat-reward-<cardId>` / `combat-reward-preview` / `combat-reward-preview-select` / `combat-reward-preview-close` / `combat-reward-confirm` / `combat-reward-skip` | SPOILS card pick. The cards scroll; TAKE NOTHING, TAKE CARD and an elite's UPGRADE INSTEAD stay at the screen's foot |
| `combat-summary` / `combat-summary-close` | Post-fight summary; Continue ends the fight and the route leaves for the map (`app/combat-encounter/index.tsx` `onExit`; after a defeat the run resets first, keeping the character) |
| `combat-encounter-empty` | The route opened with no staged fight (it leaves at once) |

## 4. A correct play, step by step

1. Wait for the URL `/combat-encounter` then `combat-reveal`, then press `combat-enter`.
2. **Tap** a `combat-hand-<uid>`: it stands and the fan parts. Wait about 200 ms and **tap it again** → it becomes `combat-staged-<uid>` (or plays FREE at once when no die in the tray could power it). A **drag** into `combat-play-area` does the same in one move. Holding a card still opens `combat-card-detail` — close it with `combat-card-detail-close`. A tap anywhere else on the board lays a standing card down.
3. **Drag** a `combat-die-<id>` whose colour matches the card onto `combat-staged-<uid>`; success shows `combat-staged-die`. A die whose aria-label says `MISS face` powers nothing — pick another. A wrong colour flashes `combat-drop-reject`. Use real pointer moves (down → several moves → up); `scripts/combat-round-e2e.mjs` `dragTo` is the reference.
4. Press `combat-apply-<uid>`. Repeat 2–4 while dice remain, or scrap a card by dragging it onto the Conviction box at the top left (`combat-trash`).
   With enough Conviction, **press and hold** a `combat-signature-<id>` for a full second (mouse down, wait 1.2 s, up); `combat-conviction` drops by its price. Letting go early spends nothing.
5. Press `combat-end-phase`; the enemy acts (its lunge plays and the damage floats rise), the tray re-rolls.
6. Repeat until the foe breaks. Answer `combat-mercy-spare`/`-exploit` or `combat-mercy-spare`/`-finish` if asked. A Spare goes straight to the summary: no card reward.
7. Pick a reward: one tap on `combat-reward-<cardId>` selects it, then `combat-reward-confirm` takes it (a second tap on the selected tile opens `combat-reward-preview` to read it in full; its `combat-reward-preview-select` keeps the pick and closes); or `combat-reward-skip`; press `combat-summary-close`. The number beside a tile's seal (`lane-count-<laneId>`) is how many cards of that lane the deck holds. The route leaves at once and you are back on the map; no seal or carry-on panel follows.

## 5. Looks stuck but isn't

- Dead foe (0 vitae) with the board still up: SPOILS (`combat-rewards`) then `combat-summary` render over it; Continue closes it (PLAYTEST_BUGS_2026-09-18 "ruled out").
- `combat-card-detail` / `combat-reward-preview` covering the board are deliberate modals — use their `-close` (or `-select`).
- Dice do nothing right after ENTER / END PHASE: the roll ritual is animating (`state/combat/dice-roll-ritual.ts`); wait, or set `__AXM_DICE_INSTANT_SETTLE__` before boot. `combat-dice-skip` also ends it.
- Impact/shake/number-pop pauses (`lib/juice`): set `__AXM_JUICE_INSTANT__` or wait ~1 s.
- A grey card that will not play: neither of its lines can be played now. Tap it: the red tag (`combat-card-tag`) says what it needs. Dropped into play it goes back to the hand and stands.
- A die that will not drop on a card: colour mismatch (`combat-drop-reject`) — try another die or card, not the same one again.
- `setPointerCapture` console errors: artefacts of synthetic pointer events, not a bug.
- The header VITAE bar under the seal is hidden on purpose during combat.
- Reloading mid-fight restarts the same foe from the top (owner call 2026-09-25, `selectResumableFight`); not a loss of state.

## 6. Actually stuck

- `combat-reveal` never appears after tapping a boss/encounter node and the map is idle: no prelude fired — check `action/resolveCurrentMapEvent` and `game/world:moved` in the log.
- Board with no `combat-hand-*`, no dice, no `combat-end-phase`, and no overlay for > 5 s (with instant globals set).
- `combat-summary-close` pressed and the summary stays, or the URL stays `/combat-encounter`.
- `combat-encounter-empty` outside the sandbox, or `error-boundary-screen`.
Record: fixture/trigger used, foe name (`combat-reveal` or `combat-hud`), turn count, the last 30 `combat` + `action` log lines, a screenshot. If you must move on, call `globalThis.__AXM_SKIP_EVENT__()` (dev-only) and file that as a finding in its own right.

## 7. Read the log

`__AXM_LOG__.tail(50, { domains: ['combat', 'game', 'action'] })`:
- `combat/encounter-mounted`, `combat/encounter-exited` — the panel's lifetime.
- `combat/end-phase:begin`, `combat/end-phase:threat-resolved`, `combat/end-phase:tray-rolled`, `combat/end-phase:turn-closed` — one END PHASE.
- `game/combat:started`, `game/combat:ended`, `game/character:levelup`.
- `action/beginHazardEncounter`, `action/fleeEncounter`, `action/resolveCurrentMapEvent` (debug level).
- `error/react-boundary` means the panel crashed.
