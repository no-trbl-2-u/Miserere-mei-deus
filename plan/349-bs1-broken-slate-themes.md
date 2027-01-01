# 349 — Broken slate: one look for the whole game, in five themes the player picks

> Every screen wears chipped slate drawn like the game's figures. Settings has one theme choice with five looks, and nothing of the old theming is left.

## Why

### Sources

- **T, 2026-12-31** (attended; three painted looks, then five colour variations, then the plan):
  - On Broken slate: "I really like it".
  - "build ALL of these and allow the player to select their theme".
  - "This "theming" change/settings will overwrite any previous theming I had before. This is now the 1 true theming setting".
  - In answer to four questions: all five themes; two typefaces everywhere; the default with the fixes (lighter slate, bone titles, bone XP bar).
  - "The Title Screen is looking pretty gross lately, so I'm up for a change, just show me first to sign off on it".
  - On the satchel's glass window: "Show me what change you would actually make".
  - On the hazard road: "All that work is "SVG" only right now and I'd like to change that. Once we're done plotting this work, I want to get a prompt for ChatGPT to get some options and plot a reskinning of that." So the road itself is not reskinned here.
- **The pictures to build from:** [`slate-on-paper.webp`](../docs/reports/slate-themes/slate-on-paper.webp) (top row: map, fight, reward, quest; bottom row: satchel A, satchel B, title A, title B) and [`other-four.webp`](../docs/reports/slate-themes/other-four.webp) (one row each: Old colors, Night sea, Colored light, Pale stone). They are mocks at 390 × 844. The words, map nodes and numbers in them are stand-ins; the game's own stay.
- **The art and a working mock:** `art-department/masters/ui-panels/` at commit `0ca100e2b` on the branch `art/painted-ui-panels`. Its `README.md` has the slices and provenance; `mock/slate.html?v=1&s=map&fix=1` draws each screen; `recolor.py` makes each stone.
- **Rulings this replaces:** D169 (the look table, "never as a wholesale skin", no kit piece on a combat card, EMBARK never re-skinned), the font ballot's eight faces (`plan/ballots/fonts.md`, 2026-11-06), and "the current coloring is fine" (`plan/ballots/colours.md`, 2026-11-12). **Kept:** D235, the satchel's glass window.

### What exists (read in code, 2026-12-31, at acc0b28b0)

- **A live theme store:** `theme/runtime.tsx` swaps the palette in place, keeps the choice on the device, and caches one stylesheet per theme in `makeStyles`. About 170 files read colours from it.
- **Five colour themes** in `theme/palette.ts` (`ashen-gold` and four more), picked in `components/ThemeSwitcher.tsx` in Settings. They change colours only.
- **The look table:** `components/experience/looks.ts` gives each place brass, vellum or normal; 24 files read it. `KitBackdrop.tsx` nine-slices a piece on every platform; `KitSurface`, `KitPressable` and `BrassButton` draw on it.
- **Type roles:** `TYPE_ROLES` in `theme/axm.ts` names 15 jobs; `type-roles-only.test.ts` keeps components from naming a face. `Grenze` is already bundled; `Grenze Gotisch` is not.
- **Fixed browns:** `theme/hue.ts` holds hues that no theme moves; 81 files read it.
- `verify:visual` compares 50-odd screens against `screenshots/baseline/`.

## Design

No engine rule, number, word of the story or save field changes. The new look is built beside the old one behind a dev switch and turned on in one chunk (349.12), so `main` never shows half of each. The one early change is the lettering (349.2).

### What a theme is (349.1)

- A theme holds everything a look needs: its **stone** (which set of painted pieces), its **ground**, its **light** (the colour washed over a place's engraving), its **map** treatment, its **inks**, its **marker** colours and its **bars**. A component asks the theme; it never names one.

| Theme id | Name | Stone face / light edge | Ground | Map | Words on stone |
|---|---|---|---|---|---|
| `slate-on-paper` (default) | Slate on paper | `#3d4652` / `#7c8794` | `#1f1810` | its own sepia, full colour | `#f2e9d8` |
| `old-colors` | Old colors | `#4a3a2a` / `#b08d56` | `#120d08` | its own sepia, full colour | `#ece0c8` |
| `night-sea` | Night sea | `#2a4662` / `#6f94b4` | `#0b1524` | blue, half brightness | `#f2e9d8` |
| `colored-light` | Colored light | as Slate on paper | by screen, below | green, half brightness | `#f2e9d8` |
| `pale-stone` | Pale stone | `#cdc1a6` / `#f3ead2` | `#14171b` | grey, half brightness | `#1d1811` |

- **Gold means "tap this" or "you are here"** and nothing else: the yes button, the current tab, the picked card, the way to the goal and the hero's ring. `#e7b04c`; Old colors uses today's `#dcb04a`.
- **Titles** are the words-on-stone colour; Pale stone's are dark red `#7a2415`. [T to confirm #1]
- **Bars:** VITAE red `#d8503f` (Old colors: the foe's `#e05a45`, the player's green `#8fa855`, as today); XP bone `#d9cdb2`.
- **Colored light** by screen: map and travel `#0d2422` washed `#4a7f74`; fight `#0a2028` washed `#3f7480`; rewards, level up and endings `#1c1430`; people (dialogue, quests, villages, rests) `#2b0f0d`. Every other screen takes the map's ground.
- **The pieces** are copied from the art branch, with the masters into `art-department/masters/ui-panels/` and one converted set per stone into `axiomancer-mobile/assets/images/slate/<stone>/` with its `provenance.json`. Colored light shares Slate on paper's set, so four sets ship, about 0.2 MB each. Slices, in pixels of the cut file (top, right, bottom, left):

| Piece | Used for | Slice |
|---|---|---|
| `k1-panel` | every panel, header, sheet and pop-up | 152, 128, 184, 190 |
| `k2-tag` | chips, tabs, counts, intents, small rows | 150, 126, 150, 140 |
| `k3-card` (600 px wide) | the combat card's frame | 215, 108, 345, 108 |
| `k4-bar` | the tab bar and the fight's dock | 122, 192, 50, 222 |
| `k5-marker` | map nodes, round filters, icon buttons; a gold twin | whole |

- **Buttons are drawn, not painted.** Yes: a solid gold block with its top right and lower left corners cut. No: underlined words. A choice among equals (dialogue replies, menu rows, village counters): a stone row. A refused action keeps its place, fades, and says why, as today.
- A panel under 100 pt tall draws its corners smaller in step, never squashed on one axis.
- A new `Look` value, `slate`, stands for every place while the dev switch is on. The five ids are registered but Settings does not list them yet.

### Lettering (349.2)

- Two faces: **Grenze Gotisch** (bold) for screen titles, section heads, place, foe and speaker names, and the wordmark; **Grenze** (regular, semibold, bold) for every other role, card names included. `TYPE_ROLES` changes in one file and goes live at once, under the old panels too.
- The seven other faces leave `fontFaces.ts`, `package.json` and the credits.
- Grenze Gotisch is never drawn below 20 pt; a smaller title uses Grenze bold. Grenze is narrow and small for its size, so each role is re-measured: no role is below 13 pt but the card's rules line and marks, and none prints smaller to the eye than today.

### The screens (349.3 to 349.11)

Each chunk dresses its screens in slate behind the switch, moves any brown it finds in `theme/hue.ts` on those screens onto the theme, and keeps every layout, word, test id and touch target. A coded box with a border becomes a stone piece or no box at all.

- **The map (349.3):** the status header, tab bar, node panel, travel buttons, quest tracker and node markers. The plate takes the theme's treatment. Unseen parts stay hidden as now. In Old colors a node keeps today's colour for its kind.
- **The fight (349.4):** the foe's name and VITAE, the intent, conviction, momentum, the dock and END. The place of everything stays (T, 2026-12-24: the fight "stays the same"). The painting behind takes the theme's light. Dice keep their colours.
- **Cards (349.5):** one slate frame everywhere a card shows: hand, opened, rewards, shop, deck, upgrades. The painting stands on near black in every theme. The free marks, upgrade corners, foil, wax seal, rarity and Curse face stay and are checked on every stone.
- **After a fight (349.6):** victory, the card and item offers, level up, the summary, defeat, the spared end, the return from death, chapter complete, game over.
- **People and story (349.7):** dialogue, quests, cutscenes, the story, travel, rests and night visitors.
- **Places to spend (349.8):** the village and its counters, the anvil, caches, the labyrinth.
- **What you carry (349.9):** the satchel as drawing A: the five glass panes and their colours stay, set in a slate panel, with slate filters and the grid on a slate panel. [T to confirm #2] Also Self, the ledger, the deck list and the foes.
- **The hazard road (349.10):** only its panels, buttons, header and lettering. The board, the road, its marks and its colours do not change; T plans that art next.
- **Menus and the title (349.11):** the main menu, saves, character select, Settings, sheets and pop-ups. The title screen as drawing A: Doré's wood brighter and warmed to sepia, the wordmark on a tilted slab in two lines, the psalm, and EMBARK as the gold block. Its lift, timing and words stay. [T to confirm #3]

### The switch-over (349.12)

- Slate on paper becomes the look of the game, for everyone. The choice is kept under a new storage key, so an old saved colour theme is ignored and nobody lands in a mix.
- Deleted with their tests: the five old themes, the brass and vellum art, the delivered PNGs, `looks.ts`, `KitBackdrop`'s old pieces, `BrassButton`, `ThemeSwitcher`, the scroll EMBARK, the dev switch, and every colour in `hue.ts` that nothing reads.
- `experience-kit.test.mjs` gives way to a test that fails when a component names a theme, a stone or an old piece.
- `docs/design-direction.md`, `VISUAL_LANGUAGE.md`, `docs/feature-map/` and the mobile README describe the one look. The baselines are approved once, for the default.

### The other four (349.13) and the choice (349.14)

- Old colors, Night sea, Colored light and Pale stone are filled in and corrected on real screens. Where a screen fails in one theme, the shared component is fixed, never that theme alone.
- **Two checks keep five themes affordable:** a test over every ink and stone pair of every theme (4.5:1 for words, 3:1 for large titles, bars and icons, faded states measured as blended); and `verify:visual` keeps every screen for the default and only map, fight, reward and dialogue for each of the other four: 16 more pictures, not 200.
- **Settings has one row, Theme.** It opens five small pictures of the map screen in each look, with its name; a tap changes the whole game at once, and the choice stays after a restart. Every theme is open from the start. [T to confirm #4]

### T's phone (349.15, attended)

T plays with the default and tries each theme on a preview build, and says what reads badly. What does comes back through `/bug` or `/plot`.

### Decisions made upfront (do not ask)

- Shield, Cloth and Bone are not built. Their art stays on the art branch.
- The light is a `mixBlendMode: 'color'` layer beside the plate it colours, never inside its own wrapper (footgun `blend-inside-own-view`). Where blending is missing (Android before 10), the same colour lies over it at low opacity.
- Before slicing, read the footguns `nine-slice-cuts-a-centre-ornament`, `kit-swap-shrinks-the-box` and `faded-ink-contrast`.
- New slate art, a sixth theme and theme unlocks are out of scope.

## Contracts

- `ThemeId` is the five ids above. A theme is data in one registry; adding one is a data change and one art set.
- Storage key `@axiomancer/theme:v2`. An unknown or missing value is the default.

## Acceptance

- **A1** One registry describes all five themes in full (stone, ground, light, map, inks, markers, bars), and a test fails when a theme leaves a field out.
- **A2** The slate pieces draw at any size from 100 × 100 pt to a full screen with their corners and cracks unsquashed, on web and Android; each set has its provenance.
- **A3** Every type role is Grenze Gotisch or Grenze; no text on the visual-check screens clips or overlaps at 360 and 390 wide or at the largest text size.
- **A4** With the switch on, the map screen matches its picture: slate header, node panel, tab bar and markers over the map's own sepia, with gold only on the goal, the hero and the current tab.
- **A5** With the switch on, the fight matches its picture and nothing on it has moved.
- **A6** With the switch on, a card wears one slate frame in every place cards show, and each mark on it reads on all five stones.
- **A7** With the switch on, every screen after a fight is in slate, with a bone XP bar.
- **A8** With the switch on, every people and story screen is in slate.
- **A9** With the switch on, the village, its counters, the anvil, caches and the labyrinth are in slate.
- **A10** With the switch on, the satchel matches drawing A, and Self, the ledger, the deck and the foes are in slate.
- **A11** With the switch on, the hazard screens wear slate panels, buttons and lettering, and the road board is pixel for pixel as before outside them.
- **A12** With the switch on, the menus and the title match the pictures; EMBARK is the gold block.
- **A13** A fresh install and an old one with any saved theme both open in Slate on paper; no brass, vellum or old theme is left in the code, the bundle or Settings.
- **A14** All five themes pass the contrast test, and the four other themes' pictures of map, fight, reward and dialogue are approved baselines.
- **A15** Settings shows one Theme row with five pictures; picking one repaints the open screen at once and survives a restart.
- **A16** (attended) T says each theme reads well on a phone.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] Are titles bone in the other themes too? T picked bone for the default. Default: yes, and Pale stone's stay dark red.
2. [T to confirm #2] The satchel: A (keep the glass) or B (slate panes)? Default: A.
3. [T to confirm #3] The title screen: A (the name on a tilted slab) or B (the name on the woods, a stone ledge below)? Default: A.
4. [T to confirm #4] Are all five themes open from the start? Default: yes.

## Chunks

Measure: 16 open · 0 closed · next A17

- [ ] **349.1** The theme carries the whole look, behind a dev switch · M · closes A1, A2 · needs — · alias: BS1a
- [ ] **349.2** Two typefaces everywhere · M · closes A3 · needs — · alias: BS1b
- [ ] **349.3** The map screen in slate · M · closes A4 · needs 349.1, 349.2 · alias: BS1c
- [ ] **349.4** The fight in slate · M · closes A5 · needs 349.1, 349.2 · alias: BS1d
- [ ] **349.5** One slate card frame everywhere · M · closes A6 · needs 349.1, 349.2 · alias: BS1e
- [ ] **349.6** Victory, defeat and level up in slate · M · closes A7 · needs 349.5 · alias: BS1f
- [ ] **349.7** People, story and rests in slate · M · closes A8 · needs 349.1, 349.2 · alias: BS1g
- [ ] **349.8** Village, anvil, caches and labyrinth in slate · M · closes A9 · needs 349.5 · alias: BS1h
- [ ] **349.9** The satchel, Self, ledger, deck and foes in slate · M · closes A10 · needs 349.5 · alias: BS1i
- [ ] **349.10** The hazard screens' panels in slate · S · closes A11 · needs 349.1, 349.2 · alias: BS1j
- [ ] **349.11** The menus and the title in slate · M · closes A12 · needs 349.1, 349.2 · alias: BS1k
- [ ] **349.12** Slate goes live and the old looks are deleted · M · closes A13 · needs 349.3, 349.4, 349.6, 349.7, 349.8, 349.9, 349.10, 349.11 · alias: BS1l
- [ ] **349.13** The other four themes, checked on real screens · M · closes A14 · needs 349.12 · alias: BS1m
- [ ] **349.14** One Theme choice in Settings · S · closes A15 · needs 349.13 · alias: BS1n
- [ ] **349.15** T tries the themes on a phone (attended) · S · closes A16 · needs 349.14 · alias: BS1o
