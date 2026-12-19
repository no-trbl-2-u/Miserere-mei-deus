# Chapter 1 (the Breakwater): missing content index

Commit 60ccc07f7, 2026-12-19.

| category | count |
|---|---|
| TEXT (strings holding `[content]` or placeholder words) | 71 |
| ART (TEMP, stand-in, temp-art-pass or no traced source, by asset group) | 15 |
| ITEMS and DESIGN PICKS | 5 |
| RELEASE IDENTITY | 1 |
| **Total** | **92** |

Spec 177 (`plan/177-nv1-narrator-voice.md`, chunks 177.3 to 177.7) plans the text side; this index covers T-owned content only, so it excludes the Charcoal Wood onward except the River Bridge scene that closes Chapter 1.

Scope notes: the 43 map-node blurbs in `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (M-01 to M-33 and the rest) hold no placeholder, but the file header (lines 101-104) says they are one random candidate per slot, put in on T's word while the ballot stays open, so T's verdicts will replace them. The 22 scenes in `BW_NODE_SCENES` are approved text and are not listed. `[NPC Content Needed]` does not occur anywhere outside a test assertion.

## 1. TEXT

The text count is 71: 1 map description, 18 arrival lines, 6 quest, 6 rest, 11 hazard, 4 village, 12 loot cache, 2 travel, 3 cutscene, 5 death, 3 other.

### 1.1 Map blurbs

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Map description (Breakwater) | `breakwater` | `[content] The Breakwater.` | axiomancer-mechanics/src/World/Continents/Coastal-Village/breakwater-chapter.ts:114 |

### 1.2 Arrival lines (generated placeholder)

Every Chapter 1 encounter node gets `[content] <place>.` from one generator at `axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31`. `arrivalCardPanel` (axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:76-82) drops a placeholder line, so these 18 nodes show no narrator arrival card at all. The header comment at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:19 says 19 nodes and 15 fights; the table holds 14 fights, 3 elites and 1 boss, which is 18. Rows marked (scene) also have an approved before-scene; the arrival line would be that scene's last panel.

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Arrival card (fight) | `bw-w2` (scene) | `[content] Gallows crossroads.` | axiomancer-mechanics/src/World/MapEvents/content.ts:217 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-w3` | `[content] Field road.` | axiomancer-mechanics/src/World/MapEvents/content.ts:218 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (elite) | `bw-w5` (scene) | `[content] Keep causeway.` | axiomancer-mechanics/src/World/MapEvents/content.ts:220 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (boss) | `bw-k2` (scene) | `[content] Sea keep.` | axiomancer-mechanics/src/World/MapEvents/content.ts:222 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-h1` (scene) | `[content] Quay end.` | axiomancer-mechanics/src/World/MapEvents/content.ts:223 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-h2` | `[content] Crane quay.` | axiomancer-mechanics/src/World/MapEvents/content.ts:224 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-h3` (scene) | `[content] Harbour light pier.` | axiomancer-mechanics/src/World/MapEvents/content.ts:225 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-h7` | `[content] Long pier.` | axiomancer-mechanics/src/World/MapEvents/content.ts:229 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (elite) | `bw-c1` | `[content] Sea cave.` | axiomancer-mechanics/src/World/MapEvents/content.ts:232 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-t1` | `[content] Harbour steps.` | axiomancer-mechanics/src/World/MapEvents/content.ts:234 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-t2` (scene) | `[content] Bridge approach.` | axiomancer-mechanics/src/World/MapEvents/content.ts:235 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-t3` | `[content] Town gate.` | axiomancer-mechanics/src/World/MapEvents/content.ts:236 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-t6` (scene) | `[content] Upper town.` | axiomancer-mechanics/src/World/MapEvents/content.ts:239 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-l1` | `[content] Cliff crossroads.` | axiomancer-mechanics/src/World/MapEvents/content.ts:242 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (elite) | `bw-l4` | `[content] Lighthouse path.` | axiomancer-mechanics/src/World/MapEvents/content.ts:245 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-d1` | `[content] Fishing hamlet.` | axiomancer-mechanics/src/World/MapEvents/content.ts:247 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-d3` | `[content] Hamlet rise.` | axiomancer-mechanics/src/World/MapEvents/content.ts:249 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |
| Arrival card (fight) | `bw-m1` | `[content] South fork.` | axiomancer-mechanics/src/World/MapEvents/content.ts:252 (place row; line generated at axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:31) |

### 1.3 Quest tracker / objectives

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Quest objective, step 1 "The Boat on the Rocks" | objective `camp` | `[content] Find the fishermen.` | axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:116 |
| Quest objective, step 2 "The Light He Saw" | objective `lighthouse` | `[content] Reach the lighthouse.` | axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:125 |
| Quest objective, step 3 "The Paid Key" | objective `key` | `[content] Bring the keep key.` | axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:134 |
| Quest objective, step 4 "The Saint Beneath" | objective `boss` | `[content] Beat the sea keep's master.` | axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:144 |
| Quest node card (Keep gate) | `bw-k1` description | `[content] The keep gate, barred from the inside.` | axiomancer-mechanics/src/World/MapEvents/content.ts:279 |
| Quest node card (River bridge) | `bw-b1` description | `[content] The River Bridge.` | axiomancer-mechanics/src/World/MapEvents/content.ts:286 |

### 1.4 Rest (camp description and dream)

The description is generated at axiomancer-mechanics/src/World/MapEvents/content.ts:408, the dream table is at axiomancer-mechanics/src/World/MapEvents/content.ts:427-431.

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Rest description | `bw-w4` | `[content] West cliff road.` | axiomancer-mechanics/src/World/MapEvents/content.ts:408 (place row :219) |
| Rest dream | `bw-w4` | `[content] A dream of the West cliff road.` | axiomancer-mechanics/src/World/MapEvents/content.ts:428 |
| Rest description | `bw-h5` | `[content] Moored ship.` | axiomancer-mechanics/src/World/MapEvents/content.ts:408 (place row :227) |
| Rest dream | `bw-h5` | `[content] A dream of the Moored ship.` | axiomancer-mechanics/src/World/MapEvents/content.ts:429 |
| Rest description | `bw-l3` | `[content] Cliff road.` | axiomancer-mechanics/src/World/MapEvents/content.ts:408 (place row :244) |
| Rest dream | `bw-l3` | `[content] A dream of the Cliff road.` | axiomancer-mechanics/src/World/MapEvents/content.ts:430 |

### 1.5 Hazard (node description and puzzle rules)

Descriptions are generated at axiomancer-mechanics/src/World/MapEvents/content.ts:407. The four rules lines are the only slots on the deliberate-placeholder list (`axiomancer-mobile/state/presenters/content-placeholders.ts:16-21`) and show on every hazard puzzle.

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Hazard description | `bw-h4` | `[content] The wreck.` | axiomancer-mechanics/src/World/MapEvents/content.ts:407 (place row :226) |
| Hazard description | `bw-m2` | `[content] River meadow.` | axiomancer-mechanics/src/World/MapEvents/content.ts:407 (place row :253) |
| Hazard description | `bw-p1` | `[content] Foothills.` | axiomancer-mechanics/src/World/MapEvents/content.ts:407 (place row :257) |
| Hazard description | `bw-m4` | `[content] Manor road.` | axiomancer-mechanics/src/World/MapEvents/content.ts:407 (place row :255) |
| Hazard description | `bw-t5` | `[content] Back lanes.` | axiomancer-mechanics/src/World/MapEvents/content.ts:407 (place row :238) |
| Hazard description | `bw-l2` | `[content] Clifftop chapel.` | axiomancer-mechanics/src/World/MapEvents/content.ts:407 (place row :243) |
| Hazard description | `bw-d4` | `[content] Tower switchbacks.` | axiomancer-mechanics/src/World/MapEvents/content.ts:407 (place row :250) |
| Hazard puzzle rules (stakes card) | `RULES_CARD_1` | `[content] How it plays, line 1.` | axiomancer-mobile/state/presenters/hazard-rules.copy.ts:12 |
| Hazard puzzle rules (stakes card) | `RULES_CARD_2` | `[content] How it plays, line 2.` | axiomancer-mobile/state/presenters/hazard-rules.copy.ts:13 |
| Hazard puzzle rules (stakes card) | `RULES_CARD_3` | `[content] How it plays, line 3.` | axiomancer-mobile/state/presenters/hazard-rules.copy.ts:14 |
| Hazard puzzle rules (board foot) | `RULES_BOARD_1` | `[content] The board rule.` | axiomancer-mobile/state/presenters/hazard-rules.copy.ts:19 |

### 1.6 Village / shop / anvil

Shared by both Chapter 1 villages (`bw-t4` Harbour town, `bw-m5` Walled manor). Their smith lines (content.ts:149-152) and village names are authored.

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Village hub, paid rest counter | `VILLAGE_REST_LINE` | `[content] A room above the tavern, and the noise of it.` | axiomancer-mobile/state/presenters/village.copy.ts:24 |
| Innkeeper (rest screen) | `VILLAGE_INNKEEPER_LINE` | `[content] A bed, a bowl, and a door that bolts. Pay up front.` | axiomancer-mobile/state/presenters/village.copy.ts:27 |
| Shopkeeper (shop screen) | `VILLAGE_SHOPKEEPER_LINE` | `[content] Look all you like. Touching is extra.` | axiomancer-mobile/state/presenters/village.copy.ts:33 |
| Blacksmith (anvil screen) | `BLACKSMITH_SMITH_LINE` | `[content] Set them on the anvil.` | axiomancer-mobile/state/presenters/blacksmith.copy.ts:27 |

### 1.7 Loot cache

Five Chapter 1 caches (`LOOT_NODES`, axiomancer-mechanics/src/World/MapEvents/content.ts:294). All ten action lines (the two choices, card and goods, per cache) are the bare `[content]` stand-in (`PLACEHOLDER_CACHE_ACTIONS`, axiomancer-mechanics/src/World/MapEvents/types.ts:170-174); the mobile cache screen shows that stand-in verbatim (axiomancer-mobile/state/presenters/cache.engine.ts:95).

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Loot cache actions (Pier end) | `bw-h8` card + goods | `[content]` and `[content]` | axiomancer-mechanics/src/World/MapEvents/content.ts:64 |
| Loot cache actions (Boat sheds) | `bw-d2` card + goods | `[content]` and `[content]` | axiomancer-mechanics/src/World/MapEvents/content.ts:65 |
| Loot cache actions (Riverbank) | `bw-m3` card + goods | `[content]` and `[content]` | axiomancer-mechanics/src/World/MapEvents/content.ts:66 |
| Loot cache actions (Old watchtower) | `bw-d5` card + goods | `[content]` and `[content]` | axiomancer-mechanics/src/World/MapEvents/content.ts:69 |
| Loot cache actions (High pass) | `bw-p3` card + goods | `[content]` and `[content]` | axiomancer-mechanics/src/World/MapEvents/content.ts:70 |
| Loot cache description | `bw-d5` | `[content] A coin box behind the watchtower's fallen stair.` | axiomancer-mechanics/src/World/MapEvents/content.ts:69 |
| Loot cache description | `bw-p3` | `[content] A traveller's purse caught in the rocks of the high pass.` | axiomancer-mechanics/src/World/MapEvents/content.ts:70 |

(The five action-line rows are two strings each, so they count as ten.)

### 1.8 Travel

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Travel prompt (Sea cave mouth) | `bw-h6` | `[content] The sea cave runs under the cliff, down to a cove.` | axiomancer-mechanics/src/World/MapEvents/content.ts:300 |
| Travel prompt (Cave face) | `bw-c0` | `[content] The cave runs back up toward the harbour.` | axiomancer-mechanics/src/World/MapEvents/content.ts:304 |

### 1.9 Cutscenes / scenes

The Charcoal Wood opening plays on crossing the far bank (`bw-b2`), so it is the last thing a Chapter 1 player sees.

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Cutscene panel (Charcoal Wood opening, `charcoal-wood-arrival`) | `cw-1` lines[0] | `[content] The River Bridge.` | axiomancer-mechanics/src/World/MapEvents/content.ts:781 |
| Cutscene description (same scene) | `cw-1` description | `[content] The River Bridge.` | axiomancer-mechanics/src/World/MapEvents/content.ts:782 |
| Map node blurb on arrival | `cw-1` | `[content] The River Bridge.` | axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:70 |

### 1.10 Death / game over

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Death return screen, body | `DEATH_RETURN_BODY` | `[content] You come back to the road with a thread of breath. The way you came is still open.` | axiomancer-mobile/state/presenters/death-return.copy.ts:10 |
| Death return screen, kept line | `DEATH_RETURN_KEPT` | `[content] What you carried is still yours. Only the breath is spent.` | axiomancer-mobile/state/presenters/death-return.copy.ts:13 |
| Game over screen, body | `GAME_OVER_BODY` | `[content] The run is over. What you learned stays with you; the road begins again with someone new.` | axiomancer-mobile/state/presenters/game-over.copy.ts:9 |
| Combat defeat panel, cause (VITAE) | `DEFEAT_CAUSE_LINES.vitae` | `[content] VITAE reached 0.` | axiomancer-mobile/components/combat/encounter/combat-summary.copy.ts:16 |
| Combat defeat panel, cause (turn limit) | `DEFEAT_CAUSE_LINES.turn-limit` | `[content] The turn limit ran out.` | axiomancer-mobile/components/combat/encounter/combat-summary.copy.ts:17 |

### 1.11 Other screen copy

These three eyebrows carry no `[content]` marker on the string, but the file header (line 3) declares them plain placeholder words for T to rewrite.

| surface/screen | node or key | current placeholder text | file:line |
|---|---|---|---|
| Item reward eyebrow (quest pays) | `questRewardSource` | `QUEST REWARD: <QUEST NAME>` | axiomancer-mobile/state/presenters/relic-source.copy.ts:8 |
| Item reward eyebrow (spared foe) | `spareGearSource` | `SPARED: <FOE NAME>` | axiomancer-mobile/state/presenters/relic-source.copy.ts:13 |
| Item reward eyebrow (elite drop) | `eliteDropSource` | `DROPPED BY <ELITE NAME>` | axiomancer-mobile/state/presenters/relic-source.copy.ts:18 |

## 2. ART

Every row is a provenance record marking the asset TEMP, a stand-in, from the `temp-art-pass`, or with no traced source. Paths are under `axiomancer-mobile/assets/images/`; the record is that directory's `provenance.json`. Each row is one asset group (15 rows); file totals are in the second column.

| item | what is needed | file:line or path |
|---|---|---|
| Narrator figure (every cutscene) | T makes the narrator figure; today the TOR Friar, marked "TEMP stand-in, T will replace it" | cutscenes/narrator.webp |
| Scene picture: windmill headland | T replaces a public-domain painting (Ruisdael); serves 15 of the 22 Chapter 1 scenes (`bw-w1, w2, w5, h1, h3, h4, h5, c0, c2, t2, k1, k2, b1, m5, b2`) | cutscenes/scene-windmill-headland.webp |
| Scene picture: clifftop chapel | T replaces a public-domain painting (Friedrich); serves `bw-l2, l3, l5, t4, t6` | cutscenes/scene-clifftop-chapel.webp |
| Scene picture: old watchtower | T replaces a public-domain painting (Constable); serves `bw-d5` | cutscenes/scene-old-watchtower.webp |
| Scene picture: high pass | T replaces a public-domain painting (Friedrich); serves `bw-p3` | cutscenes/scene-high-pass.webp |
| Scene picture: Charcoal Wood arrival (river bridge) | T replaces a public-domain painting; plays at the end of Chapter 1 | cutscenes/scene-charcoal-wood-arrival.webp |
| Travel picture: far bank bridge (`bw-b2`) | T's own bridge travel image; today Rousseau's Pont de Batignies, marked TEMP stand-in | travel/bridge.webp (code: travel/index.ts:41-45) |
| Loot cache card picture (all Chapter 1 caches) | T's row-14 art (runes cut into a cave wall, one lantern); today a public-domain cavern, TEMP stand-in. Also 4 temp-art-pass files with no source traced: `treasure-box-a`, `treasure-box-re-b`, `treasure2`, `creeping-coin-small-a` | treasure/cache-card-cavern.webp (code: treasure/cache-pictures.ts:7,29-31); treasure/*.webp |
| Quest giver figures (4 Chapter 1 givers) | T swaps each stand-in: Hermit for the lighthouse keeper (Enoch Marrable), Prophet for the fishermen elder (Abel Corse), Guard A for the gate warden (Serjeant Dunmore), Sword Master A for the bridge keeper (Tolliver Pease) | givers/lighthouse-keeper.webp, givers/fishermen-elder.webp, givers/gate-warden.webp, givers/bridge-keeper.webp |
| Village keeper portraits (both villages) | T swaps stand-ins: Hermit (host), Harbalist (innkeeper), Evil Merchant (shopkeeper), Stonehead (smith). Also the card upgrade figure (Ahimsa), a stand-in | keepers/host.webp, innkeeper.webp, shopkeeper.webp, smith.webp, upgrade-figure.webp |
| Enemy portraits, stand-in (7 Chapter 1 foes) | T's portrait swap for Brine-Widow, Net-Mender, Cave Choir, Tithe-Collector, Lamplighter, Wrecker, Tide-Gate; temp-art-pass, no source traced | enemies/{brine-widow,net-mender,cave-choir,tithe-collector,lamplighter,wrecker,tide-gate}.webp |
| Enemy animation frames and backings for the same 7 foes | Each set (24 cells + 24 backings per foe, 336 files) is drawn from the stand-in portrait, so they are redone when the portrait is | enemies/anim/<slug>/, enemies/backing/<slug>/ for the 7 slugs above |
| Card art (all cards; 137 files) | T's card art; the whole directory is the temp-art-pass drop with no source traced | cards/*.webp |
| Player portraits (15 files) | T's portrait art; the whole directory is the temp-art-pass drop with no source traced | portraits/*.webp |
| Map edge fog (every Chapter 1 map view) | T supplies the real fog image; both files are a procedural placeholder (record: "Placeholder: T supplies the real fog image") | map-fog/fog-still.webp, map-fog/fog-drift.webp |

Outside Chapter 1 and left out: the 8 cut foes in `enemies/` (Float-Eye, Gallows Crow, Crane-Hook, Curfew-Ringer, Lamprey-Knot, Wreck-Picker, Smokehouse-Gutter, Toll-Keeper, none placed in the chapter), `labyrinth/doors` and `labyrinth/walls` (no source traced).

## 3. ITEMS and DESIGN PICKS

| item | what is needed | file:line or path |
|---|---|---|
| Relic paid by step 1 (`relic-ruby-signet`, Ruby Signet, Blood Price) | T names the relic (BW1d); also drives the step 2 weapon, picked as the lane piece of this relic | axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:17,52-55 (pieces derived at :62-67); icon axiomancer-mobile/assets/images/items/relic-ruby-signet.png |
| Relic paid by step 3 (`relic-mirror-brooch`, Mirror Brooch, Defender) | T names the relic (BW1d); also drives the step 4 armor | axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:17,52-55 (pieces derived at :62-67); icon axiomancer-mobile/assets/images/items/relic-mirror-brooch.png |
| Icon for `relic-brimming-locket` (Merciful lane quest relic) | T picks an icon; it draws the Suppliant's Ring (`relic-disarming-plea.png`). Not paid by the Chapter 1 chain | axiomancer-mobile/assets/images/items/index.ts:30-31; axiomancer-mobile/components/icons/item-sprites.ts:49 |
| Icon for `relic-penitents-brooch` (Merciful lane quest relic) | T picks an icon; same stand-in. Not paid by the Chapter 1 chain | axiomancer-mobile/assets/images/items/index.ts:30,32; axiomancer-mobile/components/icons/item-sprites.ts:50 |
| Hazard puzzle for the Clifftop chapel (`bw-l2`) | T chooses its puzzle; today pinned to rank 19 as `cand-cost-hard-06`, "a placeholder pick until T chooses the chapel's puzzle" | axiomancer-mechanics/src/World/Continents/Coastal-Village/breakwater-puzzles.ts:28-33,46 |

## 4. RELEASE IDENTITY

| item | what is needed | file:line or path |
|---|---|---|
| iOS App Store Connect app id (`submit.beta.ios.ascAppId`) | T supplies the real id; today `IO1B_FILLS_THE_APP_STORE_CONNECT_APP_ID` | axiomancer-mobile/eas.json:40 |
