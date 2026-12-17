

Defaults taken: migration 0008 was the next free number; the cron's clock is `controller.scheduledTime`; child deletes also filter on `source IN ('sim','harness')`, so a stray `human` row sharing a bot run id is kept rather than deleted with the run.

Live proof (first cron log line, `GET /v1/play-runs?source=sim` with no run older than 14 days) is a post-merge step after `backend-deploy` runs.

- Shipped as HP6a in #1280 (merge c3c717f68) before the nexus v2 cut-over (NX1d), which carried the v1 brief into spec 110 with this chunk still open. This file closes it after the fact; no code changes.

- `pickChapterHazardPuzzles` (hazard-puzzle.pick.ts) and `BREAKWATER_HAZARD_PUZZLES` (World/Continents/Coastal-Village/breakwater-puzzles.ts) shipped; the report ends with the six-node table, written by `npm run puzzle:sim`.
- Defaults: one node takes the middle of the window; a window too small for `n` throws; the pick re-sorts the rows with `compareHazardPuzzleCurveRows`, so a curve passed in any order gives the same picks.
- The table is node id to candidate id. After any HP4e cut or a change to the sim, re-run `npm run puzzle:sim` and copy the six-node table into `BREAKWATER_HAZARD_PUZZLES`; the pick test fails until it matches.
- 110.1 was treated as done (shipped in #1280); its close file rides in #1317.

- `state/hazard/puzzle-node-actions.ts` holds the puzzle on `hazard.puzzle` (never saved); `beginHazardAction` opens it when the node is in `BREAKWATER_HAZARD_PUZZLES` and no hazard id is pinned. `/hazard` renders `HazardPuzzleNodeBoard` (stakes card with the one goal, then the dev board with no route select); the run driver and the dev skip play it with `noisy-greedy`.
- Measure: the `bw-h4` walk passes (`state/e2e/hazard-puzzle-node.engine.test.ts`); `npm run sim:run -- --policy wanderer --runs 10 --seed 1` gave 10 chapter-clears, every run playing all six puzzles.
- Defaults: a pinned hazard id (option, `__AXM_HAZARD_ID__`, or the unified minigame config) keeps the three-round board, so dev entries and every Playwright harness that injects the default pin (smoke, critique, playtest) keep the old board at bw-m2; the smoke routes `hazard-puzzle-stakes` and `hazard-puzzle-node` drop the pin. The node is spent when its arrival resolves, as an old hazard's is (the held road opens on arrival, not on confirm); a reload mid-puzzle returns to the move's checkpoint, so the same puzzle opens again. New fixture `l30-cw-hazard-arrive` (cw-3) pins an old-board arrival.
- The new smoke routes have no committed baseline: CI's restamp writes them (Windows renders differ from the Linux baselines).

- Defaults taken under the loop: `RunRoadOption` also carries `distanceToStory` (the rusher needs "nearest the story's next step", which a one-road `story` flag cannot measure); `PLAYER_WITNESS` keeps greedy's `id` (`'greedy'`) because the `CombatSimPolicyId` union lives in `combat.sim-policies.ts`, left untouched; hazards are listed as the hazard library (any hazard node draws any hazard, by seed), hazard-crossing loot is not enumerated; `story` on a road is the current step's targets plus unspent held nodes plus an unbeaten boss.
- Retro: `src/CLI/e2e/cli.process-smoke.engine.test.ts` timed out (spawnSync ETIMEDOUT) inside a loaded full `verify` on this Windows box and passed alone; timing only, no code cause.

- The rows are counts for T to read; nothing grades the game from them (D57). `run-pacing` time is nodes resolved, since the sim has no clock.

- Defaults taken: `measuredTruthCells` takes `worn` (`'grey-pair'` by default, `'none'`) and `bareLanes`; every deck and
  family wears the grey pair through `wearGreyPair`, so the `grey even` column is the "grey even, grey pair worn" column;
  a control deck `grey+bare` (the grey deck with nothing worn, `MEASURED_BARE_LANES`) sits after the half-upgraded deck
  and each deck entry carries its `worn`; `renderLatest` names the column and marks each deck's loadout; the act-1 door
  fixtures wear the pair and `bw-k2` joins the excused-free set (it wins about 99% with the pair worn).
- Met here: the `stand-in-still-worn` footgun in 136.6's close and the `special-needs-a-weapon` one in 136.5's close;
  `Combat/combat.grey-sword.ts` and its `GREY_SWORD_STAND_IN` / `wearGreySword` exports are deleted.
- The run appended one `history.jsonl` line whose cells all moved (the pair is worn), so the next measured-truth run
  compares against it and files no drift for this change.

- Defaults taken: a wear from the ItemModal clears the picked row after it commits (so the next wear does not silently
  replace the same row); the 55% column rule applies below 900 pt (tablet included), the wide layout above is
  unchanged; the row glyph box shrank 40 to 34 pt, the gap and side padding 8 to 6 pt, so "Elementalist's Brooch" fits
  the narrower column unellipsed even when its row is picked (the picked border is 2 pt); the superseded
  `EquipmentDock.S3-sheet-C11.test.tsx` (slot column flexes) is deleted, its contract replaced by the rewritten
  portrait-box test.

- Defaults taken: a satchel tile on a touch device lifts after a 220 ms hold (on web, after 10 pt of movement), so the
  satchel list still scrolls under a swipe; a dock row lifts after 10 pt everywhere, so its tap and long press stay;
  the refusal line ("Only a relic fits RELIC I.") sits under the rows and clears after 2.4 s; a worn relic dragged from
  its satchel tile onto another relic row moves it (`moveRelic`) rather than wearing it twice; the satchel list is lit
  while a worn piece is dragged; built inline by the worker (no separate builder agent).

- Defaults taken: the library exports `weaponLibrary`, `armorLibrary` and `equipmentLibrary` (both) beside
  `EQUIPMENT_LANE` (the eight lane pieces only; the grey pair is absent), `greyPair()` and `wearGreyPair(character)`;
  the grey pair is worn and also carried in the inventory as copies (the satchel lists only inventory rows, so a worn
  piece missing from it could never be listed or kept on take-off); the pre-run shell (no character) wears nothing;
  `buildStagePlayer` wears the whole grey pair through `wearGreyPair`, and the mobile sim now fights the player as they
  stand (a new run wears the pair); the dice test players that kept a bare weapon wear the library blade alone; the dev
  item chips gained a weapons-and-armor row and the by-id lookup resolves them (carried while the grey pair holds the
  slots); `combat.grey-sword.ts` stays for the measured-truth cells and the act-1 door fixtures.

- Defaults taken: one presenter (`state/presenters/equipment-effect-line.ts`) words every piece (`equipmentEffectLine`,
  `equipmentEffectParts`, `specialFaceText`, `equipmentFiredText`); the satchel row and the dock row print the line
  (a signet relic keeps "grants ..."), the detail card gets an EFFECT block in place of the empty stat block; a fired
  piece is a player-side log line with no float, and a glyph chip beside the rune column (`CombatGear.tsx`) pulses and
  counts its firings in its label; the dice tray's BOON gloss and die a11y label read the worn weapon's payload
  (`vm.specialGloss`), the old Conviction figure from `dieGear` is no longer read by any surface.
- Not done, named: the SELF screen has no effect line (its worn rows carry no sub-label today); the blacksmith copy
  still says a BOON "pays its conviction payload".

- Defaults taken: `EQUIPMENT_DROP_TUNING` lives in `Items/equipment-drop.ts` with the pool and the roll (`equipmentDropPool`,
  `rollEquipmentDrop`, `carriedPieceIds`), and carries the shop fields (`shopCount` 2, `shopPrice` 40) for 136.9; the elite
  piece rolls on top of the relic roll and is not the whole reward (the XP, loot and card draft stand), queued on
  `/item-reward` under "DROPPED BY"; a befriended elite hands one at 100% under "GIVEN BY"; the cache roll is opt-in
  (`rollCacheReward` takes a `carrier`, the hazard puzzle passes none) on its own seed stream, so no seed's consumables move;
  `qualifiesForItemRewardScreen` now also says yes to a piece with an `effect` (a weapon or armor has no stat line or
  signature, so a quest-paid one would have been silently granted inline).

- Defaults taken: the stock is rolled when the village event resolves (`villageEquipmentShopFor`, seeded by the run and the node like the card shop, drawing `EQUIPMENT_DROP_TUNING.shopCount` ids from `equipmentDropPool`) and rides on the pending event as `equipmentShop`, only on a village that has a card shop; an empty pool omits the counter; `buyVillageEquipment` charges `shopPrice` and grants the piece unworn through `grantItem`; `VillageVisit.boughtEquipmentIds` is optional so older visit literals still type; the screen section sits under the card shop and above the Anvil, a row per piece (sprite, name, slot, price) in the counter's `wareRow` style; each row also shows the shared `equipmentEffectLine` (136.7 had merged); the game CLI's village menu does not list the counter yet.

- Defaults taken: `checkFaceGrammar(cards, keywords?)` takes an optional atlas word set (the fence passes every atlas row; without it the capitalised words the cards print stand in), so the one-argument contract still holds; it reads `faceLines(card)`: FREE and PAID from `cardLinesText` (the discard rider included), or a Global's `text` and `paidDelta`, never the trigger opener or the "In play 3 turns." stand-in; one violation per card, keyed by card id; the closed lists (entities, logic words, `spent`) and `RETIRED_FORMS` sit in `Cards/card-rules.ts`; `checkTextOrder` compares the first appearance of each step keyword (a keyword after `=`, `your`, `foe's`, `has` or `each` is a value, not a step) with `recordVerbs`'s call order under both probe queries, judging only keywords both sides have; plain cards have no program, so only the grammar reads them; base cards only, as the sibling rules. Today: 123 of 123 library cards pinned under `face-grammar`, 0 under `text-order`. The fixture's new rows carry the reason "pinned at CF1a: today's wording, rewritten to docs/card-voice.md by CF1b".

- Built inline by the pilot worker (no Workflow tool in a worker), gated by the lead's gate.
- A4: 0 `face-grammar` and 0 `text-order` rows in `card-rules.exemptions.json`; the reseed also dropped two rows the rewrite fixed (`complexity-budget bp-e-04c`, `global-template el-e-06a`). Every `run` body is byte-for-byte except Callus (DEAL X FREE or PAID) and the Global type change (`ProgramGlobal.free`/`paid`/`paidDelta` became one `run`). A pin test prints the voice's twelve worked examples exactly (`card-rules.engine.test.ts`).
- A5: `KEYWORD_GLOSS` gains `Discard` (always random, a cost); `Vulnerable` reads "VULNERABLE 25% means 25% more damage from every hit"; the systems glossary gains READING A LINE (left to right, debuffs land on the foe), HALF YOUR VITAE (half or less) and ELEMENTS, and GLOBAL says "3 turns played FREE, the whole combat played PAID".
- A10: `checkGlobalTemplate` lost its PAID-change clause; `faceLines` and `checkTextOrder` read the one Global effect.
- Defaults taken (T rules on the PR): DISCARD got an atlas row as a Rule keyword (it names the discard pile, so the budget skips it); 49 words the closed lists could not cover are accepted as "Pending T" (`docs/card-voice.md` §3, `FACE_PENDING_*` in `card-rules.ts`); the SACRIFICE trigger prints `When you SACRIFICE X:`; the face projection ends each program line with `. Costs 1 die.` and joins a discard rider with `. `; the lane bots' vocabulary skips CONVICTION (now printed in capitals by three lanes).

- Built inline by the pilot worker. A6: the twelve sample cards each print their whole PAID line at 10px in at most three rows with nothing clipped on the 120 by 176 hand card, measured in the web export (before/after in the PR). A7: a Global's small face wears a GLOBAL plate where the FREE pill sits, no FREE line and no duration; its large face states "3 turns played FREE, the whole combat PAID".
- The small face renders `face.paidLine` (`paidFaceLine` in `combat.cards.ts`): Bebas capitals for keywords, numbers and X, IM Fell for the logic words, sized by `paid-line.engine.ts` (10px, down to 8px for a line that needs more than three rows). The die cube rides the ledger's top-right corner. The large face keeps its keyword-and-value row.
- Fixed from the 137.2 review: a Global's projected PAID text no longer doubles its full stop; the HEAL-times-a-board-number headline reads "HEAL varies". Stat-scaled grey cards now print the voice (`DEAL 6`, `VULNERABLE 35% for 2 turns`) at every stat, and a plain DEAL no longer carries a generated "over its run".
- Defaults taken: the small face drops the stat-family tint on its numbers (the whole line is final numbers); the deck tab stays a row list (it never drew the small face); 31 of 123 library lines are longer than 44 characters and a few (the longest 109) need the 8px floor and still clip a third row, the large face prints them whole.

- Built inline by the pilot worker. A8: `PlayerSettings.cardText` (`'words'` default; a save without it reads `words`, no schema version change) with a "Card text: Words / Glyphs" row under TEXT SIZE; glyph mode changes only each printed keyword's form on the small face, and the open card shows the glyph beside the word in both modes. A9: every printed keyword has a glyph (bar VITAE, CONVICTION and HOLDS, system words that stay words) (`components/keyword-glyphs/`, one component per keyword behind `KEYWORD_GLYPH_COMPONENT`, labelled with the keyword's word, coloured by category from `HUE.glyph*`); a test pins that the set equals the capital words the library prints, bar VITAE.
- The mock's twelve glyphs are ported as drawn (MERCY a laurel); the other nine (HEAL, WAIVE, STORM, FROZEN, DRAW, THORNS, REFLECT, RETRIEVE, RADIANCE, YIELDING) are drawn here in the same hand and each differs from every other glyph.
- The Measure, run once (Sonnet, no tools, faces plus legend plus glossary, 23 lines per mode, glyphs given as shape names with a legend): 0 confident wrong readings in both modes; mean confidence 4.13 (words) and 4.09 (glyphs). The table is in the PR body.
- Defaults taken: colours by category as fixed hues, HEAL green, STORM yellow, EXILE salmon; the large face reads its glyph from the headline keyword or, when the headline is the whole line (`Deal 9`), the value's first word.

- Built inline by the pilot worker. A11: the 17 pending logic words moved into `FACE_LOGIC_WORDS` and the 32 pending content words into `FACE_CONTENT_WORDS` in `card-rules.ts`; both pending sets and their check in `faceLineIssues` are gone, and `checkFaceGrammar`'s header names the closed lists without a pending clause. `docs/card-voice.md` §3 gains the logic rows (`+` between two values included) and a closed content list beside `spent`, each word with a library example; the "Pending T" heading and paragraph are deleted.
- A unit test pins a formerly pending logic word (`+`), a content word (`debuffs`) and `this` passing, and a stranger word still failing. No card text changed; the exemptions fixture needed no reseed.
- Defaults taken: T's "For now, approve them all" read as every one of the 49 words, with no word reworded. `only` joins the table with its one library use, `(foe only)`, noted as the line 137.6 (CF1f) rewords away.

- Built inline by the pilot worker. Re-measured every library PAID line (base and every upgrade level, words and glyphs, with the die-and-colon lead) after e1d1fe8de: ten cards were over three rows at 10px, not three.
- Reworded to fit in the closed word lists, no `run` body or number changed: Repaid in Kind, Pin with Lightning, Shed the Shell, Call Back a Kindness, Not Yet (`go` joins the closed words), Shatter the Frost (`for each spent`, T's pick).
- Two effect changes by T's ruling (2026-11-01), against A12's "no run body changes": Boil to Steam's INFERNO is now ordinary (`c.inferno(x)` instead of foe-only), so it burns both sides by its own rule, and its lines print `BLIZZARD 2, INFERNO 1` and `Spend all your INFERNO. For each: BLIZZARD 2, INFERNO 2. EXILE`. Stay the Hand reads `its next attack deals N less` (`its` and `deals` join the closed words); no run change.
- `paid-line.fit.engine.test.ts` fails any card over three rows unless it is in `PARKED_FOR_T`, and fails a parked card that now fits. Still parked: Boil to Steam and Stay the Hand (four rows at 10px in words, T picked the wording), Uneven Trade (T allows it), Feeding Mark (waits on a keyword T is designing). A12 stays open for those four.

- Fired by T through `/bug`, fix now. A13: both faces print `f.paidLine` through `PaidLineText`; the old headline (`keywordGlyph`, `keywordText`, `paidValueFor`, `kwColor`, `tintFor`) and the staged card's dead `heroOverride` are gone. `armedValue` and the VM's `keyword`, `heroText` and `familyGlyph` fields stay, since the presenter's tests and other readers use them.
- Defaults taken: the large line prints at 15 to 17 px by width (`largePaidLineSize`); a keyword with no glyph (VITAE, CONVICTION, HOLDS) stays a word in Glyphs mode, as on the small face; the colon takes the same ink as the line; no Asap lane entry, because the plot and its close land in one PR.

- A14: an opened card shows no Global duration line, no meta strip and no system notes. Removed: `durationLine` and its `combat-card-face-duration` block in `CombatCardFace`'s large branch; the meta strip and the rarity pip row (`detailMetaRow`) in the combat detail; the meta line in `DeckCardDetailOverlay` and on the `DeckCardTile` list tile (stance dot and strip); the system-notes block and its `systemTerms` plumbing (`systemTermsForCard`, the match tables, `CombatCardDetailVM.systemTerms`, and the pip-row-only `rarityLabel`, `rarityPips`, `rarityColor`). Render tests fail on the old build and pass now.
- Kept: `SYSTEM_GLOSSARY` and all its entries (a Rules Glossary button in Settings is plotted separately) (the board glossary reads CONVICTION, RESERVE & PIPS and GLOBAL; the keyword atlas and `scripts/content-drift.mjs` read the term list), `globalDurationLine` (the lifecycle sentence in `programLifecycle` uses it), and (T, 2026-11-02, "Remove it too") `metaChip` is deleted from both view models since nothing reads it.
- Defaults taken: the whole tile row goes with the strip, its stance dot included; the rarity pips are the "trailing dot" T scribbled, so the combat detail loses them too (the large face still prints the rarity word).
- T: a Rules Glossary button in Settings, plotted separately; until it lands no screen teaches the reading rules.

- Closed by the deadlines reconcile of 2026-11-03 (T asked three times to remove the overdue items). No code changes; the Held line for 120.5 is removed in the same PR.

Defaults taken: plates at the shared 640px recipe, plate-page crop only for Rousseau and Bierstadt (scan mounts), Bierstadt's artist corrected by hand in provenance, and the twelve requires parked in a `KEPT_ARENA_PLATE_ART` record in `combat/index.ts` so the provenance gate sees them until 146.2 builds the library.

Defaults taken: the library is `ARENA_PLATES` keyed by plate id (exported with `ArenaPlateId` and `ARENA_PLATE_IDS` for 146.3); the Drowned Parish and the fallback stay outside the twelve, so a node cannot name them; the temporary `KEPT_ARENA_PLATE_ART` record is gone, the library's `require()`s keep the provenance gate green. Alt text was written from looking at each plate, and the Riesengebirge one says what is truly there: a pale empty sky over faint ridges.

- T corrected the spec's premise at the /pilot gate: combat draws animation cells, not the roster stills, and the cells of all seventeen foes carry real transparency (alpha sampled across every cell, not the file flag), Death Beholder and Green Jelly included. T's answers: Backing source, "One per foe, all cells"; Open question 3, "Remove it".
- The pane draws the matte only while `ARENA_PLATES_SHOWN` is true: over the black scene it showed as a faint blob, because the scene is `deepBg` and web's tint filter shifts a near-black (`#070509` renders as 13,0,13). 146.5's flip turns it on with no pane edit.
- Defaults taken under the run: mattes live in `assets/images/enemies/backing/`, not beside the cells, because `scripts/frame-cells.test.mjs` counts every `.webp` under `anim/<key>/` as a cell. Mattes are not world plates, so `docs/art-catalog.json` is untouched. A detached spark under 0.4% of the cell gets no backing, so it does not hang a dark blot in the air on every frame.

- The report composites what combat draws: the foe's idle-clip resting cell (`<key>-00.webp`) over its all-cells matte tinted to the default theme's `AXM.bg`, over the plate, at the pane's fallback figure geometry on a 390x844 phone. It does not model the HUD-measured top, idle breath, lunge or the scrims.
- Region membership is read from `mapContent(def).enemies` per Act 1 map: the Breakwater stages all 17 foes, each other region stages Float-Eye, Green Jelly and Death Beholder. No foe is regionless.
- With the backing on, separation is the same on every plate of a region by construction (the foe sits wholly on its matte); the report says so and tables the no-backing figure beside it. The aura is not measured.
- Regenerate with `node axiomancer-mobile/scripts/measure-arena-separation.mjs`. A measurement, never a gate (D57).

Defaults taken: `NodeLayout.arena?: ArenaPlateId` is a type-only import from assets (state layouts already import assets, assets import nothing from state). The resolver cannot look up layouts without a cycle, so `arenaBackdropFor` and `arenaAltTextFor` take `(region, nodePlate?)` and `nodeArenaFor(region, nodeId)` in `state/exploration-maps` turns the node into its plate; the pane calls both, and art and words follow one choice. The route already held `nodeId`; the panel now passes it to the board and the board to the pane. A fight with no node (labyrinth, dev sandbox) passes none. No layout names a plate yet.

- A5's "a new decision supersedes D32" is met once, by `D?combat-plates-on` in `plan/pending/plot-arena-plates.md`, which already supersedes D32. This close files no second copy; it relies on that plot settling.
- The pane's figure geometry is unchanged.
- With plates on, a hard dark edge and a lighter rectangle showed under the HUD on web. Cause: the pane's three scrim `Svg`s named no size, and web draws that as the browser's default 300x150 box. They now say `width="100%" height="100%"`; native is unchanged.
- `map-walk-e2e.mjs` asserted the black scene (no image); it now asserts the plate is drawn.

Defaults taken: an elite drop adds its own satchel row when carried entries already hold the existing ones; spare-gear dedupe left id-only (not in this chunk's files).

- T's bug from the v0.4.0 preview APK (Float-Eye fight): "It should also only be within the shape of the enemy." Root cause: `scripts/bake-backings.mjs` (146.4) cut one matte per foe from the union of all 24 cells, grew it and feathered it, and the pane drew that one matte under every frame; measured against the cell on screen it reached past the foe's own filled shape by 45% to 227% of the foe's area (mean per foe).
- Fixed per cell, not by T's fallback: 408 backings (one per cell, lossless WebP, 331 KB in all against 96 KB for the 17 union mattes and 3.0 MB for the cells), drawn by `EnemyFramePlayer` inside each cell's own opacity layer, so no new sync was needed. The overreach is now at most 0.4% of the foe's area per foe on average, and nothing lies past the close radius plus the feather.
- Defaults taken under the run: islands under 0.05% of the cell are dropped (specks of keying noise), down from 146.4's 0.4%, since a per-cell backing has no stray spark from another frame to hang in the air; a dark object enclosed between a foe's strokes (what the Brine-Widow holds in one pose) is backed, as a hole of the foe's own shape. `docs/reports/arena-separation.md` was re-measured with the resting cell's own backing.

- BV1c: D1 `ballot_verdicts` returned 0 rows on 2026-11-04, so BV1c stays as written.

- T, after the combat-overlay experiment: "Enemy looks great ... the worktree can open a PR now since it fixed the combat screen", on top of the earlier "The black overlay is WAY too much." Removed from `CombatCombatantPane`: the top scrim (`axmCombatTopScrim`, with `combatTopScrimStops`), the floor glow (`axmFloorGlow`), the dock scrim (`axmCombatDockScrim`) and the red hit-flash vignette (`combat-hit-flash`), plus their styles, the `woundVignette` colour and the tests that pinned them. The red flash on a hit is gone too; that is part of "remove any combat overlay". The title screen is untouched.
- The dimming T saw was on Android and the web build never showed it, so T's phone is the real check. The likely cause is 43ef90b3c's resized scrims.

The look table is `axiomancer-mobile/components/experience/looks.ts`: `LOOKS`,
a plain place-id to look map holding T's pick for each of the 44 ledger places,
and `PLACE_PIECES`, which records the converted pieces each place draws. No
component hard-codes a look, so a change of heart is a one-line edit. The
primitives are `components/experience/KitBackdrop.tsx` (`KitBackdrop`,
`KitImage`, `KitHeader`, `KitDivider`), ported from closed PR #1398
(`experience-brass-full`, `5dd8cf6e9`) and widened to both looks; the
nine-slice stays flex rows and columns with percentage insets, never
`capInsets`, which Android ignores. Thirty-six brass webps (carried
byte-for-byte from `5dd8cf6e9`, narrowed from its 65 to the pieces T's picks
name) and twelve new vellum webps are bundled under
`assets/images/experience/brass` and `.../vellum`, merged by
`.../experience/kit.ts`; every other delivered piece stays an unbundled PNG.
Nothing is wired to a screen — 152.2 through 152.6 do that — and the gate
fails if the title screen ever draws a kit piece.

Defaults taken under the loop, since no question could reach T mid-run:
`vellum-chip` was converted alongside the eleven vellum pieces the chunk note
lists, because W-01's status card carries chips inside its oval and 152.2 would
otherwise stall on a missing piece. The disk gate is named
`scripts/experience-kit.test.mjs`, not the reference's `brass-kit.test.mjs`,
because it now covers both looks. `scripts/asset-provenance.test.mjs` grew an
`EXTRA_REGISTRY_ROOTS` entry so its registry-reachability sweep walks
`experience/kit.ts` as well as `index.ts`; the reference build instead
re-exported `BRASS` from `index.ts`, which would pull all 86 PNGs into the
bundle.

- **154.9 (UK2i) defaults, taken under the loop.** The fire is 240pt square, centred in the free space between the header and the two choices, shown in the offer phase only; the VITAE bar sits beside the purse on one strip line; the node's own line stays above the fire; the node-spent constant was only read by rest, so it is deleted from rest.copy.ts.

- The look table gained thirteen round 2 places (E-01 to E-03, C-01, C-02, T-01, T-02, H-01, H-02, Q-01, Q-02, X-01, X-02); the village, rest and new-game places are left to the chunks that wire them.
- Wired: the dialogue's spoken line (vellum) and choice rows (brass), the travel buttons (vellum), the stakes card (vellum), the quest cards (vellum), and the labyrinth's act rows and LEAVE on the act-select and completion screens (brass). The in-room LEAVE and MAP header links stay plain text.
- Text on vellum reads `HUE.hzCardInk` and `hzCardInk2`, with `hzForceInk` (oxblood) for the accents that were gold or amber; no new token.
- Each wired place reads its look (`lookOf`) once at module level; set to `normal` it renders today's styles and draws no kit piece, which `lookGate.normal.test.tsx` and `lookGate.worn.test.tsx` pin.
- `KitSurface` and `KitPressable` (`components/experience/KitSurface.tsx`) are the shared box and button that wear a piece; a caller's padding must clear the piece's unstretched corners.

- **152.3 (UK1c) — what shipped.** The five brass places read their look from the table: the reveal's ENTER COMBAT (`action-button-selected`) and WITHDRAW (`action-button-idle`), the intent badge's ring (`combat-intent-oxblood` for a hit, `combat-intent-brass` for anything else, per T's answer to #4) and its damage pill (`combat-badge` at 0.12), the conviction chip (`combat-badge` at 0.17), the player dock (`nav-dock-dark`) and the player VITAE bar (`combat-player-track` with `combat-player-fill`, or `combat-vitae-fill` below a quarter). The name rail, momentum chip, END and portrait ring keep today's code, untouched. No card changed.
- **Every box is where it was, and that is measured, not asserted.** `CombatBoard.layout-pins.test.tsx` renders the board at 390x844 with the phone's insets and pins each element's flattened box against literals captured off `origin/main` before any art went in. It pins the brass places (intent ring 36pt, conviction chip 7/3 padding, dock 10/8/42 with gap 10 and minHeight 106, VITAE bar 8pt), the plain places (momentum chip's `alignSelf: center`, END's drawn border, the 48pt portrait), the exported dock and rune-column constants by name, the look table itself, and that no card in hand draws a kit source. Reproducing the reference build's own drift (VITAE bar 8 to 12) was confirmed to turn the suite red, so the pins bite.
- **The reference build is a trap as much as a reference.** `5dd8cf6e9` (closed PR #1398) is the treatment T approved, but it also moved the intent disc 36 to 44, the dock's side padding 10 to 18, the VITAE bar 8 to 12 and the dock's VITAE column gap 4 to 2 — exactly what T then asked not to happen. It additionally skins END and the ledger's pending marks, which are not brass places, and puts `nav-count-plate-dark` on the MOMENTUM chip, which T kept plain. Copy its piece choices, not its stylesheet.
- **The dock frame is wider than the dock's padding, on purpose.** `nav-dock-dark`'s end caps sit behind the portrait and END rather than pushing them inward. The alternative was to widen the dock's padding as the reference build did, which moves every cell. Holding the layout won.
- **`nav-dock-dark`'s slices were wrong and are now measured.** They were `[0.12, 0.055, 0.12, 0.055]`, carried over from the reference build. The art's rails each carry a centre ornament reaching 37% of the height at the top and 30% at the bottom, so both ornaments sat in the middle band, which stretches 2.7x vertically to fill the dock — it dragged a smeared brass diamond down across the VITAE readout and the pile counts. Now `[0.38, 0.065, 0.3, 0.065]`: both rails whole, only the plain panel between them stretched. The numbers came from a column and row profile of the art, not from taste. **`nav-dock-vellum` carries the same original slices and is the tab bar's piece (152.2's) — it was converted on the same recipe, so it is very likely to have the same defect. It was left alone here.**
- **The phase marks needed wrapping, and that is the RN-web trap in the flesh.** `LedgerMark` returns a bare `Svg`, which on RN-web is not a positioned box, so the dock's absolutely positioned backdrop can paint over it. Each mark is now wrapped in a `View` of its own 14pt size. The marks are otherwise untouched.
- **The telegraph disc keeps today's colours, deliberately.** A `phases` foe draws one large 56pt disc whose colour names which of five kinds is coming. The kit has two rings, oxblood and brass, which cannot carry five kinds, and T's ruling is that the ring keeps carrying information. So the large disc keeps its colour-coded ring and only the ordinary badge and its pill wear brass, as the reference build also did. The board screenshot's foe is a telegraph foe, so the badge it shows is that unchanged disc.
- **Two comment lines on `main` were reworked to unred a shared gate.** `check-comments` was failing on `main` for `looks.ts:3` and `looks.test.ts:22` (both naming spec numbers), which reds `verify-root` for every branch cut from it. Both lines were reworded here without touching `LOOKS` or `PLACE_PIECES`.

- **156.2 (TY1b) built under the loop.**
  - Faces come from `@expo-google-fonts/*` packages (uncial-antiqua, rosarivo, eagle-lake, marcellus-sc, medievalsharp, spectral, grenze, fondamento), imported per weight in `theme/fontFaces.ts` so Metro bundles one file per face. Spectral is only the 600 SemiBold (big numbers); every other face is 400.
  - Uncial Antiqua and Rosarivo load before the splash hides; the other six load after start. Eagle Lake (narration) therefore swaps in a beat late.
  - Three layout fixes where the wider faces clipped a whole screen: the title wordmark (`WORDMARK_EM_WIDTH` 6.87 to 11.3, Uncial's measured width), and the tab-bar labels (size 9 to 7, tracking 1 to 0, so THE LEDGER no longer ends in an ellipsis). `jest.config.js` now transforms `@expo-google-fonts/*`.
  - The splash image is still drawn in Pirata One (`build-title-assets.mjs`), so the lift from splash to title now swaps lettering. 156.3 or the type's follow-up decides whether to redraw it.

- **152.6 (UK1f) defaults, taken under the loop.** `MenuButton` gained a `place` prop (`M-01` on the main menu, `O-07` in Settings rows) so each reads its own look from the table; `OptionRow` reads O-03 (segments), O-04 (rings, via a new `radio` prop) and O-05 (a plain ON / OFF pair of booleans draws as the toggle); `StepperRow` reads O-06 and draws a slider between its verbs when given a `level`. Settings' REDUCED MOTION row is the radio group, the two volume rows take the diamond and quatrefoil sliders, and each heading is a `KitHeader` with a brass divider above all but the first. The row panels themselves (OptionRow and StepperRow roots) keep their plain border; only the controls are brass. `ThemeSwitcher`, the title screen and the hints are untouched, and a primary button keeps its dark label and hint on the gold plate. Shots at 360 and 390: the title screen is byte-identical to main's.

- Self's VITAE bar is drawn by `StatBar look="brass"` (default `normal`, so the burden bar and every other consumer are untouched).
- `KitHeader` with `look="vellum"` now inks its label in oxblood (`VELLUM_OXBLOOD`); `VELLUM_INK` and `VELLUM_OXBLOOD` live in `KitBackdrop.tsx` for the other vellum places to reuse.
- Vellum tabs' zero count is `#4a3826` at 90% opacity, because today's 45% fade measures under 4.5:1 on parchment.

- **157.1 (EN3a) landed.** Six `createEnemy` entries in
  `axiomancer-mechanics/src/Enemy/enemy.library.ts` — The Saint Beneath (boss,
  the Death Beholder's), Saltwick Swarm (the Green Jelly's), The Wreckmaster
  (the Toll-Keeper's), Quay-Crab (the Crane-Hook's), Bilge-Stalker (the
  Wreck-Picker's) and Coralback (the Lamprey-Knot's). Every mechanical field is
  copied verbatim: `level`, `baseStats`, `difficulty`, `logic`, `phases`, and
  for the boss `vitae: 320` and the three stages at 0.75 / 0.5 / 0.25. New
  `id`, `name`, `description`, `portraitAsset`, `mapName: 'breakwater'`.
  Nothing designed, retuned or removed; all ten cut foes stay in the library
  with their entries, portraits and frame sets, and `FRAME_SET_EXEMPTIONS` is
  untouched. `ENEMY_DECKS` gains `enemy-saint-beneath` with the Death
  Beholder's three tiers and round gates 4 / 7; the Death Beholder keeps its
  own. `EnemyLibrary`, `ENEMY_REGISTRY`, `EnemySlug` and `LIVE_ENEMY_IDS` all
  gain the six and lose nothing. No node table touched: the six are in the
  library and placed nowhere, which 157.2 fixes.
- **Defaults taken under the loop.** The five non-boss names are the spec's,
  verbatim (T, 157 Q1). The six descriptions are one drafted line each, read
  off the portrait in the game's voice and marked `DRAFT (Claude)` for T to
  rewrite (T, 157 Q4). The boss's `journalEntry` body is the Death Beholder's,
  carried over with the title on this foe's own name, as T's answer says.
  No number moved, `BW_DOOR_LEVEL` included (T, 157 Q5).
- **The one place T's answer and the gate disagreed.** T's Q4 answer says the
  six carry no `mercyLines`. But `aftermath-lines.engine.test.ts` requires a
  Spare and a Finish line of **every** normal foe and of no other foe, and the
  fourteen stand-ins the answer compares them to ("exactly as the stand-ins
  are today") all carry one. So the four new normals plus Saltwick Swarm carry
  a drafted Spare/Finish pair, also marked DRAFT; The Wreckmaster (elite) and
  The Saint Beneath (boss) carry none. The mercy check is gameplay, not voice,
  so this keeps the guard rather than exempting five normals from it.

- **157.3 (EN3c) defaults, taken under the loop.** Found on arrival: most of A4's wiring was already on `main`. PR #1409 landed not only the six 24-cell `anim/<key>/` directories but their `ENEMY_ART_BY_KEY` requires, their six `ENEMY_FRAME_SETS` literals with the anchors T settled (centre for `saint-beneath` and `saltwick-swarm`, foot-line for the other four), the baked `backing/<key>/` sets and `backing/index.ts`, the six `provenance.json` records, and the count and prose fixtures the spec named (`ENEMY_ART_KEYS.length` 23, the BUNDLE COST sentence at 23 sets / 552 cells). So `asset-provenance.test.mjs`, `enemy-backings.test.mjs` and `CombatCombatantPane.action-clip.test.tsx` were all green on `main` before this chunk committed anything, and `frame-cells.test.mjs` derives its key list rather than hard-coding 17, so it needed nothing either. `FRAME_SET_EXEMPTIONS` is still `{}`, as the spec requires, and `scripts/frame-set-portraits.test.mjs` passes, so the six sheets are genuinely cut from the six portraits as committed — no hash mismatch to report. What this chunk added was the part nothing had done: a per-foe pane suite for each of the six, matching the 17 that exist, so each face is proved to animate in a live encounter rather than merely to be registered. The suites are modelled on the Wreck-Picker's, the spec's own stated model; the floating pair's anchor test asserts `anchor.kind` is `centre` and that no cell is pinned to a foot line, rather than pinning expo-image's normalised centre form, which nothing else in the tree asserts. `CombatCombatantPane.backing.test.tsx`'s floor moved 17 -> 23 as the spec asks, kept as `toBeGreaterThanOrEqual`. This chunk also swept the two standing `main` reds it was handed: `docs/feature-map/features.json` regenerated against the self-ledger-satchel suite, and the two comment lines naming a spec number (`self-ledger-satchel.test.tsx:2`, `theme/hue.ts:131`) rewritten to name their alias only.

- **154.3 (UK2c) defaults, taken under the loop.** The dialogue screen drops its `LeaveRow` ("TIP YOUR CAP AND GO", `dialogue-leave`); `LeaveRow` stays for the blacksmith. The "starts an errand" chip is filtered from a reply's consequences by kind (`quest-start`); the reply's own words tell the errand.
- **Live data.** No map NPC in play carries a `dialogueTree` today (only the fixtures do), so the exits test passes on the live rosters with no content change; it guards trees added later. The fixture tree's closing node gained a "Leave." reply.
- **Scripts.** `fixture-gallery.mjs` and `labyrinth-combat-roundtrip-e2e.mjs` no longer press `dialogue-leave`; the entrance is a cutscene, so they skip and advance it. `narrative.md` drops the `dialogue-leave` id.

- **153.1 (UX1a) defaults, taken under the loop.** `MainMenu` passes each view-model hint to `MenuButton` as the new optional `accessibilityHint` prop instead of `hint`, so nothing is drawn under CONTINUE, NEW GAME, LOAD GAME and SETTINGS. `MenuButton` keeps `hint` (Settings rows unchanged) and falls back to it for the spoken hint. The copy strings and the view-model `hint` fields stay in `main-menu.engine.ts`, since they are now the spoken text. `MainMenu.test.tsx` asserts the hints are absent from the tree and present as `accessibilityHint`.

- **153.2 (UX1b) defaults.** The exploration screen already drew the node panel in place of the tracker (one ternary), so "steps aside" needed only a test. "Single step" is read as the next unmet objective having `requiredCount <= 1`. `questCounterText(current, required)` returns '' there and `n/m` otherwise; 154.6 (the quest panel) should call it, not re-derive the rule. `TRACKER_HEAD` is deleted.

- **153.3 (UX1c) defaults, taken under the loop.** The tab bar drops its labels (`tabBarShowLabel: false`), draws every icon at 30pt (`TAB_ICON_SIZE`, in `tabs.engine.ts`), and keeps each tab's name as its `tabBarAccessibilityLabel`. The label size, tracking, glyph-width table and fit check are deleted with their tests. The vellum dock's nine-slice was wrong against the 800x74 art: slices are now `[0.27, 0.09, 0.14, 0.09]` at scale 0.8 (59pt art in the 60pt bar), and the bar pads 54pt each side, past the end flourishes.

- **153.6 (UX1f) defaults, taken under the loop.** The kit place id B-02 stays in the looks catalog (its comment now says the place is removed) so the id list and its tests stay stable. The section header reads "SATCHEL · PURSE". The two burden presenter tests became one: sixty distinct items all show and the VM carries no weight or cap key.

- **153.5 (UX1e) defaults, taken under the loop.** Self's link, `app/hazard-deck/`, its `_layout.tsx` stack entry, the `hazard-deck` rows in `lib/platform/router.ts`, the hazard-deck e2e script step and gallery/fresh-eyes capture entries, and both tests of the screen are gone (`hazard-stat-key.S7-hazard-C04.test.tsx` tested only the screen, so the whole file went; `HazardStatKey` itself stays, the card detail overlay still mounts it). `HazardRemoveGrid` (mounted only by the screen) and `hazard-deck.engine.ts` (imported only by the screen and the grid) went with their tests, and the playtest guide rows for the grid. The save's hazard deck data is untouched. `docs/feature-map/features.json` regenerated.

- **154.7 (UK2g) defaults, taken under the loop.** The cave cache is `cw-6`, the one Act 1 cache whose line names a cave ("Shillings in a niche at the cave mouth"). T's two lines went there verbatim; the other eight caches and the Labyrinth's two rolled cache entries carry `[content]`. The outcome ledger after the pick is untouched: it still names the card, the items and the shillings. A7 hides the reward *before* the choice, and the rewards paid are unchanged. `CacheChoiceOfferVM` lost `card` and `goods` rather than keeping them unread, so nothing on the offer screen can name a reward again by accident. `CACHE_CHOICE_EYEBROW`, `CACHE_CHOICE_INTRO` and `CACHE_CHOICE_OFFER_DESC` were deleted from `cache.copy.ts` (the cache was their only reader; rest has its own copies in `rest.copy.ts`, untouched). `state/e2e/cache-card-preview.screen.test.tsx` was renamed to `cache-action-lines.screen.test.tsx`, and `docs/feature-map/` regenerated for it. The regeneration also drops `route:cache`'s couplings into Combat, Cards and Character, which the deleted `CombatCardFace` import was the only cause of.

- **156.1 (TY1a) defaults, taken under the loop.** `docs/design-direction.md` states the spec's six parts, answers the outside reviewer's five tells by name, and grounds the UI in the game's own art: all 15 portraits, all 23 enemy stills, four card tiles, the title plate, two map plates, two arenas and 16 kit pieces were looked at, and their colours sampled from the pixels (hexes in the doc, each tied to its file). T asked for this (2026-11-06): "I want to lean into the art/style of our portraits and enemies". The finding that leads: no piece of the game's art sits on a warm brown-black; the portraits, enemies and cards stand on pure black, the Doré plates are neutral grey, the maps and vellum are a warm page. The doc gives the colour ballot (156.6) five starting palettes drawn from the art (Vestment, Rubric, Verdigris, Choir, Plate) with WCAG contrast, plus "now". "One hue per screen, from the subject" (the fight takes the foe's hue) is offered as a variant for 156.6 to test, not built. `AGENTS.md`'s reading order names the doc for visual design and UI work. No images committed.

- **154.2 (UK2b) defaults, taken under the loop.** `looks.ts` gains N-01 (save slot rows, vellum), N-02 (BEGIN, vellum), N-03 (close, normal), N-04 (portrait and relic cards, brass), N-05 (HEART / BODY / MIND tiles, vellum), N-06 (CONFIRM, vellum), N-07 (roster grid, normal) and G-01 (death-return and game-over buttons, vellum). Each screen gates its kit pieces on `lookOf(place) !== 'normal'`, so a one-line table edit restores today's code. Every piece used (`quest-row-vellum`, `action-button-vellum`, `modal-panel-dark`, `vellum-chip`) already has a `SLICED` entry, so boxes whose width varies are nine-sliced. The brass cards are drawn at scale 0.2 and the slot row at 0.3 so the corners leave room on a phone. `KitSurface` gained an `accessibilityLabel` prop for the slot row.

- **155.1 (DR1a) defaults, taken under the loop.** `getCardArt` was renamed `cardArtFor` (spec name; the one reader in `CombatBoard` follows, one line). `DeckCardVM` gains `art` and `lines` (`DeckLineVM { label, runs: DeckRunVM[] }`; `DeckRunVM` is text-only until 155.4 adds the keyword run). `DeckOpenCard` is a fixed 508 pt block (340 art, 168 lines box that scrolls inside itself), so the tab row 155.3 adds sits at one place. The grouped rows stay below as the interim deck: tapping one opens that card above. `DeckCardDetailOverlay` is no longer mounted by the screen but its file and test remain until 155.2 deletes them with the rest.

- **155.2 (DR1b) defaults, taken under the loop.** `DeckCardTile` is a square art thumbnail (painting, name over a scrim, stance-colour mark top-left, copies badge top-right when more than one, opacity 0.45 when not the open card). The grid is four to a row at a 6 pt gap, the side measured from the grid's own layout. The colour mark is the card's stance colour. The per-type groups stay as separate grids until 155.3 filters by tab. `DeckCardDetailOverlay` and its test are deleted; the spec and old plan notes still name it as history. `RarityMark` is no longer drawn by the deck (the tile's a11y label still names the rarity).

- **155.3 (DR1c) defaults, taken under the loop.** `DeckTypeTabs` is a fixed 40 pt row of flex-equal boxed tabs from palette tokens (divider border, sulfur when selected), labels from the group label, role `tab` with `selected` state. The screen holds the active type (first group when unset or when the type is gone) and renders only that grid, so one `onLayout` sets the tile width. The layout pin asserts the open block's fixed height plus margin is the same across two different open cards (jest has no layout engine, so it pins the style that decides the tab row's offset). No `verify:visual` deck route exists.

- **159.2 (TU1b) defaults, taken under the pilot.** `TYPE_ROLES.cardName` is Fondamento (13/16, unchanged size). The hand/Spoils/detail face (`CombatCardFace` in `CombatBoard.tsx`) reads the role, prints the name in its own case (the `toUpperCase()` is gone) and wraps to two lines (was one). The longest Act 1 to Act 3 library name is "Stir the Thundersnow" / "Call Lightning Twice" / "Call Back a Kindness" (20 characters, 122 pt at 13 pt); the hand's 95 pt name column fits every name in at most two lines (measured off the Fondamento font file). Faces under `NARROW_FACE_W` (the 80 pt vellum Spoils tile, the 100 pt plain tile) drop the rarity spacer and trim the band padding to 3 pt and set the name at 10.5 pt in a 71 pt column, which also holds every library name in two lines with whole words (11 pt would leave 2 pt of slack on "Thundersnow"). The Deck thumbnail name moved off `FONTS.serif` onto the role (11/13). `DeckOpenCard`: the 96 pt `nameScrim` is gone, the name carries a soft text shadow instead. `deck.engine`: the open card's `lines` are the two play lines only (`outcomeLine` stays on the VM); each line's first run is a new `{ kind: 'label' }` run ("◇ No die", "◆ +Die") then " · " then the effect, so label and effect share one Text. `capitaliseKeywords` prints a registry keyword in capitals in the free line (the engine's free line is lower case) so `runsFor` presses it exactly as in the paid line, and the keyword run is drawn in registry Title case ("Vulnerable"). `FREE_LINE_LABEL` / `PAID_LINE_LABEL` changed spelling to "◇ No die" / "◆ +Die" (the combat detail keeps "NO DIE").

- **159.3 (TU1c) defaults, taken under the pilot.** The black band is now an absolute view hung from the top of the status card's holder, its height half the card's measured height (`onLayout`); the map (`MapCanvas`) fills the whole stage behind the card and the foot, so the toggle off differs only by the missing band (the old `wilds-floating-top` id is now `wilds-top-card`, present either way). The quest tracker and the node panel sit in `wilds-foot`, absolute at the stage's bottom with no fill. The token is 82 (66 x 1.25). The tab dock is 76 pt plus the bottom inset (read from `SafeAreaInsetsContext`, 0 with no provider); the art is pinned to the top 76 pt at scale 1 (was 0.8 in a 60 pt bar), so the inset below stays empty; the end padding grew from 54 to 67. The bar is not absolute, so every tab screen already ends above it and no screen's bottom padding changed. The white strip T saw could not be reproduced here (no device); the bar sets `backgroundColor: 'transparent'`, no border, no elevation and no shadow.

- **158.1 (VR1a) defaults, taken under the loop.** Spec 158's open questions took their defaults: the board's own line is 0.1% (`maxDiffRatio`, global stays 0.5%); no second board state (the opening board renders every place); the same lowest-level foe as the reveal route; no extra node routes. `enterLiveFight` has `intoBoard` (default off) and waits for `combat-board`, the dice layer to detach, finished animations and `waitForReady`.
- **The places and their testIDs.** S-03 `combat-intent` (the foe here telegraphs, so it draws the disc, `combat-intent-disc`, not `combat-intent-ring`; the ring appears only for a non-telegraph foe and is left off the wait list), S-04 `combat-conviction`, S-05 `combat-momentum-v2` (always renders, "no momentum" when empty), S-06 `combat-rail`, S-07 `combat-end-phase`, S-08 `combat-player-medallion`, S-09 `combat-rail-vitae-bar`.

- **159.1 (TU1a) defaults, taken under the loop.** The Spoils panel prints the title, the offers and the buttons only; `SPOILS_SUB` and `ELITE_REWARD_SUB` are deleted. The elite UPGRADE INSTEAD button keeps its own note (T struck only the TAKE NOTHING and TAKE CARD notes). `metaLine` left the view-model, the pane and its test; `phaseBadge`, `roundLabel` and `turnLabel` stay (the board keys a pending-die reset on `turnLabel`). Dock: END 72 x 48 (a 44 pt target either way), the portrait gets a 6 pt left inset (`DOCK_AVATAR_INSET`) and its rim is drawn at r 43.5 so the stroke fits the box; VITAE reads 16 pt, the pile counts 13 pt, both in parchment. The seam fog is `SeamFog.tsx`: an `AXM.bg` gradient (clear at the top, opaque at the plate's foot), `pointerEvents="none"`, laid between the pane and the interactive column so the hand and dice sit over it. Its top is the foe box's bottom edge: the scene band (`SCENE_BAND_PCT` 62) and the gap under the foe (`FIGURE_BOTTOM_PCT` 9) are now shared constants the pane reads, so the foe's lowest drawn pixel (the figure is bottom-aligned in its box, for every foe) is above the fog's top by construction.
- **Card-face extra scope (from PR 1458's review).** The name band reserves the free-pill room only when the face shows a pill (`nameBandHeight(large, narrow, hasPill)`); a pill-less 80 x 118 Spoils tile now has 45 pt of art (33 with a pill). `NAME_LINE_H` and `NAME_PAD_V` are gone: `PLATE_NAME` and `PLATE_NAME_PAD_V` feed both the `plateName*` styles and the band height. The glyph-mode test budgets from `nameBandHeight(true, false, true)` (68), not a literal 52.

- **159.4 (TU1d) defaults.** The plaque row used to be pulled 52 up under the portrait with an unsized wrapper per tile, and the nine-sliced `stat-tile` art keeps about 47 pt of frame on each side at its 0.6 scale, so the label and number landed on the frame. The row now spans the sheet's width below the portrait row (the negative margin is gone) as three equal plaques (`components/self/statTileLayout.ts`), the art scales with the plaque (about 0.33 at 390) and the content pads past the art's kept edge. Labels stay 13 pt, numbers 32 pt. The DEV TOOLS row is `<DevToolsLink />` after the body in `SettingsBody`, so both the tab and the `/settings` route carry it. Seven scripts now boot `/settings` (not `/character`) before the dev link; docs that named the SELF tab's link were updated.

- **159.5 (TU1e) defaults, taken under the pilot.** Card names are one line on every face (T, 2026-11-08, overriding the spec's two-line Design). The font steps down in half-point steps from the nominal size (13 hand, 20 large, 10.5 Spoils) to a floor of 10, computed from Fondamento advance widths in `card-name-fit.ts` so web and native agree. The longest Act 1 name ("Stir the Thundersnow") gets 10 pt on the 95 pt hand column and about 7.5 pt on the 71 pt Spoils column; the Spoils floor is 7 because that name cannot hold one line at 10 in an 80 pt tile. `compactFree` drops the leading "+" and keeps a "-". The face's frame, name band and ledger are `HUE.black` (`CARD_FACE_BLACK`), and a 12 pt gradient at the art's top and bottom edge blends into it. The Deck's keyword runs draw `run.word` (capitals).

- **159.6 (TU1f) defaults, taken under the loop.** A15: the Embark block is unmounted once its fade-out ends (the smallest fix the spec named), so no layer of it can sit over LOAD GAME; checked in a browser on all four menu buttons, with and without a save, with motion on and off. A16: the foe name steps its font down from 18 to a floor of 11 so its right edge stops short of the shield, kept on one line; the name row keeps one fixed line height (24) so the VITAE bar and shield stay where they were (browser: bar top 46, shield top 22, before and after). The longest names measured in the web export at 18 points are Smokehouse Gutter (214.7 wide), The Death Beholder (213.6) and The Tithe-Collector (212.9); at 390 they draw at 11.5 and at 360 at 11. A17: the relic name steps down until its longest word fits the plate ("Suppliant's Ring" draws at 15.5 at 390 and 13.5 at 360), so it breaks only between words. A18: Self's name wraps between words and steps down only until its longest word fits ("The Chosen" is 22 at 390 and 430, 18.5 at 360, on two lines where it cannot share one). New shared pieces: `components/FitText.tsx` and `lib/text-fit.ts`.
- **The `combat-board` baseline is not re-stamped by hand.** A local capture drifts 0.9% from the baseline on text the change did not touch (the renderer of record is CI's Linux Chromium), so the PR leaves the PNG to `_visual-restamp.yml`.
- **Trap met: a web `onLayout` read in the fallback face stays narrow.** The first layout of a hidden measuring twin landed before the game's font did, and react-native-web raised no second event, so the fit saw a 70-wide word that is 100 wide. `FitText` re-keys the twin on `document.fonts` loads and on the room's width. Pin fits against widths read from a render after the font is in, never from a first layout.

- **99.9** The guard is `axiomancer-mobile/components/hazard/__tests__/StakesCard.vm-drawn.test.ts`: every `HazardStakesVM` field must be listed as drawn or rules-only, and `StakesCard.tsx` must read exactly the drawn ones. The footgun line moves from Open to Guarded.

- **135.3** Defaults taken: a persona withdraws once per node (fledHere is 0), so a hurt player cannot pace between a node and a rest forever; cautious avoids an elite only while other unfinished work is one road away; at an elite the personas take the upgrade over a card; explorer and rusher buy and remove nothing at a village.

- **123.2 (PF2a) defaults, taken under the loop.** `rasterLayer.ts` exports `RASTER_LAYER` (`renderToHardwareTextureAndroid` and `shouldRasterizeIOS`), spread on a wrapper `View` around each static SVG layer that exists today: the enemy HP crest shield and ground shadow (`CombatCombatantPane`), the fan shelf glow (`CombatBoard`), the card-detail halo (`CombatEncounterPanel`) and the seam fog (`SeamFog`, the scrim now). On `CombatDie` the props sit on its existing root `View`, which wraps the whole die. The spec's Scope lists a top scrim, floor glow, bottom scrim, figure plate and End-turn pulse glow that are no longer SVG in the code (checked 2026-11-09), so nothing was wrapped for them. The player avatar ring and the card-face art fades were left uncached (tiny; one per face). A1 is closed by `rasterLayer.test.tsx` plus the unchanged board snapshots. A2 and A3 stay with T (123.1).

Defaults taken: the helper is `guardWhenHit` in `run-policy.fight.ts`; the personas fight with `PERSONA_FIGHT` (the player witness plus the helper), so `PLAYER_WITNESS` and `combat.sim-policies.ts` stay unchanged and the Wanderer keeps the plain witness.

- **125.9 (LG1i) defaults, taken under the loop.** The flow opens the fight through SETTINGS, DEV TOOLS and the standard-foe trigger, as the web combat journey does, rather than through NEW GAME and a walk on the map; a preview build always has dev tools on. One combat round is one END pressed and resolved, so the flow plays no card and needs no drag. Maestro 2.12.1 is installed from its release zip, and the emulator is API 34 `google_apis` x86_64. The fresh-build path uses `eas-cli@latest` as `preview-build` does, and both paths resolve the APK through the Expo GraphQL API. The workflow and flow are pinned by `scripts/android-smoke.test.mjs` (in the root `npm test`), which also parses both as YAML. No test ids were added: every selector already existed in the 2026-11-08 build.
- **Record run.** https://github.com/no-trbl-2-u/Miserere-mei-deus/actions/runs/42576780357, green on build `eac5d654-36ec-4ccc-a8e8-14603dfea41a`, recorded in `docs/reports/android-smoke.md`. KVM works on `ubuntu-latest`, so the `adb` variant is not needed.

Defaults taken (T's calls #1 to #5 not yet answered): Brim Over counts every VITAE heal (HEAL, RADIANCE, signature heals, a LEECH triggered on your turn) and lets go when the foe's turn begins; Absolution counts player.effects debuffs plus BRINE, TANGLE, UNDERTOW, LEECH on you; both relics +5 Mind; both draw the Suppliant's Ring sprite with their own labels; Purifying Light unchanged.

- **156.3 (TY1c) defaults, taken under the pilot.** Every `fontFamily` under `app/` and `components/` reads `TYPE_ROLES.<job>.fontFamily`; a component keeps its own size and line height, so no layout moved (taking the role's size too would have resized every screen). `theme/__tests__/type-roles-only.test.ts` fails a direct `FONTS.`, `TYPE.`, `getTypeWithFallbacks` or a string `fontFamily` there. The job was read from each style's name: figures go to `count` (Grenze) or, at 20 pt and over, `bigNumber` (Spectral); small labels, eyebrows and captions to `eyebrow` (Marcellus SC); in-panel headings to `sectionHead` (MedievalSharp); buttons, chips, tabs and badges to `button` and `chip`; screen titles and names to `title`; map names to `mapName`; foe names to `foeName`; sentences and hints that were tracked capitals or monospace to `rules` (Rosarivo); card text to `cardRules`; italic voice to `narration` or, for a speaker's line, `spoken` (Eagle Lake); quest, chronicle and log lines to `entry` (Fondamento); the dev screens' monospace to `count`. Tracking of 0.5 and over in a moved style became the role's (0 to 0.3), since none of T's faces is condensed capitals.
- **Width-fit sites keep their face and tracking.** The hazard card, the route strip and the paid line's capitals and serif runs are sized from per-face width estimates (the font-width guard), so they took the role on the face they already had (`chip`, `title`, `cardRules`, `narration`, `count`) and kept their authored tracking. The guard's sites now name a role, not a `FONTS` slot. `no-gothic-figures.test.ts` now requires a figure-named style to use `count` or `bigNumber`.
- **`FONTS` and `TYPE` stay exported** for engine code and tests, so a sibling branch that still adds a direct face fails the lint test with a clear line rather than the typecheck. The vendored Bebas Neue, IM Fell English (both) and JetBrains Mono files leave `assets/fonts/` with their licences; Pirata One stays, as the source `scripts/build-title-assets.mjs` draws the splash wordmark from. Every `@expo-google-fonts` package is used by a role (a test now fails a loaded face no role names).

- **135.8 (SM2i) defaults.** `RunPolicy.visitAnvil` is asked before the village's other steps; the lane bots and personas share `greedyAnvil` (budget is the purse less the bed's price under half VITAE, one card upgrade first, then the favoured die honed and tempered until the anvil refuses). Personas favour their highest stat's die; lane bots their lane's stat. The Wanderer's `visitAnvil` and `visitVillage` draw from the engine's seeded stream (`ctx.rng`), replacing its bed rule. Per colour the driver hones, then tempers, until a refusal; swaps are not used. A zero budget skips the anvil. Nightly persona numbers move because the personas now spend their shillings at the anvil.

- **135.9 (SM2j) defaults.** `--shillings` takes any positive number and rounds each rise in the purse (a spend is left alone). `--boss-level` re-registers the start map's boss pool for the run and puts it back after, since the pool lookup itself is private to its module and cannot be wrapped. `--no-guard` subtracts the guard band from each ranking, so only guard cards in a hit turn move. `--no-relic-stats` without a `--start-relic` is refused. `--post` with any tuning flag, or with a policy list, exits non-zero before a run is played.

- **135.10 (SM2k) defaults.** A boss fight is one with no way out (the fight seam's `isBoss`); `bossDamagePct` is the share of its VITAE gone when the run's last such fight ended, to one decimal, null if never met and left out of the average. `--json` now prints `{ runs, table }` instead of the bare runs array. A stuck run counts as not cleared and ends where it stuck in the table. The table also prints with `--post`.

- **139.1 (EQ4a) defaults.** The shipped `BLACKSMITH_WITNESS_VARIANTS` is `[]`; the village anvil and the debug trigger still pass it, and the Blacksmith screen already hides its swap section when `vm.swaps` is empty. The swap-path tests use a local fixture variant (heart, 1 BOON / 3 MANA). The legacy-save test (A2) puts the old `specialConviction: 3` key on the body rail (the test card is body-coloured) and loads it through `migrate`; a special still pays `SPECIAL_CONVICTION_DEFAULT` from the worn grey sword. `docs/keyword-atlas.md` and `docs/combat.md` already say the equipped gear sets the amount, so they are unchanged.

- **156.6 (TY1f) defaults, taken under the loop.** Five palettes plus "now": Night of the Hours (Limbourg), Apocalypse Woodcut (Durer), Scrovegni Green Earth (Giotto), Isenheim Night (Grunewald), Purple Vellum, Silver Ink (Rossano Gospels). All dark-ground: the world plates are graded toward the void and a light ground would fail the art and the overlay text. The ThemeSpecs live in `plan/ballots/colours.md` only; no theme was added to `theme/palette.ts`, so Settings and the default are unchanged. The shots came from a throwaway local patch of `THEME_SPECS` with `__AXM_THEME__` set per context; the patch was reverted before the commit. The kit pieces are art and stay as drawn in every shot; each palette's Brass line says its treatment, and P-02 takes the T pick on it. 156.7 reads the verdict, pastes the winner into `THEME_SPECS` from `colours.md` and tightens the accent.

- **152.4 (UK1d) defaults, taken under the loop.** `CombatSummaryModal` (P-01, P-02) and `CombatRewardsOverlay` (P-03, P-04) gate each vellum style on `lookOf('<place>') === 'vellum'`, so a one-line table edit restores today's code. The inks are `HUE` constants read through `spoils-ink.ts`: the body ink, oxblood for what was gold or amber, and two new outcome inks, `vellumVictory` and `vellumMercy`, darkened from `boonGreen` and `tickPurple`. `spoils-ink.test.ts` measures each ink against `vellumShadow`, the darkest parchment tone, a pure function over constants. The vellum stylesheet raises the small faces (row, totals, sub-line, rarity word and button note) by one to two points; none is smaller than today's. The rarity word on a tile is inked in the body ink, since the frame still carries the rarity hue.
- **Left on today's code.** The upgrade sheet (`CardUpgradePicker`, shared and dark) and the tap-to-inspect preview panel are not in the Spoils' two places, so they keep the dark panel; the offer overlay's backdrop padding drops from 12 to 2 on vellum, and the vellum panel pads 40pt a side (the art's 42pt ornament band) with the offer faces narrowed to 80pt (90pt tiles, 270pt in all) so three clear the border at 360 (`VELLUM_*` in `spoils-ink.ts`, pinned in `spoils-ink.test.ts`). UPGRADE INSTEAD, an elite-only button on the same panel, wears the vellum plate with the other two.
- **`hue.ts` and the spec's oxblood.** `vellumOxblood` is `#6e1a10`, as in 152.2's branch, not the spec's `#7a1f14`, which measures 4.35:1 on the darkest parchment. The spec's Design paragraph still names `#7a1f14` and needs one amendment.

- **153.4 (UX1d) defaults, taken under the loop.** The app never printed "A FOE RISES" itself (that was the kit mixer's mock); the reveal's kicker line was the eyebrow above the portrait ("⚔ A FOE BARS THE WAY", and its elite and boss forms). All three tiers lose it: `RevealFrameVM.eyebrow` and the three `REVEAL_EYEBROW_*` copies are deleted, and the tier still reads off the portrait's frame and the boss's held title card. With the marks gone, the dock's `ledger` gloss term (`BOARD_GLOSSARY.ledger`, `BoardGlossLive.ledger`) and `ledgerA11y` had no reader and went too. `LedgerMark` itself stays in `components/hazard/glyphs.tsx`: the hazard board, its overlays and the puzzle outcome panel still draw it. `DOCK_LEDGER_MARK` is deleted. `CombatViewModel.ledger` stays (presenter data, also compared by the paid-column test). The new geometry: END 88 x 56 (was 116 x 56), the dock row 66 (was END's 56), so the dock's minimum at a 34pt inset is 116 (was 106); the cells centre in the taller row and keep their order. 66 is the most the row can grow while a five-rune signature column still fits above the tray at 375x667 (the sig-column pins); the tray top at 812 moves from 453 to 443.

- **154.6 (UK2f) defaults, taken under the loop.** `QuestStepVM` lost its `rewards` lines, and `QUEST_REWARDS_HEAD` and `questProgressLine` were deleted, so nothing on the panel can name the pay again by accident. The objective counter now reads `questCounterText`, so it shows the short "2/3" form and is empty for a single-step objective; the screen skips the counter when it is empty. The rewards themselves are unchanged and still paid on turn-in (the presenter test reads them from the step). The PAID ledger shown after a turn-in is untouched. `questRewardLine` stays exported for its own test and has no screen reader now.

- **155.4 (DR1d) defaults, taken under the loop.** `DeckRunVM` gains `{ kind: 'keyword'; word; keyword; gloss; minor }`; `runsFor` in `deck.engine.ts` splits each line on UPPERCASE words `keywordsInText` finds, the card's own `keywords[]` entry first (keeping `minor`), then `keywordGloss`. `TooltipKind` gains `card-keyword` (id is the registry name, resolved by `keywordGloss`). `show()` takes `pinned`, which skips the 6 s timer; a hold on a word whose timed tooltip is already up pins it instead of closing it. `TooltipTarget` takes `pinOnLongPress`. The keyword is a nested Text with onPress and onLongPress (accessibilityRole link), and its gloss is anchored to the line block, since a nested Text cannot be measured on native. The tooltip body is the registry gloss; the card-own `minor` note shows in the a11y hint and in the dimmer ink, not in the tooltip. The Deck screen already drew no `CardKeywordLedger` after 155.1; a test now pins it.

- **157.2 (EN3b) defaults, taken under the loop.** The Design table was built unchanged (T's Q2 answer): 14 normal nodes, the `bw-w5` pair is Wreckmaster or Tide-Gate, the sea keep boss is `saint-beneath` at `BW_DOOR_LEVEL` 1 (Q5: live VITAE stays 129, no number moved). `ACT1_POOL` is the six normals on all seven maps. Float-Eye, Green Jelly and Death Beholder stay staged by the later Act 1 maps' tables, so `roster-health` pins seven orphans (Gallows Crow, Crane-Hook, Lamprey-Knot, Curfew-Ringer, Wreck-Picker, Smokehouse Gutter, Toll-Keeper), not ten. The Toll-Keeper's toll and DANGER walk was kept as its own test off the node tables. Reports `chapter1-enemies.md` (200 runs, seed 1) and `arena-separation.md` regenerated at de0628add. `DebugTriggerEncounter`'s COMBAT button now stages the lowest of the pool (Quay-Crab, level 3, was Float-Eye level 1); its test derives the level from the pool.

- **157.2 review park.** `lane-pacing.cli.ts` measures the pre-recast trio (Float-Eye, Green Jelly, Death Beholder) at three player levels; its L1 Breakwater row no longer describes the live Breakwater. Its header now says so. Whether to recalibrate it now or in T's Breakwater re-tune (Nov 17) is T's call.

- **162.6 (MV1f) defaults.** `BW_DOOR_LEVEL` is 8. The door fight now pays level-8 XP, so a full clear meets the later doors at levels 19, 20 and 22 (was 15, 17 and 20) and ends at 23 (was 21); `act1-progression.test` and `combat.measured-truth.test` pin the new levels. `act1-progression.test` staged the Death Beholder at every door, bw-k2 included; at level 8 that placeholder is unwinnable, so the test now stages the door's own boss (the Saint on `bw-`, the Beholder elsewhere), as the CLI already did. Win rates and arrival level are in the PR body; nothing was retuned.

Defaults taken: both the legend and the gesture line leave the map frame (T's answer to confirm #1); RECENTRE stays bottom-right inside the frame. The viewport now tracks every layout, and the re-frame closures take the pane as an argument so a relayout never frames against a stale pane. No WILDS panned-foot verify:visual baseline was added: the harness has no map route (its exploration shot is the arrival cutscene) and the local renderer drifts every baseline.

- 112.2 was built inline by its pilot worker (no Agent tool in that harness). Defaults it took under the pilot:
  - The map ink is drawn by a root host (`MapInkHost`, beside `ToastHost`), not inside the exploration screen, so it covers the tab bar too; the screen only starts it.
  - The fight route reads a one-shot handoff (`isMapInkHandoff`) in its options to open with `animation: 'none'`; the fight panel lifts the map ink on mount, and a covered spread clears itself after 2.5 s if no fight screen comes.
  - The curtain recedes downward with a feathered lip and a thin bone sheen on its edge (ink colour unchanged, decision 10); hold trimmed 250 to 200 ms so confirm-to-settled stays near two seconds.
  - With no host mounted (a test rendering the screen alone) a fight walk resolves on confirm, as before.

Defaults taken: rules only, no per-keyword list (open question 1's default); the button sits in its own RULES section above FEEDBACK, with a short brass divider, so the divider count in the Settings test rose by one.

- **99.6 defaults.** The guard reads advance widths from the shipped `@expo-google-fonts` TTFs and compares each estimate with the mean advance of its glyph class. It found five sites still short of the faces they now use (Uncial Antiqua capitals run about 0.78 em against 0.40 and 0.43; Rosarivo lowercase 0.53 against 0.41; Rosarivo space 0.31 against 0.24), parked on the test's STALE list rather than changed, since remeasuring moves layout and needs a screenshot. The list only shrinks: the test fails once a listed site covers its face. `tabs.engine.ts` no longer holds an estimate. Remeasuring the five sites is a follow-up for a plot.

- **163.1 (TK1a), built inline under the pilot (no Agent tool in the worker's harness).** `isAllowed(request, env, route)` in `backend/src/auth.ts`: the owner token opens everything; `PUZZLE_TESTER_TOKEN` opens only a POST to a route with `tester: true` (the five `ROUTES` entries the app posts to, and `PLAY_RUN_END_ROUTE`). Reports (`REPORTS_ROUTE`) and the ballot route stay owner-only. Both comparisons use the existing constant-time `isAuthorized`; an empty or unset tester secret opens nothing.
- **Defaults taken under the loop.** `ROUTES`, `PLAY_RUN_END_ROUTE` and `REPORTS_ROUTE` are exported from `backend/src/index.ts` so `backend/test/tester-token.test.ts` walks them; the test's own list of the six app paths is written out by hand, so `tester: true` on any other route turns it red (shown with the ballot route: 2 tests red). The deploy's tester step always runs and skips in the shell (`exit 0`) when the repo secret is empty, since a step `if:` cannot read a secret; `scripts/backend-deploy.test.mjs` pins it. 163.2 (the rotation) sets the repo secret, after which the next deploy sets the Worker secret.

Defaults taken: `preview-build`'s puzzle API step also ran only for non-production profiles; its `if` is now `!= 'beta'` so a production dispatch bakes the same values as preview (A8). With `platform: all` that also bakes the tester token into the iOS production build.

T's read of the human-versus-sim comparison (113's A17) stays unchecked: spec 166 took it as 166.2 (A3), attended and Held, so T can take it in any session. This close retires spec 113, which keeps its acceptance line in git. Its lasting rules are pinned by backend/test/play-log-source.test.ts (the human, sim and harness stamps) and the preview profile in axiomancer-mobile/eas.json; its Follow-ups section goes to plan/CANDIDATES.md at settle.

T confirmed the Merciful trial-set check (A12) on the APK on 2026-11-09: his word in the session, no replay and no screenshot (spec 166 Decisions). Spec 115 had no other chunk and no open acceptance, so this close retires it. Its lasting rules are pinned by merciful.engine.test.ts and merciful-quest-relics.engine.test.ts (the lane's rules, the two quest relics and their no-mercy caveat); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T confirmed the Defender trial-set check (A11) on the APK on 2026-11-09: his word in the session, no replay and no screenshot (spec 166 Decisions). Spec 117 had no other chunk and no open acceptance, so this close retires it. Its lasting rules are pinned by defender.engine.test.ts and defender-verbs.engine.test.ts (THORNS, REFLECT and the discard cost); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T confirmed the Elementalist trial-set check (A8) on the APK on 2026-11-09: his word in the session, no replay and no screenshot (spec 166 Decisions). Spec 118 had no other chunk and no open acceptance, so this close retires it. Its lasting rules are pinned by elementalist.engine.test.ts and weather.engine.test.ts (the weather rules); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T's watched run of the Android smoke test (125's A8) stays unchecked: spec 166 took it as 166.4 (A5), attended and Held, so T can take it in any session. This close retires spec 125, which keeps its acceptance line in git. Its lasting rules are pinned by scripts/android-smoke.test.mjs and recorded in docs/reports/android-smoke.md (the workflow, which stays attended); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T's proof of the vault's conflict test (126's A11) stays unchecked: spec 166 took it as 166.5 (A6), attended and Held, so T can take it in any session. This close retires spec 126, which keeps its acceptance line in git. Its lasting rules are in docs/vault.md (the vault is a separate repo, its working copy ignored inside Miserere); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T's check of the play log rows (128's A11) stays unchecked: spec 166 took it as 166.3 (A4), attended and Held, so T can take it in any session. This close retires spec 128, which keeps its acceptance line in git. Its lasting rules are pinned by backend/test/play-log.test.ts (caps, whitelist, 413 on a big fight) and axiomancer-mobile/lib/__tests__/playLog.test.ts (the switch and the stamps); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T's look at the feature map (130's A10) stays unchecked: spec 166 took it as 166.6 (A7), attended and Held, so T can take it in any session. This close retires spec 130, which keeps its acceptance line in git. Its lasting rules are pinned by scripts/feature-map.test.mjs (the generated notes and canvases); its Follow-ups section goes to plan/CANDIDATES.md at settle.

Wrote the eight last-chunk closes (115.5, 117.6, 118.4 confirmed by T on the APK on 2026-11-09; 113.9, 125.8, 126.4, 128.7 and 130.4 moved to 166.2, 166.4, 166.5, 166.3 and 166.6), each with an `absorb:` naming the tests or files that pin the spec's rules. `plan/deadlines.md`: the Dec 23 Item's Rows and the W5 line name CK1d in place of LG1h; the Unscheduled lines for the seven closed aliases (and the shipped SR1a) are gone, and CK1d's own line goes because the Item now names it.

Defaults taken: no `## Decisions` entries on the eight closes, because each spec's rules already sit in a named test or file; the Held lines for the eight chunks leave with their specs (settle's retire step drops a retired spec's lane lines).

The Rules Glossary now reads `allRegistryKeywords()` (42 entries at 360 wide,
scrolling to the last), so a keyword added to the registry appears with no
edit in `settings.engine.ts`. `RULES_GLOSSARY_KEYWORDS` is gone. The sheet
already scrolled; `RulesGlossarySheet.tsx` is unchanged.

Defaults taken: sort by upper-cased term with a plain code-unit comparison (not
`localeCompare`), so the order is the same on every device.

`npm run sim:report -- --build <sha>` reads `run-summary`, `run-ends`, `run-pacing`
and `coverage` (source `sim`, that build) from the Worker plus `chapter1Content()`,
writes `docs/reports/sim/latest.md` (stamp, then run health, pacing, how hard
Chapter 1 is, coverage, since the last report; no cards) and appends one
`history.jsonl` line. Everything is computed before the first write, so a refused
read, a content failure or a missing URL or token exits non-zero and writes nothing.
The `report` job in `sim-runs.yml` (`needs: sim`, `if: always()`, the schedule and a
dispatch at `main`) runs it at the batch's sha and commits through `measured-truth`'s
push path. Pinned by `scripts/sim-report.test.mjs` over a mocked Worker.

The live proof (a dispatched `sim-runs` at `main` committing the report) is T's, after
merge: `gh workflow run sim-runs.yml --ref main`.

Defaults taken:

- The batch's breaks reach the report job as an `sim-breaks` artifact (3 days) from the
  sim job; a missing artifact is a night with no breaks listed.
- A break's issue cell reads new (created that day), already open, reopened (the
  issue's `state_reason`) or closed; a failed issue lookup drops the links and keeps
  the report.
- A region's level and VITAE are the player after resolving its last node on average
  (the node with the highest nodes-resolved-before); its nodes resolved, rests and
  withdrawals are per run.
- A persona's `breaks` count is every break line of the night, the list is one row per key.
- The report lists every sim policy in the build's `run-summary`, the four personas first.

- A build posts when the puzzle API URL and token are baked in; the dev menu's play-log switch applies only where DEV TOOLS are on.
- `preview-build` bakes the production values for `platform: android` only and refuses `all` with `production` before the verify gate.
- Defaults taken: no consent screen (T, 2026-11-09); dev-tools.md edited only on the posting lines and the lines on which profiles the workflow skips.

`EquipmentDetailModal` skips the flavor line when the view-model carries an effect block; a relic or effectless gear keeps
it. `flavor` stays the item description in the view-model, because the item-reward screen prints only `flavor` (it has
no effect block) and would otherwise show a found weapon with no text at all. Presenter, modal and item-reward screen
tests pin the weapon, armor, relic and effectless cases. Before and after shots at 360 wide were taken from the web export and sent to T in
session (the proxy refuses uploads).

- Defaults taken: the settled view retires the spec an absorbing close empties (A5), `plan-check` skips a spec the view retired; the hold hint names `absorb:` only for a close without one; `followUpsRow` shifts every `#` line (fenced too) and indents a body line shaped like a row field.
- Found on the dry run: `followUps` took a spec title that says "Follow-ups" (this spec's own) as a section and would have carried the whole spec to CANDIDATES; level-1 headings are skipped now, with a test.
- Also paid (#1562): the run-log test with dev tools off and the URL and token baked in; `HazardPuzzlePost` now shows the poster still has its config with dev tools off; stale comments and docs (`dev-tools.md`, `DebugPlayLogSwitch.tsx`, `usePostEndedPuzzleAttempts.ts`, `puzzleAttempts.ts`).
- Also paid (#1561): the `sim-runs.yml` report job also needs `github.ref_name == 'main'`; `sim-report.test.mjs` pins the whole `if:`, the sha output, the `sim-breaks` artifact on both ends and the `resolve_report` handler, and a closed-issue break link.
- Left as notes, not fixed (design calls): the nexus-loop concurrency group the report job joins, and any dispatch counting as a night.

Built inline (the run's worker is the builder). Defaults: cut-outs resized to
640 px longest edge and WebP q44 (alpha q80) per the ingest recipe; table is
`assets/images/keepers/index.ts` (`KEEPER_PORTRAITS`, `keeperPortrait(role)`).

Built inline (the run's worker is the builder). The hub is `app/village/index.tsx`;
the counters are `/village/rest` and `/village/shop` (`app/village/rest.tsx`,
`shop.tsx`) on a shared keeper frame, `components/village/VillageCounterFrame.tsx`.
Defaults: the paid rest is a keeper screen, not the campfire (the spec's A5 as T
confirmed it, over the brief's older wording); the host speaks the village's own
description when the event carries one, else a `[content]` placeholder; the
merchants' voices sit under the hub's counters; the BLACKSMITH button keeps
testID `village-anvil` and no price on its plate (the price is read aloud);
the reusable brass action is `components/experience/BrassButton.tsx` on the new
look-table place V-01. 168.4 redraws `app/village/shop.tsx` in place.

- Defaults taken: the forge's intro phase is stepped past in the store (`beginBlacksmithAction` calls the engine's `beginBlacksmith`), so the engine and its tests are unchanged; the smith's line is a `[content]` placeholder in `blacksmith.copy.ts`; a fourth WILD tab keeps the wild die reachable; the brass plate is a local `components/blacksmith/BrassPlate.tsx` (a later cleanup can merge it with the village hub's plate); `blacksmith-intro` is gone from the fixture gallery.
- The net draws six faces (one up, three across, two below the middle) as in ballot shot B-02b.

Defaults: the shop row wraps (flexWrap) so five 104 pt cards fit 375 pt until 168.4 replaces the screen. The sim's economy reading at five cards is a follow-up, not part of this chunk.

The lane-line edit this close carried (dropping `needs 168.2` from 168.4's line) is gone: 168.4 has closed, and settle drops its whole lane entry, so the edit had nothing left to match.

- Defaults taken: the carousel is a stage with a pan responder (swipe) and two tappable neighbours (web and accessibility), not a paging ScrollView, so one tree serves web and native and the test renderer can step it by tapping a neighbour; the CARDS / GEAR toggle is one two-half button that flips sides, each side keeps its own position, and it is absent when the village has no gear; REMOVE A CARD moved beside the shopkeeper through a new `keeperExtra` slot on `VillageCounterFrame`; a sold ware reads SOLD on the brass plate, a refused one dims it and names the engine's reason under it.
- Test ids moved with the redraw: only the card or piece in the middle has `village-card-<id>` / `village-equipment-<id>`; the price now rides the plate's detail line (`-price`), so it reads `6 SHILLINGS` (no `BUY ·`) and SOLD is the plate label.
- A swipe is not exercised in jest (the renderer sends no touches); the neighbour tap calls the same step.

- Default taken ([T to confirm #1]): every open Item naming a merged `PR #N` fails, whatever its verb.
- The lint matches `PR #N` and `PRs #N, #M and #K` in the Item text; a bare `#N` names nothing. The merge is found in `git log --format=%s` of `origin/main`, else `HEAD`; this session's checkout is shallow, so the #1409 case was shown with its real merge subject added by hand.

Defaults: the personas play as they do today (open question 1). The arrival and money numbers ride a run ledger file (`sim:run --ledger`, uploaded beside the breaks file) to `sim:report`, not the Worker. The regenerated report's ledger was played at the branch base, whose game code equals the Worker rows' build 2a77e8c8; the report prints both shas. The personas buy no shop card or gear and pay no removal, so those columns read 0.

Defaults: the boss is found from the map's `boss` board kind and its node's own pool (not typed), staged the way the live node stages it (`sourceAtTier` then `scaleEnemyToLevel`), and printed once at its node's level (L8) against the four lanes at player levels 8 and 10. Regenerated at 100 runs, seed 1; a few non-boss cells moved by a tenth of a point from code changes since the last stamp.

Defaults: [T to confirm #1] took the stated default, a shut way keeps the picture and scene line, shows the shut line in the question's place and MOVE disabled above STAY. Look place T-02 now wears the brass plate (T-01 stays normal, id kept). Test ids renamed travel-yes/travel-no to travel-move/travel-stay (act1-walk-e2e updated). The baselines were rendered locally on Linux Chromium; CI re-stamps them.

- Defaults taken: the stand-in images the ballot names (Prophet, Guard A, Sword Master A) live in the Potential Assets store, which the build sandbox does not hold. The lighthouse keeper uses the Hermit (a copy of `keepers/host.webp`, as the spec wants); the other three are copies of the portraits the nodes already named. Recorded in `assets/images/givers/provenance.json`. T swaps each in the one table.
- `eyebrow` and `questStepEyebrow` stay on the VM until 173.2 stops reading them.

Defaults: the tap starts the fight straight onto the board (T confirmed). RevealGround gained a thin black side fade (8 percent each side) so the ground has no hard left or right edge on a wide window; the fight baseline was re-stamped for it. Elite and boss verify:visual routes enter through new fixtures `wanderer-bw-elite-arrive` (bw-w5) and `wanderer-bw-boss-arrive` (bw-k2).

Left for later: "LEVEL " and " VITAE" are still literals in CombatEncounterPanel (moving them to reveal.copy.ts would make a content PR); buildRevealVM is not memoised.

Defaults: `applyHazardOutcome` returns a `FightPaid` record (`state/presenters/fight-end.engine.ts`) and the panel keeps it in place of `shillingsPaid`; the summary still opens after a win (its removal is FE1b, call #3). The paid-line labels and the "LEVEL n" / "k XP to level n+1" lines print as the settled shot prints them, not as `[content]`. A level reached exactly ends the bar on a fresh, empty step (fillMs 0); XP withheld is one still step. The VM carries no headline: FE1b reads the engine summary's. `combat-round-e2e.mjs` now shoots `<mode>-seed-<n>-victory` when the offer opens.

A1's driven half is not met: `combat-round-e2e.mjs` with `PRESET=l30` (seeds 8 and 16, 40 and 59 rounds) never wins (the Quay-Crab stands at 98/108 at the cap), so no driven victory shot exists; the harness now shoots `<mode>-seed-<n>-victory` when an offer opens, for FE1b or a stronger preset to fill.

- Defaults taken (standing: every open call in spec 176 takes its stated default): #1 house look only, #2 the defeat panel names its cause.
- `buildCombatSummary` now carries `defeatCause` ('vitae' | 'turn-limit') on a defeat, read from the final player VITAE; the two lines are `[content]` placeholders in `combat-summary.copy.ts`.
- Game Over's button is a new look place `G-02` (brass) so G-01 stays the death return's vellum button until 176.3 moves it; the defeat panel wears the dark ground and `BrassButton` for defeats only (wins and spares wait for 176.2).
- A dev-only `/devdefeat` route feeds the new `defeat-panel` verify:visual route; the `defeat-panel` and `game-over` baselines are approved by the visual job (no browser in the build worktree).

Defaults: T unheld this chunk (2026-11-11) and asked for a TEMP stand-in. The bridge entry (`bw-b2`) now draws Rousseau's Pont de Batignies in the Forest of Compiegne (Commons, public domain, via `scripts/acquire-art.mjs`, key `bridge`), replacing the Charcoal Wood arena copy; provenance and the table comment mark it temporary. T will still replace it with their own image, and the deadline Item "Find the bridge travel image" stays T's act (not ticked). The far-bank travel baseline was not re-rendered on this Windows box; CI re-stamps it (`_visual-restamp`).

- Defaults taken: the `cw-6` fixture is `apprentice-cw-cache` (the cave cache with T's lines); the card is drawn in `CombatCardFace` at 170 wide; the existing chest picture has a near-opaque black ground, so it shows a dark box over the region plate (T's art, not re-keyed here).
- `cache.png`, `cache-goods.png` and `cache-card.png` baselines are new routes: CI's `_visual-restamp` stamps them (a Windows capture is advisory, never approved).

Defaults: the chapter name is the map region without its leading "The", uppercased (empty off the map); the purse is `player.currency`; the panel's line is empty while a fill runs, "LEVEL n" during the hold, the settled line after. The dev preview is `/devvictory` (no level) and `/devvictory?levelled=1`, drawn settled; routes `victory-plain` and `victory-levelled` in `smoke-screens.mjs` and `critique-drive.mjs`. `BrassButton` gained an optional `labelSize` so two plates side by side fit TAKE NOTHING at 360-390 pt. The "finish" mercy line no longer shows anywhere: the victory screen carries no ledger line. The Playwright walks (`combat-round-e2e`, `act1-walk-e2e`, `map-walk-e2e`, `feature-map-e2e`, `perf-web`) tap the victory screen's buttons; they were syntax-checked, not driven.

- Defaults taken: the calibration set and the five stops were copied from the stacked branch `claude/ballot-prs-consolidate-6ntsj1`, because `plan/ballots/` and the narrate skill are not on main yet (PR #1617 is open and #1619 merged into that branch, not main). No ballot file is touched here.

- Defaults taken: a `[content]` or `[NPC Content Needed]` literal is skipped by every rule (the arrival-lines placeholder template carried a `!` that tripped the exclamation rule once the file was listed). The Narrator's archaic ban is thee, thou, thy, thine, hath, doth; `ye` is not banned there. Narrator fields keep the semicolon, exclamation and retired-term rules.
- T raised the journal cap to 200 words (2026-11-12) so his saint beneath page, about 190 words, passes unchanged. Enemy journal `body` fields are in the Narrator table at `journal`; every shipped journal passes.
- The Narrator table lists the cutscene `lines` (panel 80 words, six panels a screen, sentence 40) but the existing cutscenes in `content.ts` are short; 177.9 redraws them.

Defaults taken (pilot worker, no questions asked):
- The before-scene is read after the spent check, so a spent node (a walk back, an old save's consumed node) plays no scene.
- A staged payload (`StateFixture.stagedEvent`) skips the scene slot: it stands in for the whole node.
- `_clearMapEventPoolRegistry()` also clears the scene table, so `registerMapEventContent()` replays both.
- The CLIs resolve again after a before-scene in code; their A4 proof is the reducer case in the SS1a e2e (the CLIs run no in-process route test).

Defaults taken (pilot worker, no questions asked):
- The sim driver (`sim/run-screens.ts`, `resolvePacedEvent`) calls `continueToNode` on a before-scene, so a scripted run reaches the node's own event instead of dropping it.
- A fight node walked in animate mode still plays its ink spread before the scene (the resolve is deferred to the ink's cover); the scene then opens over the covered map. Left as is: the ink belongs to the walk onto a fight, and the scene is that fight's first beat.
- The test registers its fixture scene and pool in the file's module registry (no registry clear), last-write-wins per test, as `quest-node-map.engine.test.ts` does.

Defaults taken: the emotional jobs are drafted for T to confirm (open question 4); the audit ran on today's palette (no colour pick); the village, blacksmith and item reward are out of scope.

The three worst screens, for 156.5: the hazard board, the fight with the hand open, the Satchel.

Defects seen outside scope, not fixed: relic name breaks mid-word on character select; hazard hand card names break mid-word and the CONFIRM disc covers the rightmost card; Spoils card text is cut off ("VULNERABL"); `components/experience/looks.ts` still marks C-02 (cutscene SKIP) `normal` though the screen shows a brass SKIP; the eyebrow role is set on whole sentences on Rest, Self and Ledger.

Defaults taken (pilot worker, no questions asked):
- The three arrivals are `CutscenePayload` constants now, not pools; a `NODE_SCENES` table in `content.ts` lists each map's start-node scene and `registerMapEventContent()` walks it after the pool loops. Their start nodes have no pool, so the scene is followed by an empty waypoint (`none`).
- The map e2e tests compute each node's kind past its scene (`ownEvent`), so the kind tallies count the start node as `none` and the Lantern Deep keeps only its two sealed-door cutscenes.
- `ld-15` and `ld-18` are untouched.

Defaults taken: a quest node's one `description` field (the giver line) takes the ledger's Given line (C-02, C-03) at the camp and the lighthouse, and C-04's turn-in line at the bridge, the only line that node speaks. Turn-in lines C-01 to C-03 and reward lines W-03 to W-06 have no field and stay in the ledger. The four objective descriptions and the keep gate's giver line (step 4 Given is not a line) keep their `[content]` placeholders.

Retro: clean.

Docs only: `NARRATOR.md` and the `/narrate` skill now say the Narrator is the
Keeper (first person allowed, "you", present tense), that a cast-sheet person
speaks inside his telling set off by a comma, that `[NPC Content Needed]`
stays only for a speaker with no cast entry, and that many pieces rotate
through the stops 1, 2, 1, 3, 1, 4, 1, 5. The withdrawn prologue is gone; a
child's death is named, never shown. Default taken: the build ran inline (a
docs edit of two files, no builder subagent). `scripts/check-prose.mjs` and its
test: no rule there contradicted the above, so neither changed.

Defaults taken (pilot worker, no questions asked; built inline, no builder subagent):
- T's rulings at the gate, recorded on the spec: #1 overridden by T (`bw-l2` a hazard, not the Brine-Widow fight), #2 the windmill keeps its scene then nothing, #4 the three scenes carry over.
- `bw-l2`'s puzzle is hand-pinned to curve rank 19 (`cand-cost-hard-06`, `BREAKWATER_PINNED_HAZARD_RANKS`), the middle third's free rank between `bw-t5` (18) and `bw-d4` (20): asking the curve rule for seven would move four of the six (ranks 11, 13, 14, 16, 17, 19, 20). The picks are derived from the curve at the pinned rank, so the drift test still covers it; a placeholder until T's hazard swap.
- The two new caches' descriptions are `[content]` placeholders; their pictures fall to the cache picture table's default (D185).
- The atlas's node kind stays the node's own kind (`none` for a start node whose only content is a scene).
- The dev SKIP EVENT now owes a start node's arrival when it has a pool or a scene (as the map presenter does), and a before-scene skip continues to the node's own event instead of dismissing it.

Tests only plus the narrate skill's last description sentence. Every landed string already matched the ledger, so no game string changed. Giver lines (`description` of bw-c2, bw-l5, bw-b1) left unpinned for 177.13.

- Defaults taken: the Breakwater's map description also became `[content] The Breakwater.` (the spec says the four maps); the shared Anvil village line and T's cave cache action lines stay (villages and action lines are 177.6's); a cutscene's `description` took the same placeholder as its `lines`.

Defaults taken: no price changed; the recounted floor (caches 44 + wages 252 = 296) makes the old "fourth and fifth cut approach a full act's income" reasoning false, so the comment says so and prices stay for T's tuning pass ([T to confirm #1]). The new pricing test reads two source files, so it is on the hermeticity IO allowlist.

PR body mutations: M1 register each scene as the node's own cutscene event instead of a slot; M2 `playBeforeScene` also consumes the node; M3 `playBeforeScene` skips `seenScenes`. Each new assertion fails under them.

Defaults taken: the reward lines W-03 to W-06 add no field; `bw-b1` waits on the `[content]` placeholder. Old saves are unsupported; `turnInLine` is authored and never saved. The turn-in line shows at stage `turn-in` and once the node's step is paid.

Defaults taken: ids H-01, F-01, S-01 with letters a to c, one tick per screen; stills are static HTML mocks on today's palette with a system serif (the fonts of record are not installed on the runner); the mock sources were not committed. The design direction already lives in docs/design-direction.md (156.1), so nothing else to absorb.

Defaults taken: a scene with no picture shows the picture of the nearest of the four with one (fewest roads on the Breakwater, the sea cave passage counted as a road, a tie to the first of windmill, chapel, watchtower, pass); a cutscene `description` is optional in the type, so none is written; `seenScenes` is still keyed by node id (no save change, old saves unsupported); the new `scripts/narrator-verdicts.test.mjs` is in the root `npm test` and 177.4 to 177.8 add their surfaces to it.

- Defaults taken: scroll cue is a foot fade with a chevron that shows while more column lies below and drops at the foot; the relic banner moved from over the card's foot into the column under the card.
- Retro: clean.

The mobile Stryker config computed its related-test set once from the two combat presenters, so a PR that mutated any other mobile file ran no test ("no test relates to these lines"). `mutation-pr.mjs` now passes the changed files in `EVAL_STRYKER_MUTATE` and the config reads it. Checked by hand: for `app/cutscene/index.tsx` the set now holds `cutscene-leaves-first.test.tsx`.

The line-96 survivor in the fixture builder is the `target.node !== undefined` operand, which is equivalent (a lookup on an undefined node finds no scene). The new per-node test kills the other mutants of that line.

Built inline, no builder subagent (one S chunk). Defaults taken:
- `retreatFromArrival` is a new engine function beside `answerUnsettledArrival`; `END_COMBAT` runs it for a flee outcome only (a defeat is still the death rule's to move), and the app's `answerArrivalAction` runs it for both the reveal's WITHDRAW and the prelude's FLEE. The reveal's WITHDRAW runs it twice (`fleeEncounter`, then `endCombat('flee')`): the second call finds `arrivedFrom` cleared and changes nothing, pinned by a test.
- `retryable` in the exploration view model is now reached only by a loaded old save; it was left alone.
- The hazard-free sim (`sim/run-fight.ts`) takes a road after a withdraw as before; from the previous node its next road may be the same fight again, which its once-per-node flee cap already bounds.
- The `withdraw-sub` style guard test (CRITIQUE pass 101) and its hermeticity-audit exemption are deleted with the line they guarded; `WITHDRAW_COST` left the prose lint's table.
- Visual baselines of the fight reveal (`combat-encounter.png`, `combat-elite.png`) change by the missing second line and are re-stamped by CI.

useRouter in the router shim now returns one frozen handle, so gates with `router` in their effect deps push their screen once. The mobile mutation run drops related tests that read a mutated file's source and narrows large related sets in PR mode. Three quest relic and scroll-cue mutants are pinned.

Defaults taken: `NARROW_OVER = 20`, PR mode only. Open question #1 and #2 are untouched; the log file lands with 180.1.

Defaults taken: a new test file `Enemy/e2e/enemy-descriptions.engine.test.ts` pins the six lines; the mercy-line drafts and the Death Beholder phase line keep their DRAFT comments.

The seven descriptions are word for word from rounds 3 and 4 of `plan/ballots/narrator-enemies.md`. The Tide-Gate's player-facing name is now The Half-Taken; its id, portrait key, slug, moves and TIDE are unchanged. Three chapter e2e tests (cave choir, lighthouse, keep causeway) pinned old descriptions inside `toMatchObject`; the description now lives only in `enemy-descriptions.engine.test.ts`, which covers all thirteen. Two mobile tests that assert or fixture the name were updated. The three DRAFT mercy-line blocks and the Death Beholder's DRAFT phase line are untouched.

Four of the five points were wrong in the doc and are corrected against the code: the lethal hazard (a first fatal crossing returns the player, one while dying resets the run), the foe roster (23 foes, every one but the Death Beholder carries enemy words, 11 `ENEMY_KEYWORDS`), the Breakwater questline (four steps from `breakwater-chapter.questline.ts`, 40 XP each) and the scenes (22, played from node slots). The hazard count (seven) already agreed. The spec's "thirteen foes" was the audit's count; the doc follows the code. The relic-source lines (Brooch, Belt) were left for 183.1.

Outside scope, unfixed: the `ACT1_POOL` comment in `axiomancer-mechanics/src/Enemy/enemy.library.ts` says six named normals and seventeen foes; the pool holds five and the library 23.

Defaults taken: a Held chunk is "named" when an Item's Rows lists its id or alias; an act's name is the chunk line up to its first ` · `; a Held chunk whose needs are open counts as waiting on the loop.

Defaults taken: the log lives in `docs/reports/ci-screens.md`; a flapping route is logged and named in the comment, and CI still re-stamps it. The recorder runs from the base branch's copy inside the re-stamp job, so it does nothing until this merges. A load-failed-only run, or a mutation comment on a PR with no re-stamp, is not recorded until someone runs the recorder by hand.

`selectChapterCompleteSummary(state)` in `axiomancer-mobile/state/presenters/chapter-complete.engine.ts` returns ordered rows (`level`, `vitae`, `nodes`, `fights`, `quests`, `shillings`, `deck`, `relics`), each `{ id, label, value, count, of? }`; the labels and the screen strings 182.2 needs are in `chapter-complete.copy.ts`. A stat the state lacks has no row.

Defaults (heads down; T confirmed the stat list 2026-11-22): the state counts neither deaths nor foes spared, so neither has a row. Fights won is the codex's `defeatedEnemies` length (each distinct foe once). Nodes resolved is a bare count. Quest steps read "n / 4" over the Breakwater questline only.

T (2026-11-22, on the screenshot): the last row is RELICS ACQUIRED, the chapter's relics the player carries or wears (each once) out of every relic `chapter1Content` grants; a relic from outside the chapter does not count.

`chapterHazards` lists one entry per Breakwater hazard node, its id the puzzle candidate id that `claimHazardPuzzleAction` logs (`BREAKWATER_HAZARD_PUZZLES`), and throws when a hazard node has no entry. Other maps still list `HAZARD_LIBRARY`. No change to `scripts/sim-report.mjs` or the Worker's `reports.ts` (the universe's shape is unchanged); `sim-report.test.mjs` pins `| hazards | 7 | 5 | 71% |` on a fixture.

The three relics are `relicSource: 'elite'`; the elite pool holds seven. `orphanItems` in `World/roster-health.ts` now counts an elite-source relic as granted when a registered elite fight can drop it (`eliteDropIds`: an elite with no drop list draws from all of them; the tier follows the game's rule, payload tier else the foe's registry tier, #1701), so Crimson Circlet, the Elementalist's Signet, Thornback Signet and the Suppliant's Ring lose their orphan pins too. The pins left are the Carapace Belt, Brimming Locket and Penitent's Brooch.

T (2026-11-22): those three go into the spare reward pool, dropping 5% from a spared normal foe and 15% from a spared elite. That is new work for `/plot`, not this chunk.

Outside scope, unfixed: the test title "no live relic is elite-only yet" in `elite-relic-drop.engine.test.ts` is stale (its assertion holds).

`takeTravelAction` on the crossing out of `STARTING_MAP` only sets the transient `travel.chapterComplete`; it records nothing and does not move the world, toast or save. `TravelGate` replaces `/travel` with `/chapter-complete` once; `CONTINUE` (`actions.continueChapter`) records the node, fires `recordRunClosed(..., 'chapter-clear')`, moves the world into the Charcoal Wood and saves, so a reload on the screen records nothing twice (#1702). A save reopened on the screen stands on the far bank with the crossing still to take. The cave shortcut and later crossings open no screen. The sim's run driver and `skip-event` call `continueChapter()` after the held crossing, so the sim still ends at `chapter-clear`.

Defaults (heads down): CONTINUE walks on (T, 2026-11-22). The new smoke route's baseline PNG is CI's own capture (the renderer of record). The screenshot is 390 px wide (the smoke size); rows cap at 340 px, so 375 does not clip.

The first five fights of a fresh run now take a median of 26 foe turns over wanderer seeds 1 to 100 (p25/p75 24/28), down from 32 (30/35). The run driver played the runs; the harness was a throwaway, not committed.

Defaults taken (heads down, T accepted both calls at the plot's merge): early multiplier 1.5, last early level 3. `ENCOUNTER_ENEMY_HP_MULTIPLIER` is kept as the base value and `encounterEnemyHpMultiplier(level)` added beside it in `axiomancer-mobile/state/actions.ts`. `sim/run-driver.test.ts`'s boss-damage test raised its boss to level 50: the lighter opening lets the merciful seed-1 run clear a level-30 boss.

Left as they are: `docs/reports/chapter1-enemies.md` (a generated report, re-recorded by its own run) and `lane-pacing.cli.ts`'s level 1 and 3 rows, which still play at the base x2 unless `--hp=1.5` is passed (the spec keeps the CLIs on the base value).

- The filing runs in `pr-resolve.yml`'s `scan` job on the push to main a merge makes, not in the `merge` job the spec names: that job only arms GitHub auto-merge, so the PR is not merged yet when it runs.

- Defaults taken heads down (190.1): a kept line is `kept-edited` when its note has a `*` or its Approved text differs from the drafted card; the split key is the slot id alone (sha256, under 30 of 100 held out), so a slot stays on one side across rounds; the voice ledger's round 1 maps to `narrator-voice-2026-11-08` by date, and the unchosen cards of its two locked slots count as cut (4 pairs); the quest reward lines and the Saint Beneath's entry in `narrator-chapter1.md` are left out because T delegated them unread. Counts on this commit: 109 records, 19 pairs (13 train, 6 held out).

- Defaults taken heads down (190.2): a pair counts as agreed only when the judge picks T's keep in both A/B orders; T's keep is the drafted text, not T's edited text; agreement on all 19 pairs is printed beside the held-out gate as information (the judge is never tuned, so it cannot leak); `--dry-run` writes nothing. Result on this commit (`docs/reports/skill-tune/narrate-judge.md`): held out 2 of 6 agreed (33%), 3 order-inconsistent; all pairs 6 of 19 (32%), 11 order-inconsistent; not measurable (6 held-out pairs against a floor of 20, and the agreement is below chance). The lint passes 17 of 19 of T's keeps and all 19 cuts, so it does not separate them. 38 Sonnet calls.

- Defaults taken heads down (190.3): the round uses the first pair of each slot (10 train slots, 5 held out) to fit the 100-call cap; a draft scores when it passes the lint and T's kept line does not win both A/B orders (one order on train slots, by a hash of the slot id); each candidate is one edit to the in-memory learned section and only the best can be kept; drafts are held in memory, never written. Result (`docs/reports/skill-tune/engine-trial.md`, Node engine): held out 60% before and after, 3 edits proposed (each scored 80%, one slot better), 0 kept because the judge is not measurable, 81 Sonnet calls, 681 s.

- Defaults taken heads down (190.4): the venv, the GitHub clone, the run and every draft stay in the session scratchpad; a `claude` shim first on PATH counts every call, refuses past 100 and forces Sonnet; the draft task is a rewrite of T's cut line (the pairs carry no separate brief), scored when it passes the lint and the judge picks it in at least one A/B order; 1 epoch, 1 step, at most 3 edits; 2 of the 100 calls went on smoke tests. Result (`docs/reports/skill-tune/engine-trial.md`, SkillOpt package): held out 5 of 6 before and after, 3 edits proposed, 0 kept (a tie is not strictly higher), 79 calls for the round, 250 s. A defect gave the two pairs of a two-cut slot one id during the run (fixed in the adapter after it; a clean rerun needs about 79 calls). The two engines' scores are not on one scale; the report's side-by-side says why.

- Defaults taken heads down (191.1): any slot note makes a keep `edited` (only T can say whether it changes the card; a note of "None" is no note); a `CUT slot` line is its own value, `cut`, with no keep; Merciful P-06's MERGE keeps P-06a with P-06c as `alsoKept`; the pitch is the ballot page's slot role, the sub-lane its tab; Blood Price's page has no ballot id, so the family name stands in; Globals read `trig` and `body` as FREE and `paidDelta` as PAID. Blood Price's eight purple "d" drafts are not on its ballot page (their text is in sandbox commit 7ae374fad), so those eight kept slots carry `keptOffPage` and a judge must skip them. Counts on this commit: 120 slots; clean keeps 30, 9, 11 and 18 (Blood Price, Elementalist, Defender, Merciful), edited 0, 20, 18 and 10.
- The README edit drops the "needs" clauses from spec 191's Asap lane entries before a close can trip them (footgun `lane-prose-needs`).

- Defaults taken heads down (191.2): `docs/lane-creator-drafting.md` is titled "Learned from T's picks" and holds only its header and "None has been adopted yet."; step 3 in `docs/lane-creator.md` and `.claude/commands/lane-creator.md` each gained one added sentence naming it, with no rule moved or reworded.

- `fightsWornUnknown` (192.2, A3) reads `signatures_json IS NULL`, but migration 0005 made the column `NOT NULL DEFAULT '[]'`, so a pre-0005 fight reads `'[]'` and looks like "wore none"; the figure is always 0 on the live D1. Fixing E3 needs a migration or another marker; spec 192's wording assumes a null that cannot occur. (found by the 192.2 builder, 2026-12-01)

- Defaults taken (191.3): one judge call per judged slot under the 100-call cap, so each family gets an equal share of 25 judgeable slots chosen by the lowest FNV-1a hash of `family/slot` (shares 22, 26, 26 and 26); the candidate order is a stable shuffle seeded by the same hash; card ids named inside a candidate's `why` line are replaced with "another card"; each family's Session 0 rulings go into the prompt verbatim; an unreadable reply counts as judged and not agreed; chance is the share of a slot's candidates T kept (higher for Merciful's MERGE slot); Blood Price's 8 off-page slots and 4 `CUT slot` lines are skipped. Result (`docs/reports/skill-tune/card-judge.md`): 46 of 100 overall (46%) against chance 34% and a floor of 50%, so not measurable; Blood Price 45%, Elementalist 46%, Defender 69%, Merciful 23% (below chance); picked position A 27%, B 50%, C 23%. 100 Sonnet calls.

- Defaults taken (192.4): `REPORT_SPECS` in `backend/src/reports.ts` is keyed by `ReportName`, so a missing or extra report fails the type check; `handleReport` reads it for the `?source=` default and for whether `?card=` applies (only `card-usage`). `card-vs-bot` lists no filters (it reads neither); the handler still validates `?source=` for it, as before. `ADR-0004` names the table; `ADR-0001` documents only the list routes, so it is unchanged. `backend/test/report-specs.test.ts` walks every report name.

- The cause was `resolveCurrentMapEventAction` never calling `save()`: the move's own save runs before the node's event resolves, so a scene's `giveQuestStep`, a reach tick or an arrival settle stayed in memory. `saveIfQuestsMoved` now saves when a resolve moves the quest log (quest-screen and generic paths). The bw-l5 loss is not the app's: every app write was issued; web localStorage commits lazily and a killed browser drops it (inferred, not reproduced).

Defaults taken: the spec's `InteractionType` is named `InteractionTriggerType` in code; narrowed that to `'amplify_damage'`. `story-catalog.ts`'s `treeOf` read `npc.dialogue` through a cast; it now reads `npc.dialogueTree`.

Defaults taken: the mobile queue-entry field `replaceIndex` became `position` too; the hazard puzzle's own cache call and test dropped `playerLevel`.

Defaults taken: cruelty stops rotate 1 to 5 across the slots, each slot's b draft at the next stop; no foe is named in a line; the mock is the cutscene vellum card (T, 2026-12-05); 18 slots, not 19, because one drawn node is a placeholder and gets no card (A24).

Defaults taken: Rulebook voice read as plain rules words with FORCE, ESCAPE and CONFIRM spelled as in the game; the clock rule sits on the board line (B-1); the card lines stay under 48 characters and the board line under 60; the ballot draws its own small mock instead of the shell's card face. Open facts for T are in the ledger's "Unsure, for T" list (the safe route's single meter, die colours, unpowered cards).
For HR1d (from #1830's review): check the board's rules line on a short 375 px viewport with two wrapped rows of staged cards, so the foot hints stay clear of the hand dock; give `mountStakes` in `test-utils/lookGate.tsx` the card's `rulesLines`; pin the rendered copy, not only the testIDs.

Defaults taken: the three-line block shows on every Breakwater puzzle's stakes card (open question #1's default); slots `RULES_CARD_1..3` and `RULES_BOARD_1` live in `state/presenters/hazard-rules.copy.ts`; the board's existing resolve hint stays, the rules line sits under it; the five later hazards get no block.

Run in a signed-in session (30 Sonnet calls; the cloud runner's nested `claude -p` was not logged in). Held-out agreement stayed 33.3% (2 of 6); all-pairs order-inconsistent fell from 11 to 3. The verdict stays "not measurable": the split holds 6 held-out pairs and the floor wants at least 20, so no judge can pass it until T's ballots yield more held-out pairs.

Retro: clean. Edited with CRLF preserved (two test files are CRLF).

Default: the line comes from `enemy.mercyLines.finish` whenever the foe fell, not from `mercyLineFor`, so a foe that dies without the mercy check keeps its line.

Run in a signed-in session: 99 Sonnet calls (33 slots x 3 cyclic orders, cap 100; blood-price 9, elementalist 8, defender 8, merciful 8), four worked examples from training-side families only. Before (one order, no examples, 100 slots): 46.0% agreement (46 of 100), chance 33.7%, position B share 50.0%. After (all three picks must name T's keep): 30.3% (10 of 33) against 4.5% chance for all three; per-pick agreement 41.4% against 34.3% chance; position share even (A 32.3%, B 32.3%, C 35.4%); 10 of 33 slots changed a pick with the order. Per family after: blood-price 11.1%, elementalist 37.5%, defender 37.5%, merciful 37.5%. The verdict stays "not measurable": 30.3% is under the 50% floor. The two runs judge different slot subsets and the all-three rule is stricter, so the drop is not a like-for-like fall; the position bias is gone and the all-three rate is well above its chance.

Defaults taken under the loop: T-to-confirm #3 (a scened node's arrival line is that scene's last panel) and #4 (the card plays once per run per node, via seenScenes). An elite's road line shares the card's panel after a newline. The 390 px screenshots were not produced in the cloud tick.

Defaults taken under a loop: open question 2 took its default (one `unnamed` column for a stored sim run with no policy, `solver` no longer read).

Defaults taken under the loop: the refresh covers only verify-root, verify-gate and judge (open question 1: pr-autofix keeps the other verify-*); "once per main head" is read as "head does not yet contain origin/main"; `scan --dry-run` added. The scan's real GitHub path ran only through stubs on recorded API shapes, not live. "Main is green" is read as the conclusion of the latest completed `verify-root` run on `main` (workflow runs API), one answer for every refresh check: a push to `main` starts the scan while `verify-root` is still running, and `verify-gate` and `judge` run on pull requests only, so `main`'s own head never carries them. The refresh merges in the isolated worktree `update` uses, so a PR branch's own scripts never run with the token.

- 201 defaults taken under the loop: both open questions took the spec's default (no NPC is staged, so `dialogue` reads not played; the Labyrinth stays sealed per D54, so `labyrinth` reads not played). The flag is also set on engine areas (a played route couples to them) so every feature carries the same keys; the Played column shows it for areas too. `route:item-reward` is opened by the `quest` kind (a quest pays a relic) and `route:chapter-complete` by `travel` (the Breakwater crossing); `route:blacksmith` is the `village` kind plus the Anvil counter.

- 201 defaults taken under the loop: the report prints the map's reason after "no play path"; a map with no `played` flag keeps the old plain wording.

The guard is `axiomancer-mobile/state/__tests__/a11y-unlabelled.test.ts` with its record `a11y-unlabelled.counts.json`. It demands a role and a label together on a pressable, so it counts 41 pressable gaps (not the spec's 36, which counted tags with neither prop) and 28 image gaps over `app/` and `components/`. After this chunk the record reads 30 pressables and 28 images.

Defaults taken: open question 1 (no screen-change focus chunk) and open question 2 (the guard counts presence only, labels stay free text). Combat labels are strings in `combat-encounter.engine.ts` (`COMBAT_DISMISS_A11Y`, `dismissA11y`); a scrim with no button inside reads the words it covers, then "Dismiss"; the card detail and pilgrim sheet scrims, which hold a close button, step out of the tab order (`accessible={false}`) so the sheet's words and its close stay reachable. `InkCurtain.tsx` (a combat file the spec's table missed) was named here too.

202.2: the labyrinth's 13 pressable gaps are gone and the guard's record fell by 13 (30 to 17). Labels reuse `LABYRINTH_COPY` and the VM's own strings; a chip reads `disabled` once laid, the accordion strip reads `expanded`, an unaffordable hint reads `disabled`. The room's POI and door pressables already carried a label and gained the button role.

202.3: the guard's record has no `pressables` left (17 to 0). Besides the spec's files it also named `menu/FeedbackSheet.tsx` and `settings/RulesGlossarySheet.tsx` (a backdrop each, labelled but with no role) and made `KitPressable` take a required `accessibilityLabel`. The shared scrim wording moved to `state/presenters/a11y-labels.ts` (`dismissA11y`, `DISMISS_A11Y`); a scrim whose sheet holds its own buttons (item and equipment modals, the hazard ledger tap) is `accessible={false}`, a scrim with none (the hazard flash and card detail, the tooltip) reads what it covers and then says how to leave.

202.4: the 28 image gaps are gone and the guard's record is `{}`. Only the deck's open card art is meaningful and reads the card's own `a11yLabel` (role `image`); the other 27 are decorative or sit in a group that already names them, and carry `accessible={false}` and `importantForAccessibility="no"` (plus `accessibilityElementsHidden` where a labelled button, tile or wrapper holds the image). A follow-up, not a chunk: drop the record and assert zero. Render-side twin: `test-utils/unnamedImages.ts`.

- Default taken: Open question 1 (drop the hatch and hills or keep them): dropped.

Defaults taken under the loop: the new test finds its scene-less fight node as the first `BREAKWATER_ENCOUNTER_NODES` entry with no scene, and restores the arrival card source with `arrivalCardPanel`.

- Defaults taken: held-out family defender; at most 6 train and 6 held-out slots; below the judge floor the round makes zero model calls.
- The real-model path is covered with a fake model only; the card judge sits at 30.3% against the 50% floor, so no drafts exist yet.

- 204.2's close already settled both open questions on main, so this close no longer edits question 1 and only extends question 2.
- Seeding counts a foe whose journal entry is unlocked as spared once and not also felled (a spare writes both old records); a slug only in defeatedEnemies is felled once.
- Foes placed by the three later maps (Float-Eye, Green Jelly, Death Beholder) are listed, because the maps place them.

Defaults taken (no one to ask under the pilot):

- Felled and spared marks are drawn as small SVG glyphs (a closed fist, an open hand) in `components/foes/FoeGlyph.tsx`, with a lock and a star beside them: the icon registry has no hand, lock or star, and the research asks for no new kit art.
- Screen copy lives in `state/presenters/foes.engine.ts` (view-model fields), not in a `*.copy.ts`, so the PR is not a content PR.
- Region swipe is a touch-start/touch-end threshold (`swipeRegionIndex`), not a horizontal pager, so the grid keeps one vertical scroll.
- A region's tab star needs every foe beaten and, where a foe has a `mercyEntry`, spared; until 204.3 lands no foe has one, so beaten alone finishes a region.
- `/foes` is registered in the route table and the linking config; tile taps push `/foes/<slug>`, which 204.5 must add to both.

- Staged `plan/ballots/tuning/card-guidance-2026-12-09.md`: eight guidance lines (variety first), each citing ledger slots or family notes, plus a "Not drafted" list. `docs/lane-creator-drafting.md` is untouched; T rules in 191.5.
- Default: the twelve "No max" notes are listed under Not drafted, not as a line, since "No caps" in `docs/lane-creator.md` is already a standing rule.
- Spec 191 #3 (liked box on card ballots only) is left for 191.8 to record, since it edits the same spec lines.

Defaults taken (no one to ask under the pilot):

- The slot line is built by a pure `BallotKit.cardVerdictLine` in `ballot-kit.js` (the shell calls it), not inline in the shell, so the line with and without each segment is unit-tested; the spec named the shell and its test, the kit file is the one extra source file touched.
- The kit's draft (device autosave) also stores `liked` and `reasons`, only when non-empty, so a reload keeps the second box; an online row restores neither (the Worker row has no such field) and leaves the ticks as they are.
- The box is on when the page sets `const LIKED_BOX = true;`; the shell sets it true and a page copied from it keeps it.
- A card cannot be both kept and liked: ticking one clears the other; a liked id that is also kept is dropped from the line.
- A reason counts only beside a keep; on a CUT slot a liked mark still prints (`P-01: CUT slot | liked: P-01b`).
- `card-data.mjs` fails a line whose liked id is not a candidate of the slot or is also the keep.

Defaults taken (no one to ask under the pilot):

- The A/B key format was unspecified; 191.9 fixes it (README "The reserve"): `## A/B key <ballot-id>` and `## A/B verdicts <ballot-id>` in the family's ledger, read strictly (the key accounts for every id on its page). 191.11 writes the key and 191.12 the verdicts in that shape.
- A liked card is reserved whether it was new or original on an A/B ballot; only a kept card the key calls new is reserved as a kept draft.
- Carried PR #1914 MEDs fixed here: `rowToDraft` now carries `liked` and `reasons` read from the row's `verdictText` (the Worker keeps no column for them), drops a liked id that is also kept, and leaves the box alone only for a row with no text; `apply` also refuses a kept+liked pair from a device draft. New behavioural tests drive the shell's exclusivity handler and `slotLine`, and the kit's `mount()` collect, restore and online-row replace, on a fake DOM in `scripts/ballot-kit.test.mjs` (the 191.8 note that an online row restores neither is now untrue).
- `card-data.mjs` exports `readCardPage`, `section` and `fences` so the reserve reads an A/B page the way it reads a family page.
- Narrator ballots keep no liked box (T, 2026-12-09, 191 #3); the Design line's open tag is settled by the Edit above.

Defaults taken (no one to ask under the pilot):

- "Where it was met" reads "Found at Quay end, Harbour light pier and Fishing hamlet." (all of a foe's nodes, map order) rather than the research's "Met on <place>", because a foe is placed at several nodes; the three placeholder foes read their region's name. No node data is stored in the codex.
- The arena plate is the region's default plate (`arenaBackdropFor`) with the portrait on it and no backing matte; an unmet foe shows the silhouette on the plate, as the research sketch has it.
- A foe whose story is not yet written shows `Not yet told.` with no condition once beaten (until 204.3's prose lands, no foe has a story or mercy story, so no mercy block is drawn).
- The tile route gained `?region=<id>`; stepping uses `router.replace`.
- Carried from the 204.4 review: the pager no longer writes a stale region on a tap (a test holds a stale touch handler across a tab press), the finished-region star has a screen test, glyph inks and the silhouette tint are asserted, the memoir totals line is left-aligned with its strip, and `/foes` and `/foes/<slug>` are in the visual smoke routes with baselines.
- The spec's two open questions were settled by T on 2026-12-09 and 204.1's close records them, so this close edits no spec text.

- Default taken (spec open question 4, still open for T): STORY is the journal tab's first row, above the chronicle.
- Default taken: the page draws the NEW mark on beats unread when it opened, for that visit only, and marks every told beat read on open (`MARK_STORY_READ`).
- Chapter headings read `ACT n · CHAPTER m · NAME` from a small name table in `story.engine.ts` (only 1-1, THE BREAKWATER, today); a later chapter's beats add its name there.
- New route `/story` is registered in the router, the stack layout, the feature-map seams and the visual smoke routes (baselines `story.png`, `memoir.png`).

- Removed from `enemy.library.ts`: Green Jelly's journal and final lines; the Death Beholder's stage lines, final lines and journal. Descriptions, moves, numbers, mercy lines, cause lines, the Jelly's spare flag and the Beholder's stage names and numbers stay. SC-10 to SC-14 are marked fixed in `plan/ballots/story-consistency.md` in the same commit.
- A stage's `text` is now optional (`EnemyStage`), so the Beholder's three stages carry a name and numbers and no line; the log shows the banner alone for such a stage.
- Not in the spec's list, so kept: the two foes' `causeLines` (the Beholder's still speak of "his chapel"), and the Beholder's stage names ("EVERY DOOR HE REMEMBERS", "THE HINGES TURN INWARD", "WHAT SHUTS, STAYS SHUT"). Both are for T or the 134.5 sessions.
- Green Jelly no longer has a codex entry, so a Spare of it unlocks none and an old save's `codex-green-jelly` seeds no `spared` tally (it reads as felled). Tests that used the Jelly to pin the generic Spare-unlock path now use the Quay Crab, or a Jelly given a test entry.
- "Face Broker" and "Hinge-Priest" now appear only in `plan/` (the consistency list, spec 177) and `plan/labyrinth/DESIGN.md`.

Defaults taken: the far-bank scene's second panel would pass the 80-word panel cap with Ann's sentence, so it is split in two (S-22 now has 4 panels, ledger and test updated). SC-07, SC-08 and SC-09 had Old strings that stay in source by design (shared `ANVIL_LINE`, the place name, the turn-in), so their Old was re-pointed at text that is gone; the labyrinth row SC-15 stays open.

Defaults taken: open question 1 resolved as the Design says (refuse, exit 64; never append). `loop-land.mjs` imports `decideRetro` and `closesChunk` from `pr-retro.mjs`, reads the branch's files with `git diff origin/<base>...HEAD`, and checks before any push. `/iterate`, `/critique` and `/digest` now say the `Retro:` line is required.

- Measure differs from the spec: `--since 2026-12-06 --ref 8501fe94` reports 33 closes (17 clean, 3 footgun, 13 with no line), not 22 (13/3/6). The report is a faithful git count of the 33 pending files added in the window (by `git log --full-history`); the spec's 22 looks like an estimate. The footgun count matches.
- Defaults taken: the shallow check compares the oldest root commit's date with `--since`; the PR window is by merge date; owner/repo come from `gh`'s `{owner}/{repo}` placeholders. `fetchPrs` and its skip note are untested (no `gh` in tests).

Village and quest payload descriptions (and the quest locked line) are required types; `node-lines.test.ts` walks every registered pool. `VILLAGE_HOST_LINE`, `QUEST_GIVER_FALLBACK`, `QUEST_LOCKED_LINE` and the two unread shop lines are gone. The `[content]` ratchet in `content-placeholders.counts.json` was lowered with them (the first PR, #1898, failed CI on an npm ELOOP install error as well). Left alone: `DEFAULT_BODY_BY_KIND` in `event-assets.ts` (untagged generic body) and the NPC lines.

Defaults taken: `RETRO_ALL_FROM` is 2026-12-16 (the day after this PR opens), set beside `RETRO_FROM` in `scripts/plan/retro-local.mjs`; `decideRetro` drops the label test from that day, and the failure message names the line to add and the `rerun-failed-jobs` re-run. `loop-land.mjs`'s `retroCheck` reads no labels itself (it calls `decideRetro`), so it needed no change. `--dry-run` now reads every merged PR and judges it as opened on the new date. Built while 207.2 (PR #1956) was still open, as `order.mjs` picked it; the new date follows both PRs' opening days.

- Defaults taken (no T in the loop): the Retro note's steps still name the lessons list and `lesson:<slug>`; 207.6 and 207.7 retire them. `skills/next/land.md` was 147 lines before this chunk and is 146 now, over its 120 budget; not touched here.
- `scripts/retro-text.test.mjs` holds A2's four rules and is in the root `npm test`; `loop-pr.test.mjs` had six assertions pinned to the old wording, updated.

Defaults taken: a fix round is a PR commit whose subject starts `fix(ci)` or `fix(review)` (pinned in `retro-report.test.mjs` against what `/fix-ci` and `/review-fix` write); `fix(ci)` pushed straight to main has no PR and is not seen. `fix-ci.md` step 8 (red main) is left alone; the new step 6 of §3.5 covers `--branch`. The report's PR lookup is injected for tests, uses `gh api` in the real path and prints `not measured` without `gh`. `skills/next.md` is 204 lines (201 at base, kit text over the 200 budget; nothing enforces it). `loop-pr.test.mjs` still pins a sentence in the `skills/march.lanes.md` Retro note about review-fix's commit-body line; 207.2's rewrite of that note should update the assertion.

Defaults taken: the read line is wrapped in `miserere:local` markers in the eight kit-text files and left bare in our own `fix-ci`, `review-fix` and `pilot`; one KEEP row in `docs/nexus-deviations.md`; `scripts/retro-memory-read.test.mjs` is in the root `npm test` list. `skills/next.md` was already 201 lines, so the line went on the end of Step 0 item 5. The reflexes header still carries the old "every skill's Step 0" wording; 207.2 owns it. The sandbox has no `typescript`, so `feature-map` and `check-comments` tests were not run here; plan-check and the touched tests passed.

- Defaults taken (no T in the loop): the ratchet test already fails on this trap, so the chunk adds no code; it names that test as the guard, after running it with `state/actions.ts` raised from 1 to 2 in the record (red, "2 -> 1") and restored (green).

- Defaults taken (no T in the loop): the date constant is `2026-12-17`, the day after this pull request opens; a close or body dated before it is read by the old rule, so an open pull request is never stranded. `retroError(value, day)` takes the day and defaults to the retired rule. `scripts/plan/retro-report.mjs` is untouched: it already counts any `lesson:` token on an old close, so 207.4's edits to it merge clean.
- `--body-file` checks a body against today's date (`PR_RETRO_TODAY` overrides it, for a test) and looks for the branch's pending files by `git diff origin/main...HEAD` and untracked files.
- `skills/march.lanes.md` still named the lessons file in its older notes (the lanes' "Notes" on the plan-only commit) when 207.6 closed; 207.7 moved the rows into `identity/footguns.md` and retired the file.

- T's pilot-gate answers: open question 1 took the Or, so the 16 open rows seen twice or more arrive open and settle plots an `automate <slug>` chunk for each (spec 99, Asap lane); duplicates are merged into a named line and a row whose trap is gone is dropped by name. Open question 2: a rule enters `plan/reflexes.md` only at `/oversight`, with T. A row whose named hook, test or lint is on main moved as guarded; `fixed-date-wall-clock` (its `CLAIMS_NOW` pin is gone) and `sentry-esm-in-jest` (its guard is a setup stub, not a test) moved as watch.
- The close says `retro: footgun`, not `clean`: it carries `## Footguns` lines, and `plan-check` refuses `clean` beside them.
- `parallel-journey-lists` (last 2026-08-19) and `verify-gap-claims` (last 2026-09-25) are cited by skills and will leave Watch by settle's 120-day rule (on a settle from 2026-12-18 and 2027-01-23); git keeps them.
- `docs/reports/eval/ledger.json` still names the old file path in past pull requests' file lists: a record of what those PRs touched, left as written.

- Defaults taken (no T in the loop): each paragraph matches the cruelty of its foe's approved description (stops 1 to 5, as the description sits) instead of asking How cruel; the Saint Beneath's story keeps its id `codex-saint-beneath` (J-01 and its tests name it) where the others are `journal-<slug>`; mercy stories are third person, past tense, with no reported speech in quotes, as a journal.
- The spec's two open questions were settled by T on 2026-12-09 (descriptions stay; only placed foes are listed); 204.1's close records them, so this close edits no spec text.
- Sparing one of the twelve now also unlocks its story in the codex and names it on the spare end screen (`journalEntryUnlocked`), as the Green Jelly's did: the existing path, now fed by real entries.

Defaults taken: the beats live in `axiomancer-mechanics/src/Story/story-beats.ts` (the package's rootDir is `src`, as 205.1 put the engine); check-prose reads `title` as a line and `body` as a journal (cap 200), and `story-beats.test.ts` holds the 40 to 90 word window; the eight beats trigger on three road scenes (windmill, harbour light pier, the wreck), quest steps 1 to 3, the Saint Beneath's defeat and the far bank scene. Open question 3 was already settled in the spec by 204/205.1's settle, so no Edit is needed.

- Defaults taken (no T in the loop): the loop now lands every change by PR (spec 197), so the race cannot occur; the existing test already fails on a skill that pushes main, so the chunk adds no code and names that test as the guard, after running it red with a planted push and green restored. The candidate "retrying push helper" is moot.

- Defaults taken (no T in the loop): the trap is broad, so the guard covers its mechanical shape, a test file that exists but is never run. It was red on the real tree (`pilot-waves.test.mjs` was missing from the root `test` script), so that file is now listed and passes (5 tests). The other shapes (a drain's log line, a hook proved on synthetic payloads) stay a rule in the footgun line's text. Built in the primary checkout on branch `next/99.16`, no worktree.

- Defaults taken (no T in the loop): the trap is a caller's timeout, which no test can set, so the guard pins the script's own up-front notice of the wait. Built inline in the worktree (a small S chunk), not by a delegated builder.

- Defaults taken (no T in the loop): the trap is behaviour of sibling sessions, which no test can run, so the guard pins the written rule (new note in skills/march.lanes.md, pilot digest moved to `scratchpad/pilot/`). Built inline in the worktree (a small S chunk), as 99.17 was.

- Defaults taken (no T in the loop): the trap is a missing `.env` in a worktree, which a test cannot cut, so the guard pins the entry point's `fillGhEnv` call beside the existing keyring-fill cases. Built inline in the worktree (a small S chunk), as 99.17 and 99.20 were.

- Defaults taken (no T in the loop): the check diffs against the merge-base with origin/main (skipped when the ref is absent) and flags only a whole-file LF<->CRLF flip, not mixed files. Built inline in the worktree (a small S chunk), as 99.21 was.

- Defaults taken (no T in the loop): the lint reads only fenced code blocks in skills/**/*.md and plan/bearings.md, and wants `verify-gate` or the lesson name within 8 lines. Built inline in the worktree (a small S chunk), as 99.22 was.

- Defaults taken (no T in the loop): the guard sits in `land()` (the one path loop PRs open through), beside the Retro check, and reads title plus body. Built inline, as 99.23 was.

- Defaults taken (no T in the loop): the lint reads fenced code blocks in skills/**/*.md and plan/bearings.md, and wants `MSYS_NO_PATHCONV=1` or the lesson name on the same line; it guards the path-mangling half of the trap (the tar and `/tmp` halves are covered by `windows-tar-tree-lint` and prose). Fixed skills/heads-down.md's one hit. Built inline, as 99.24 was.

- Defaults taken (no T in the loop): the lint checks static testids in axiomancer-mobile/scripts against app source substrings; 15 runtime-built ids sit in COMPOSED, and one the source spells out fails. It guards the testid half of the trap; the map-node-kind half is still covered by `node scripts/feature-map.mjs`. Built inline.

- Built inline by the pilot worker. Defaults taken: the streak list is the repo variable `NEXUS_HEARTBEAT_STREAK` (default `pr-resolve`), kept apart from `NEXUS_HEARTBEAT_WATCH` so the scheduled loops never join it; a red run is `failure`, `timed_out` or `startup_failure`, as in the step above it. The dispatch half of the Measure (a branch run opens one issue, a second opens none) is T's: a worker cannot dispatch a workflow.

- Defaults taken (no T in the loop): a loop verb's slash prompt is any `/<name>` with a root `skills/<name>.md`, remembered as `dispatchVerb` in the hook's sidecar state at UserPromptSubmit; `skill-file-read` is deduped per session by looking for the row in the session's own shards, so no new state file. Built inline by the pilot worker.
