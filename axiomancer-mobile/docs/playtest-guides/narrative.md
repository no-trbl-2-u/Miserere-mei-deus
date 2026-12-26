# Narrative — `village` (with shop), `cutscene`, `narration`, `interaction`

## 1. What these screens are for

Paced (narrative-choice) events sit in the event slice and `<EventGate>` (`components/EventGate.tsx`) pushes one route per kind (`state/presenters/event.engine.ts` `selectPacedEventRoute`): `interaction` and `narration` → `/dialogue` (an NPC tree, `app/dialogue/index.tsx`; `narration` is the same screen with a tree and no NPC), `village` → `/village` (merchants + buy/sell shop, `app/village/index.tsx`), `cutscene` → `/cutscene` (authored lines, `app/cutscene/index.tsx`), anything else → `/event`. Every screen's only exits are a choice or `actions.dismissEvent()`; each pops itself when the event clears.

## 2. Enter it directly

- `/dev` sections start closed; `dev-section-<key>-toggle` opens one (dialogue chips under STORY, `dev-section-story-toggle`; the quick triggers under ENCOUNTERS, `dev-section-encounters-toggle`).
- Dialogue: `/exploration?fixture=apprentice-staged-dialogue` (`arrive` → `/dialogue`, the fixture NPC staged on the Breakwater's bw-w2). `/dev`: `debug-dialogue-<map>-<npc-slug>` opens any staged tree.
- Village: `/exploration?fixture=wanderer-staged-village` (`arrive` → `/village`, 240 shillings). `/dev`: `debug-trigger-encounter-village` (synthetic two-merchant village); `debug-currency-large-grant` (under RUN & DIAGNOSTICS, `dev-section-run`) first if you want to buy.
- Cutscene: `/exploration?fixture=wanderer-staged-cutscene` (`arrive` → `/cutscene`, a placeholder cutscene staged on bw-w2). `/dev`: `debug-trigger-encounter-cutscene`. Map start nodes also fire their own omen on landing (`fresh-start`).
- Narration: no dedicated fixture or dev trigger; reached by walking onto a narration node (see `DebugWorldTravel`'s `debug-travel-node-<id>` chips, which fire the node's authored event).
- No seed globals apply; `__AXM_JUICE_INSTANT__` does not affect the cutscene fade (it is RN `Animated`, honours reduced motion).

## 3. Test IDs

| testID | what it is |
|---|---|
| `dialogue-inactive` | `/dialogue` with no event (pops back) |
| `dialogue-scroll` | Scroll view |
| `dialogue-nameplate` | Speaker name |
| `dialogue-speech` | Current line |
| `dialogue-choice-<id>` | A choice; first tap arms it, second confirms |
| `dialogue-choice-<id>-confirmed` | The armed state marker |
| `dialogue-choice-<id>-consequences` | Consequence chips under a choice |
| `village-inactive` | `/village` with no event |
| `village-scroll` | The hub's scroll view |
| `village-host` / `village-host-line` | The host's portrait and line on the hub |
| `village-merchant-<name>` | Merchant card, under the hub's counters |
| `village-purse` | Shillings and VITAE (hub and each counter screen) |
| `village-open-rest` | Tap to open the paid rest's screen (`/village/rest`) |
| `village-open-shop` | Tap to open the Shop's screen (`/village/shop`) |
| `village-rest-screen-back` / `village-shop-back` | BACK TO THE VILLAGE / LEAVE THE SHOP: back to the hub |
| `village-note` | What the last counter did, or why it refused (on that counter's screen) |
| `village-rest` | Tap to rest for shillings (disabled when refused) |
| `village-rest-price` / `village-rest-effect` / `village-rest-refusal` | Rest counter copy |
| `village-card-<cardId>` | The card in the middle of the Shop's carousel (one at a time) |
| `village-shop-counter` / `village-gear-counter` | Position counter, e.g. `2 of 5`, on the cards / gear side |
| `village-shop-peek-prev` / `village-shop-peek-next` | The neighbours peeking at the sides: press one to step to it (a swipe does the same) |
| `village-shop-toggle` | Tap to switch the carousel between CARDS and GEAR (absent when the village has no gear) |
| `village-equipment-<pieceId>` | Tap to buy the gear piece in the middle (disabled when refused) |
| `village-equipment-<pieceId>-price` / `village-equipment-<pieceId>-effect` / `village-equipment-<pieceId>-refusal` | Gear price (SOLD once bought), effect line and refusal |
| `village-card-<cardId>-buy` | Tap to buy (disabled when refused) |
| `village-card-<cardId>-price` / `village-card-<cardId>-refusal` | Card price (SOLD once bought) and refusal |
| `village-remove` | Tap to open card removal: the deck's list stands in place of the wares, from the top (disabled when refused) |
| `village-remove-card-<cardId>` | Tap to remove that card |
| `village-remove-cancel` | KEEP THEM ALL, at the screen's foot in place of `village-shop-back` while the list is open. Tap to close removal |
| `village-anvil` | Tap to open the Anvil (the hub's BLACKSMITH button) |
| `village-leave` | TAKE THE ROAD |
| `cutscene-inactive` | `/cutscene` with no event |
| `cutscene-plate` | The fading plate |
| `cutscene-line-<index>` | The current line |
| `cutscene-advance` | Tap anywhere to advance (last line dismisses) |
| `cutscene-skip` | SKIP |

## 4. A correct play, step by step

- Dialogue: read `dialogue-speech`; tap `dialogue-choice-<id>` twice (arm, confirm) until a reply ends the talk. Map returns.
- Village: tap `village-open-rest`, then `village-rest` (purse drops, VITAE rises), then `village-rest-screen-back`; tap `village-open-shop`, then `village-shop-peek-next` to step through the cards, a `village-card-<cardId>-buy` (it reads SOLD), `village-shop-toggle` for the gear, then `village-remove` and a `village-remove-card-<cardId>`, then `village-shop-back`; `village-leave`.
- Cutscene: tap `cutscene-advance` once per line (or `cutscene-skip`). Map returns.

## 5. Looks stuck but isn't

- A dialogue choice tapped once only highlights (`*-confirmed`): it needs a second tap within the confirm window (`confirmTimerRef` in `app/dialogue/index.tsx`).
- Cutscene lines fade (`Animated.timing`); tapping during the fade is accepted but the next line still fades in. Reduced-motion collapses it to 0.
- A village counter not responding: it is `disabled` with its reason under it (`village-rest-refusal`, `village-card-<cardId>-refusal`, `village-remove-refusal`): a short purse, rested this visit, or sold this visit.
- `*-inactive` flashes while the screen pops back after LEAVE/last line.
- An omen stacking twice on a deep link was fixed (EventGate latch); a single push is expected.
- Start-node omen on `fresh-start` fires on landing — not a stray event.

## 6. Actually stuck

- `/dialogue` with `dialogue-speech` and no `dialogue-choice-*` reachable.
- `village-leave` / last `cutscene-advance` pressed, `action/dismissEvent` logged, and the route stays.
- `*-inactive` persisting with no map behind it.
- A choice confirmed and `game/dialogue:applied` never logged.
Record: route, fixture/trigger, nameplate/village name, the choice ids shown, last 20 `action`+`game` lines, screenshot. `globalThis.__AXM_SKIP_EVENT__()` only after that, and file it.

## 7. Read the log

`__AXM_LOG__.tail(40, { domains: ['action', 'game', 'nav'] })`:
- `action/resolveCurrentMapEvent`, `action/pickEventChoice`, `action/dismissEvent`, `action/restAtVillage`, `action/buyVillageCard`, `action/removeVillageCard` (debug level).
- `game/dialogue:applied` after a confirmed choice;  `game/world:processed` when the node is consumed.
- `nav/route-changed` `/dialogue` `/village` `/cutscene` `/event` and back to `/exploration`.
