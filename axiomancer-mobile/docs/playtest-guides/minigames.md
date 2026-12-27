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
| `blacksmith-smith-line` / `blacksmith-tab-<color>` | The smith's line; the die tabs (no intro step since 168.5) |
| `blacksmith-forging` / `blacksmith-budget` / `blacksmith-face-key` | Forging phase, the purse less what stands on the bill, face legend |
| `blacksmith-die-<color>` / `blacksmith-die-<color>-faces` | One die and its faces |
| `blacksmith-offer-<id>` / `blacksmith-offer-<id>-effect` / `blacksmith-offer-<id>-reason` | Hone/temper/swap offers (disabled ones carry a reason) |
| `blacksmith-swap-<id>` | Swap offer block |
| `blacksmith-foot` | The bill and its button, below the scroll view; only in the forging phase |
| `blacksmith-bill` / `blacksmith-bill-line-<id>` / `blacksmith-bill-cost-<id>` | The unpaid bill, one line per `<id>` (`heart`, `body`, `mind`, `wild`, `card`, `iron`) and its price; no `blacksmith-bill` when nothing is bought |
| `blacksmith-undo-<id>` | The line's cross: takes back the last work on that die, or the whole card or iron line; the shillings come back at once |
| `blacksmith-settle` | The one way out: `LEAVE` with nothing bought, `PAY <n> AND GO` with a bill; one tap pays and closes the visit |
| `blacksmith-card` / `blacksmith-continue` | A refusal, in the smith's words; HEAR HIM OUT returns to the bench |

## 4. A correct play, step by step

- Rest: on `rest-choice-offers` tap an enabled `rest-choice-offer-<id>` (card removal is the village's now; if you chose the upgrade, tap the card's `card-upgrade-bead-<cardId>` to bring it to `card-upgrade-centre`, then hold `card-upgrade-hold` for one second); `rest-outcome` → `rest-claim`. A new game hands over no relic, so no `/item-reward` stacks on the start rest; a relic reward elsewhere still opens `/item-reward` over the map — `item-reward-equip` or `item-reward-confirm` to reach it.
- Cache: tap a `cache-choice-offer-<id>`; `cache-outcome` → `cache-claim`.
- Blacksmith: tap one enabled `blacksmith-offer-<id>` (watch `blacksmith-budget`); its line appears on `blacksmith-bill` with its price; `blacksmith-undo-<id>` takes it back if you want; `blacksmith-settle` pays and leaves in one tap. If `blacksmith-card` appears, `blacksmith-continue`.

## 5. Looks stuck but isn't

- A greyed offer is `disabled` + `aria-disabled` with its reason in `*-reason` (rest's upgrade with no upgradable card; blacksmith offers over budget or with nothing to hone). Pick another.
- `*-inactive` for a frame after CLAIM or `blacksmith-settle` while the gate pops the route is normal.
- HOLD pressed and nothing upgraded: a release before one second empties `card-upgrade-hold-ring` and commits nothing, by design; hold it down (mouse down, wait, mouse up) until the ring closes.
- One-way note (`*-intro-one-way`): there is no back button by design; the only exits are an offer or (blacksmith) `blacksmith-settle`.
- A Blacksmith work with no notice after it: the new line on `blacksmith-bill` and the lower `blacksmith-budget` are the receipt. Nothing is paid until `blacksmith-settle`.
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
