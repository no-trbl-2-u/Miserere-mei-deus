# Minigames — `rest`, `gathering`, `loot-cache`, `blacksmith`

## 1. What these screens are for

Each kind starts its own session slice in `state/actions.ts` (`resolveCurrentMapEventAction`) and a gate pushes the route: `rest` → `beginRestAction` → `<RestGate>` → `/rest` (night-watch choice, `app/rest/index.tsx`); `loot-cache` → `beginLootCacheChoiceAction` (tier `rich` on northern-forest, else `modest`) → `<CacheGate>` → `/cache`; `blacksmith` → `beginBlacksmithAction` → `<BlacksmithGate>` → `/blacksmith` (hone/temper/swap dice faces, upgrade one card, trade for the smith's iron; all of it waits on one bill until you pay). `gathering` is not a minigame any more (Phase 76): it is a paced event whose acknowledgement card is the generic `/event` shell (`state/presenters/event.engine.ts` `composeGathering`, 2026-09-21) and it saves on resolve.

## 2. Enter it directly

- `/dev` sections start closed; `dev-section-<key>-toggle` opens one (the launchers below sit under MINIGAMES & REWARDS, `dev-section-rewards-toggle`, and the quick triggers under ENCOUNTERS, `dev-section-encounters-toggle`).
- Rest: `/exploration?fixture=apprentice-bw-rest` (`arrive` → `/rest`); `broke-l1-bw-rest` (0 shillings, 1 vitae, on the bw-w4 camp, no `arrive` — the empty-wallet case). `/dev`: `debug-rest-button` (camp), `debug-rest-inn-button`, `debug-trigger-encounter-rest`. Seed: `__AXM_MINIGAME_SEEDS__.rest.seed` / `__AXM_REST_SEED__` (default 515151).
- Loot cache: `/exploration?fixture=apprentice-bw-cache` (`arrive` → `/cache`). `/dev`: `debug-cache-button` (modest), `debug-cache-rich-button`, `debug-trigger-encounter-treasure`. Seed: `__AXM_MINIGAME_SEEDS__.cache.seed` / `__AXM_CACHE_SEED__` (default 626262).
- Blacksmith: `/exploration?fixture=wanderer-bw-blacksmith` (`arrive` → `/blacksmith`, 180 shillings — the real-wallet case). `/dev`: `debug-anvil-budget-button` (the same witness variant on a fixed ×500 budget; `debug-blacksmith-button` was cut on 2026-10-16 as its strict subset). Seed: `__AXM_MINIGAME_SEEDS__.blacksmith.seed` / `__AXM_BLACKSMITH_SEED__`.
- Gathering: `/dev` → `debug-trigger-encounter-gather` (lands on `/event`). No registry fixture stands on a gather node.

## 3. Test IDs

| testID | what it is |
|---|---|
| `rest-inactive` | `/rest` with no session (pops back) |
| `rest-purse` | Shillings |
| `rest-choice-offers` / `rest-choice-intro` | Offer list and the node's own line |
| `rest-campfire` / `rest-campfire-frame-<n>` | The looping fire between the header and the offers (frame 0 held under reduced motion) |
| `rest-choice-offer-<id>` / `rest-choice-offer-<id>-reason` | One offer (REST or UPGRADE A CARD); disabled ones state why (e.g. no card can take an upgrade) |
| `card-upgrade-sheet` / `card-upgrade-wheel` / `card-upgrade-centre` / `card-upgrade-bead-<cardId>` / `card-upgrade-preview` / `card-upgrade-change` / `card-upgrade-same` / `card-upgrade-hold` / `card-upgrade-hold-ring` | The upgrade screen, the string of beads (`components/upgrade/CardUpgradePicker.tsx`; the rest site, the blacksmith and the elite reward open it): only the card on the centre bead is offered, its pair and change line shown above the wheel, at the numbers the next fight will print (`card-upgrade-same` stands in for the change line when the player's stats round the upgrade away); drag the wheel's rim or tap a side bead to turn it (a tap never upgrades); press and hold HOLD for one second to upgrade, the ring filling round the centre bead |
| `rest-outcome` / `rest-claim` | Outcome card; CLAIM returns to the map |
| `cache-inactive` | `/cache` with no session |
| `cache-choice-offers` / `cache-choice-intro` | Offer list |
| `cache-choice-offer-<id>` / `cache-choice-action-<id>` | One offer, and its action line |
| `cache-outcome` / `cache-claim` | Outcome; CLAIM |
| `blacksmith-inactive` | `/blacksmith` with no session |
| `blacksmith-scroll` | The scroll view |
| `blacksmith-room` | Everything above the bill's row; it measures the space the bench has, and any touch in it puts away the words over the picture |
| `blacksmith-forging` / `blacksmith-budget` | Forging phase, and the purse less what stands on the bill |
| `blacksmith-tab-dice` / `blacksmith-tab-card` / `blacksmith-tab-iron` | The three tabs; the iron one only where the smith sells some |
| `blacksmith-picture` / `blacksmith-smith` | His picture's window, and him in it; it shortens on a short screen |
| `blacksmith-smith-line` (in `blacksmith-greeting`) | His own line over the picture, gone at the first touch |
| `blacksmith-face-note` | What the held face does, in the same place, gone at the next touch |
| `blacksmith-strip` / `blacksmith-trade-<verb>` / `blacksmith-trade-<verb>-price` | The two trades (`hone`, `temper`) and their prices; a price is red when the purse is short of it |
| `blacksmith-bench` / `blacksmith-die-<color>` | The bench and a die's row on it; all four are open at once |
| `blacksmith-die-<color>-face-<n>` | One face, `<n>` 0 to 5: a tap on a dark one hones it, on a bright one tempers it; hold it (or its `explain` action) for what it does. 5 is the nailed one, which stays |
| `blacksmith-die-<color>-face-<n>-stands` | The lit edge under a face that can be worked; a face without it lies flat, and its label says why |
| `blacksmith-die-<color>-holes` / `blacksmith-die-<color>-hole-<n>` | The BOON faces the die takes, filled as they are made |
| `blacksmith-card-upgrade` / `blacksmith-offer-upgrade` | The CARD tab's block and its offer |
| `blacksmith-iron` / `blacksmith-iron-offer` / `blacksmith-iron-reason` | The IRON tab's block, its offer, and why it is refused |
| `blacksmith-offer-<id>-price` / `blacksmith-offer-<id>-effect` / `blacksmith-offer-<id>-reason` | The price, the effect and the refusal of an offer (`upgrade`, or a swap's id) |
| `blacksmith-swap-<id>` | Swap offer block, under the bench; no smith offers one today |
| `blacksmith-foot` | The bill's row and the button, below the scroll view; only in the forging phase |
| `blacksmith-bill-row` / `blacksmith-bill-count-<id>` / `blacksmith-bill-total` | The bill folded to one row: a mark for each line with its cross, how many works stand on a die's, and the sum |
| `blacksmith-bill-toggle` | The sum; a tap opens the bill over the bench, or folds it |
| `blacksmith-bill` / `blacksmith-bill-line-<id>` / `blacksmith-bill-cost-<id>` | The bill opened, one line per `<id>` (`heart`, `body`, `mind`, `wild`, `card`, `iron`) and its price; no `blacksmith-bill` while it is folded or empty |
| `blacksmith-undo-<id>` | The cross, on the folded row or on the open line: takes back the last work on that die, or the whole card or iron line; the shillings come back at once |
| `blacksmith-settle` | The one way out: `LEAVE` with nothing bought, `PAY <n> AND GO` with a bill; one tap pays and closes the visit |
| `blacksmith-card` / `blacksmith-continue` | A refusal, in the smith's words; HEAR HIM OUT returns to the bench |

## 4. A correct play, step by step

- Rest: on `rest-choice-offers` tap an enabled `rest-choice-offer-<id>` (card removal is the village's now; if you chose the upgrade, tap the card's `card-upgrade-bead-<cardId>` to bring it to `card-upgrade-centre`, then hold `card-upgrade-hold` for one second); `rest-outcome` → `rest-claim`. A new game hands over no relic, so no `/item-reward` stacks on the start rest; a relic reward elsewhere still opens `/item-reward` over the map — `item-reward-equip` or `item-reward-confirm` to reach it.
- Cache: tap a `cache-choice-offer-<id>`; `cache-outcome` → `cache-claim`.
- Blacksmith: tap a standing `blacksmith-die-<color>-face-<n>` (watch it turn over and `blacksmith-budget` drop); its mark appears on `blacksmith-bill-row`; `blacksmith-bill-toggle` opens the bill to its lines; `blacksmith-undo-<id>` takes the last work back if you want; the card upgrade and the smith's iron are on `blacksmith-tab-card` and `blacksmith-tab-iron`; `blacksmith-settle` pays and leaves in one tap. If `blacksmith-card` appears, `blacksmith-continue`.

## 5. Looks stuck but isn't

- A greyed offer is `disabled` + `aria-disabled` with its reason in `*-reason` (rest's upgrade with no upgradable card; the blacksmith's card and iron over budget). Pick another.
- A face that does nothing when tapped lies flat on purpose: it is a BOON, the nailed one, on a die that is full, or over budget. Its label says which. A face just honed also ignores a touch for half a second, so a double tap never tempers it.
- `*-inactive` for a frame after CLAIM or `blacksmith-settle` while the gate pops the route is normal.
- HOLD pressed and nothing upgraded: a release before one second empties `card-upgrade-hold-ring` and commits nothing, by design; hold it down (mouse down, wait, mouse up) until the ring closes.
- One-way note (`*-intro-one-way`): there is no back button by design; the only exits are an offer or (blacksmith) `blacksmith-settle`.
- A Blacksmith work with no notice after it: the new mark on `blacksmith-bill-row` and the lower `blacksmith-budget` are the receipt. Nothing is paid until `blacksmith-settle`.
- No `blacksmith-foot` while a card or a weapon is being picked, or a refusal is open: `blacksmith-upgrade-back`, `blacksmith-iron-back` or `blacksmith-continue` brings it back with the bill whole.

## 6. Actually stuck

- Offers list empty (`*-choice-offers` with zero `*-choice-offer-*`) or, at the blacksmith, `blacksmith-forging` with no `blacksmith-settle`.
- CLAIM pressed, `action/claim*` logged, and the route does not return to `/exploration`; or `blacksmith-settle` pressed, `action/settleBlacksmith` logged, and the route does not return to where the visit opened (a village's `/village`).
- `*-inactive` persisting with no map behind it.
Record: kind, fixture/trigger, offer ids visible, purse, last 20 `action` lines, screenshot. Then `globalThis.__AXM_SKIP_EVENT__()` if you must — filed as a finding.

## 7. Read the log

`__AXM_LOG__.tail(40, { domains: ['action', 'game', 'nav'] })` (debug for `action`):
- rest: `action/beginRest`, `action/chooseRestChoiceOffer`, `action/pickRestChoiceUpgrade`, `action/claimRestOutcome`.
- cache: `action/beginLootCacheChoice`, `action/chooseLootCacheChoiceOffer`, `action/claimLootCacheChoiceOutcome`.
- blacksmith: `action/beginBlacksmith`, `action/startBlacksmithForging`, `action/honeBlacksmith`, `action/temperBlacksmith`, `action/swapBlacksmith`, `action/continueBlacksmithCard`, `action/chooseBlacksmithCardUpgrade`, `action/pickBlacksmithCardUpgrade`, `action/chooseBlacksmithIron`, `action/pickBlacksmithIronWeapon`, `action/confirmBlacksmithIron`, `action/undoBlacksmith`, `action/settleBlacksmith`.
- gathering: `action/resolveCurrentMapEvent`, `action/pickEventChoice`, `action/dismissEvent`, `game/inventory:changed`, `game/game:saved`.
- `nav/route-changed` to `/rest` `/cache` `/blacksmith` `/event` and back.
