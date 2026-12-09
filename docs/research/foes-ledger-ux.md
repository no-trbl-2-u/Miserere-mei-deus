# The Foes ledger: how the Pokédex looks and works, and what this game takes

> Research for spec 204 (chunk 204.2, closes A3). The 204.4 (region choice and grid) and 204.5 (entry page) chunks build to this
> document. Where it differs from the sketch in `plan/204-fl1-foes-ledger.md`, this document wins; section 7 lists each difference.
> Pokédex patterns are described in our own words. No Pokémon art, names or numbers go into the game.

## 0. How this was researched, and how sure it is

Web access was partial. `WebSearch` worked; `WebFetch` was refused (403 and 402) by Bulbapedia and the two fandom wikis, so no page
was read in full. Claims below marked **(sourced)** come from search summaries of the cited pages; claims marked **(recalled)**
are the author's own knowledge of the games and should be checked on a handset if one of them decides a design. None of them
decides one on its own: every "take" below stands on this game's own needs (the spec's unlock rules, 390 px, the vellum look).

Sources used:

- Bulbapedia, Pokédex: https://bulbapedia.bulbagarden.net/wiki/Pokédex (regional and National Dex, per-generation list design, sort modes)
- Bulbapedia, National Pokédex: https://bulbapedia.bulbagarden.net/wiki/National_Pokédex
- Bulbapedia, Pokédex entry: https://bulbapedia.bulbagarden.net/wiki/Pokédex_entry (entry contents, height and weight in every generation)
- Hollow Knight wiki, Hunter's Journal: https://hollowknight.wiki/w/Hunter's_Journal_(Hollow_Knight) (168 entries, kill thresholds, Hunter's Mark)
- Hollow Knight wiki, Hunter's Mark: https://hollowknight.wiki/w/Hunter%27s_Mark
- Monster Hunter World research levels (guides): https://twinfinite.net/guides/monster-hunter-world-research-points-how/ and https://www.gamepressure.com/monster-hunter-world/monster-phd/zbabb6
- Overview of bestiary designs: https://gamesnet.pages.dev/posts/8-best-bestiaries-in-games
- The Witcher 3 usability write-up (bestiary as lore unlocked by learning): https://medium.com/super-jump/applying-usability-heuristics-to-the-witcher-3-wild-hunt-f5b56cfb2530

## 1. This game's look, so the mapping is concrete

Read from `axiomancer-mobile/app/(tabs)/memoir/index.tsx`, `components/experience/KitBackdrop.tsx`, `theme/hue.ts`, `theme/axm.ts`.

- **Ground.** `ScreenBg` dark ground; the journal's sections sit under a vellum look (`lookOf('L-01') === 'vellum'`): a plate of parchment
  with an ornate or plain ink divider (`KitDivider`, `divider-ornate-ink`, `divider-plain-ink`) above each section.
- **Heading.** `KitHeader look="vellum"`: a `section-header-vellum-star` (or `-leaf` for the errands) plate carrying the heading in
  **oxblood** (`VELLUM_OXBLOOD` `#6e1a10`), with an optional right-hand slot (the remains heading puts a tombstone icon there).
- **Ink.** Body ink on vellum is `VELLUM_INK` `#2b1f14`; soft ink `#4a3624`; vitae red `#8a2418`; the vellum set also has victory green
  `#16401c` and mercy violet `#3a2557`, which suit the felled and spared marks. Every ink measures 4.5:1 on the darkest parchment
  (`vellumShadow` `#c0a47d`).
- **Type.** `TYPE_ROLES`: `eyebrow` (Marcellus SC) for labels and counts, `sectionHead` (MedievalSharp), `entry` (Fondamento, 15/22)
  for journal body, `narration` (Eagle Lake, 17/25) for the Keeper's voice, `foeName` (Uncial Antiqua, 20/24) for a foe's name,
  `count` (Grenze) for numerals, `chip` for small tags.
- **Pieces.** `filter-tab-vellum` (a tab plate, slice 0.3/0.1, scale 0.26), `vellum-chip`, `quest-row-vellum`, `action-button-vellum`,
  `menu-panel-vellum`. These are the ones the ledger reuses; no new kit art is asked for.
- **Arena plates** (spec 146): twelve engravings, three per region (`assets/images/combat/arena-breakwater-*`, `arena-charcoal-wood-*`,
  `arena-beacon-crags-*`, plus the Lantern Deep's), a default per region. A foe's portrait is a transparent webp
  (`assets/images/enemies/`) that stands on the plate over a soft black backing shaped to its own silhouette.
- **Screen pattern.** Journal sections are `padding: 14`; rows are plain; a stack screen (like the quest screen) opens over the tab.

## 2. The Pokédex, pattern by pattern

Each entry: what it is, take or leave, why, and how it looks here. "Gen" numbers are the main-series generations.

### 2.1 The device frame

- **What.** In-fiction, the Pokédex is a handheld gadget a professor gives you. On the games' screens it is drawn as a red-and-white
  frame (Gen 1 to 3 and the remakes) or a page of a book on a dual screen (Gen 4 on), and in Gen 7 it is a talking character
  (the Alola Rotom Dex, sourced from the search summary of Bulbapedia). **(recalled for the red frame)**
- **Leave** the literal device. A plastic gadget breaks a gothic journal.
- **Take** the idea behind it: the ledger is a *thing the Keeper's pilgrim carries*, with its own cover and chrome, so opening it feels
  like picking up an object, not changing a setting.
- **Here.** The journal already is that object. The ledger is a stack screen in the same vellum plate and oxblood heading
  (`KitHeader`, `FOES` with the star ornament), a back arrow in the plate's left corner, and the totals in the heading's right slot,
  as the remains heading carries a tombstone. No device, no bezel.

### 2.2 Regional dexes and the national dex

- **What.** Each region has its own dex of the species found there (Hoenn's was the first to hold only that region's species), and a
  National Dex of everything sits above them, unlocked later, usually as a post-game goal (sourced). Gen 7 had no national dex in
  the game at all; it lives in separate storage apps (sourced).
- **Take** the regional split: it is the spec's premise and the right size. A 13-foe region is a page a player can finish; a
  flat list of every foe in the run is not.
- **Leave** the national dex. Two levels of numbering, a lockout and a "post-game" unlock add rules for no gain with four regions.
  The totals row on the journal tab (`SEEN 9 · BEATEN 6`) is the only "all regions" figure.
- **Here.** Four regions in Act 1 (Breakwater, Charcoal Wood, Beacon Crags, Lantern Deep); a later act adds regions. See the ruling
  in section 5.

### 2.3 The list and its numbering

- **What.** Entries are numbered `No. 001` upward; the number is the identity. In Gen 1 to 3 the list is one scrolling page of name rows
  with a small ball mark beside caught ones; later games add a grid or a side panel with a large picture of the highlighted entry.
  Gen 3 on offers sorting by height or weight, and by name or number (sourced for height and weight; recalled for the rest).
- **Take** the fixed number as identity, shown on every tile and page, and fixed in data so a foe added later never renumbers an
  earlier one (the spec's rule). The gaps a number leaves (an unmet foe's `No. 007`) are the pull to go and find it.
- **Take** the grid over the one-column list: tiles let the portrait carry the entry, and three across fits 390 px.
- **Leave** sorting and search. The Design says no search box; at thirteen foes a region, number order is the order the map
  meets them, which already tells the player where they are in the story. Sorting by "beaten first" is a possible follow-up.
- **Here.** Number in `count` (Grenze) ink-soft at the tile's top-left, `No. 007`.

### 2.4 Seen against caught

- **What.** Two states per species: *seen* (met, name and picture appear, little else) and *caught* (the full entry page opens, with
  data and flavour text). Two totals sit at the top of the dex, `SEEN` and `OWN`, and they drive a wanting: the gap between them is
  the to-do list. Since Gen 7/8 some games add a third, finer state (the Paldea dex's book that shows a blank cover when seen and a
  photographed one when registered, sourced). **(recalled for the totals)**
- **Take** the two totals and the gap between them. The spec already has the equivalent of two stages and then a third: *met*
  (name, portrait, description), *beaten* (story), *spared* (mercy story).
- **Take** a mark per stage on the tile, so the dex is scannable: a closed hand for felled, an open hand for spared, both when both.
- **Leave** a single "caught" notion. This game has two ways to finish a fight, and the second is the replay hook (T, 2026-12-08:
  "spare is not every time ... encourages replayability"). A single check mark would erase it.
- **Here.** Marks in `vellumVictory` green (felled) and `vellumMercy` violet (spared), drawn as small hand icons in the tile's top-right
  corner on a `vellum-chip` backing. The totals read `SEEN 9 / 13 · BEATEN 6` in `eyebrow`.

### 2.5 The silhouette

- **What.** An unseen species shows as a dark outline, or is blank, and a number with `-----` for a name. The shape itself teases,
  in the way the whole show used the silhouette as a "who's that" game. **(recalled)**
- **Take** the silhouette, as the spec has it: the portrait tinted one dark tone over its alpha, so no second art file is needed.
- **Take** `???` for the name, kept with the number so the slot stays claimed.
- **Leave** a fully blank slot for a placed foe whose portrait is missing: draw a plain generic shape instead (the spec's rule), because
  a blank tile reads as a bug.
- **Mind** one hazard particular to this game: the portraits are meant to be read against an arena plate, and many have dark strokes.
  A black-tinted silhouette on a vellum tile loses its internal detail, which is the point, but a very dark foe may fill the whole
  tile. The tint should be `vellumInkSoft` (`#4a3624`) at about 70 percent, not black, so the shape reads as ink on parchment.
- **Here.** Tile ground is a `quest-row-vellum` or a plain parchment inset; the silhouette sits on it, never on an arena plate (a plate
  would show the foe before it is met).

### 2.6 The entry page

- **What.** One screen per species: a big picture, number and name, type chips, a short species label, height and weight, a short flavour
  paragraph (which differs per game version), and in many games the habitat (the areas where it can be found) and a cry to play.
  The Gen 1 pages are short and every section is reachable straight from the list; later pages add area maps and forms.
  Height and weight appear in every generation (sourced).
- **Take**: big portrait, number and name at the top; a paragraph of flavour text; a "where" line.
- **Take** habitat as *where it was met*: the place name from the node the foe fought on (the spec). That is the only data field the
  entry has beyond text.
- **Leave** type chips, height and weight, moves, stats and weaknesses (the spec's out-of-scope list), and the cry (no sound).
- **Take** two paragraphs where the dex has one, each with its own locked state: story (beaten) and mercy story (spared).
- **Here.** Top to bottom at 390 px, see section 6: the arena plate with the portrait standing on it (the same component the fight
  uses, so ruling 13's "an approved portrait is canon for how it looks" holds); a heading plate (`KitHeader`) with number and name
  and a rank chip; then three vellum blocks (description, story, mercy story), then the tallies.

### 2.7 Stepping between entries

- **What.** From an entry page you step to the next or previous number with the d-pad (Gen 1 to 5), a swipe or shoulder buttons (later),
  without going back to the list. Numbering is dense, so "next" is always the next number. Gen 4 on also let you drag a slider. **(recalled)**
- **Take** stepping in number order, both swipe and two arrow buttons (the spec), skipping nothing: an unmet foe's silhouette page is
  a stop on the way, so the player can see how many are left in the region and a step never jumps a gap.
- **Take** one more thing from the dex: the page shows its place, `No. 007 · 7 / 13`, so a step reads as progress.
- **Leave** any slider. Thirteen entries do not need one.
- **Here.** Arrow buttons on the heading plate's two ends (`action-button-vellum`, small), disabled (ink-soft, 50 percent) at the first
  and last of the region. A swipe does not cross into the next region (see 5). The swipe animation is the screen's ordinary transition
  (the spec: no animation beyond that).

### 2.8 The completion count

- **What.** The dex shows seen and owned totals, a completion percentage in some games, and gives a reward at thresholds: a diploma
  at full regional completion (Gen 3 and later, from the professor), a shiny charm or item at higher ones. The reward is a thing the
  player shows off. **(recalled)**
- **Take** the count at region level and at journal level (the spec's `BREAKWATER · SEEN 9 / 13 · BEATEN 6`, and `SEEN 9 · BEATEN 6` on
  the FOES row).
- **Leave** the reward for now. A reward is a game-design decision (what would it be, and who gives it), not a UI one; park it as a
  follow-up. The count alone is enough to make the gap visible.
- **Take** a quiet, finished state: when every foe in a region is both beaten and spared (or felled where it cannot be spared) the
  region tab carries a small mark (a filled star in the tab plate). Cheap, and it asks nothing of the data beyond the counts.
- **Here.** The count sits in the region heading's right slot, `eyebrow` type in oxblood, the same slot the remains heading uses for its icon.

## 3. Other games' bestiaries, for contrast

### 3.1 Hollow Knight, the Hunter's Journal

- **What.** One journal of 168 entries (sourced). An entry is created when you first kill the creature, and a deeper one is filled in
  as kills accumulate against a per-entry threshold, so the entry keeps changing as the player keeps fighting. A few pages
  (some corpses, void creatures) open by interacting rather than killing. A completion token (the Hunter's Mark) is given at
  most-complete (sourced: wiki summary). The page has a portrait, a short description and a line of fighting notes.
- **Take** the tiered reveal over time: the page grows with the player's deeds. This is the same shape as met, beaten, spared.
- **Take** the "notes" line as a tone, not a field: the Keeper's voice can carry the lesson (how it fights) inside the story. Out of
  scope as a stat block.
- **Leave** the per-entry kill threshold. Grinding a count would fight the spec's "mercy is a different run", and 204.1's tallies are
  for display.
- **Leave** the flat 168-entry list: one region at a time is the better size on a phone.
- **Here.** The three tiers are three vellum paragraph blocks; the lock text is the same size as the paragraph so the page does not
  jump when it opens.

### 3.2 Monster Hunter World, the Field Guide and research levels

- **What.** Each monster's guide page gains detail as research level rises, and research is earned mostly by gathering tracks and
  clues in the field, not by killing (sourced); a trophy needs full research of every monster at both ranks. Pages show a monster
  diagram with its parts, weaknesses and a size record. **(recalled for layout)**
- **Take** the point that information has an *action* to earn it, shown to the player as a named lack ("research level 2 of 3"). Here:
  `Beat it to hear its story.` and `Spare it to hear the rest.`
- **Leave** the diagram, parts, weaknesses and sizes (out of scope), and the multi-axis research.
- **Here.** Nothing visual; the lesson is the lock line wording in 2.6.

### 3.3 The Witcher 3 bestiary, lore earned by learning

- **What.** A monster's page fills by reading books, hearing folk tales and examining scenes, not by fighting it; the page is largely
  lore plus a hint at weaknesses and a preparation (oils, potions) (sourced from the usability write-up). **(recalled for the details)**
- **Take** the stance: the text is the reward, and it is written to be read, not scanned. This is why the Chapter 1 paragraphs are
  60 to 120 words in the Keeper's voice, and why the entry page shows them at `entry` size (15/22), not shrunk.
- **Leave** the long scrolling category tree and the preparation hints.

### 3.4 Others noted, not studied in depth

Shin Megami Tensei's Demon Compendium (a roster you rebuild by paying, with a recorded entry per demon) and Monster Hunter Stories
2's menus appeared in the same search (https://gamesnet.pages.dev/posts/8-best-bestiaries-in-games). Neither changes a ruling here.

## 4. Summary table

| Pattern | Take or leave | In this game |
|---|---|---|
| Device frame | Leave the gadget, take "an object you carry" | Vellum stack screen, oxblood `KitHeader` |
| Regional dex | Take | Four Act 1 regions |
| National dex | Leave | Only the journal row's totals |
| Fixed numbers | Take | `No. 001` per region, fixed in data |
| List as one column | Leave | Grid, three across |
| Sort and search | Leave (follow-up) | Number order = the map's order |
| Seen against caught | Take, widened to three tiers | met, beaten, spared |
| Silhouette | Take | Ink-soft tint of the portrait on a parchment tile |
| Type, height, weight, cry | Leave | Not shown |
| Habitat | Take as "where met" | Place name from the node |
| Flavour text | Take, three paragraphs | Description, story, mercy story |
| D-pad and swipe stepping | Take | Swipe and two arrows, within a region |
| Slider | Leave | None |
| Completion totals | Take | Region heading and FOES row |
| Completion reward | Leave (follow-up) | A quiet mark on a finished region tab |
| Kill-count thresholds (Hollow Knight) | Leave | Tallies are display only |
| Information earned by action (MHW, Witcher) | Take | Named lock lines |

## 5. Ruling: regions as tabs, a picker, or both

**Both, layered, and only as much of each as the content needs.**

- **Region tabs now.** Act 1 has four regions, a number a tab strip holds: four tabs of about 88 px across 362 px (390 less 14 padding
  each side, 4 px gaps), each a `filter-tab-vellum` plate with the region's short name in `chip` type (`BREAKWATER`, `CHARCOAL`,
  `CRAGS`, `DEEP`). Tabs are a single tap, show the four regions' existence at once (a locked region's tab reads as locked, which
  teaches that there is more), and take no extra screen. The Pokédex's own regional dex is chosen on a menu because it has a dozen
  or more of them; four is below that line.
- **A picker once there is more than one act.** The spec says a later act adds its maps as regions. Past five or six tabs the strip
  stops fitting, so the strip's owner becomes an **act** control above it: a small `ACT 1 ▾` chip in the heading's right slot that
  opens a `menu-panel-vellum` list of acts (a locked act is greyed with its lock line). Each act shows only its own region tabs.
  This is built when a second act places a foe, not before; with one act the chip is not drawn (so there is no dead control).
  204.4 builds the tab strip so its list of regions comes from the `selectBestiary` groups, and keeps the act chip behind a
  `groups.length > 1`-style condition so adding it later is a few lines.
- **Locked region.** A region with no foe placed shows its tab dimmed with a small lock glyph; tapping it opens the page with
  `Not yet walked.` and the region's name, and no grid. It stays tappable so the player learns what it is.
- **Opening region.** The tab of the region the player is in (the spec); if none, the first.
- **Swipe.** The grid page swipes between region tabs (as a tab view does); the entry page's swipe steps entries within the region and
  does not cross. The two must not share a gesture on one screen: the grid is a horizontal pager, the entry is a stepper, and they
  are different screens.

## 6. Sketches at 390 px

Widths: a screen is 390 px; content width 362 px; the grid is three tiles of about 115 px with 8 px gaps.

### 6.1 The journal tab's FOES row

```
 390 px
+--------------------------------------------------+
|  ~~ CHRONICLE ... (existing) ~~                  |
|  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~  |
|                                                  |
|  [*] ERRANDS (existing)                          |
|                                                  |
|  ----------- ornate ink divider ---------------  |
|  [*]  F O E S                    SEEN 9 BEATEN 6 |   oxblood heading plate
|  +------+ +------+ +------+                      |   last three met, 40 px portraits
|  | face | | face | | face |   open the ledger  > |   on parchment, ink name beneath
|  +------+ +------+ +------+                      |
|  Brine-Widow  Tithe-Coll.  Lamplighter           |   `eyebrow`, one line each, clipped
|  ----------- plain ink divider ----------------  |
|  [+] REMAINS (existing)                          |
+--------------------------------------------------+
```

The whole row is one tap target (to the ledger, on the player's region). With nothing met the row shows `No foe met yet.` in the
existing `emptyLine` style and the three portrait slots are absent.

### 6.2 The region choice and the grid

```
+--------------------------------------------------+
| <   [*]  F O E S                SEEN 9 / 13      |  KitHeader (star), oxblood; back at left
|                                                  |
| [BREAKWATER][CHARCOAL ][ CRAGS ][ DEEP  lock ]   |  four filter-tab-vellum plates; active inked
|  ========                                        |  active tab: oxblood underline
|                                                  |
| BREAKWATER  .  SEEN 9 / 13  .  BEATEN 6         |  eyebrow, oxblood
| ------------------------------------------------ |
| +--------------+ +--------------+ +--------------+|
| | No.001  [fh] | | No.002  [oh] | | No.003       ||  number top-left; marks top-right
| |  (portrait)  | |  (portrait)  | |  (silhouette)||  met | beaten+spared | unmet
| |  Foe A      | |  Brine-Widow | |     ???      ||  name in cardName (Fondamento)
| +--------------+ +--------------+ +--------------+|
| | No.004       | | No.005  [fh] | | No.006  (E)  ||  (E) = elite rank pip
| |  (silhouette)| |  (portrait)  | |  (portrait)  ||
| |     ???      | |  ...         | |  ...         ||
| +--------------+ +--------------+ +--------------+|
| ... rows of three, ten more rows only if needed .. |
| +--------------+                                  |
| | No.013  (B)  |   (B) = boss pip, the last tile  |
| +--------------+                                  |
+--------------------------------------------------+
 fh = closed hand (felled, green)   oh = open hand (spared, violet)   marks sit on a vellum-chip
 Locked region (DEEP): the tab is dimmed with a lock; its page reads "Not yet walked." and no grid.
```

Fit: thirteen tiles are five rows; at about 150 px a tile (115 wide plus the name line) the page is under 800 px tall and scrolls in the same `ScrollView` pattern the journal uses. The longest foe name must fit one line at `cardName` 13/16 in 115 px minus padding (about 14 characters), else it clips with an ellipsis; 204.4's screen test checks the longest.

### 6.3 The entry page (a fully told entry, then the locked variants)

```
+--------------------------------------------------+
| <   [*]  No. 002 . 2 / 13          BREAKWATER    |  KitHeader; "7 / 13" reads as progress
|                                                  |
| +----------------------------------------------+ |
| |   arena plate (the region's default)         | |  full width 362 px, 4:3 -> about 270 px tall
| |             (portrait stands here)           | |
| | [<]                                      [>] | |  arrow buttons overlaid at the plate's sides
| +----------------------------------------------+ |
|                                                  |
|   Brine-Widow                       (E) ELITE    |  foeName 20/24; rank chip
|   Met on <place name>                       |  eyebrow: the node's place name
|                                                  |
|  [*] DESCRIPTION                                 |  small oxblood label; vellum block
|  <description, as in enemy.library.ts>         |  entry 15/22 in VELLUM_INK
|                                                  |
|  [*] STORY                                       |
|  <story, 60-120 words> |
|                                                  |
|  [*] MERCY                                       |
|  Not yet told.                                   |  ink-soft, same block height
|  Spare it to hear the rest.                      |
|                                                  |
|  ----------- plain ink divider ----------------  |
|  MET 4 . SPARED 1 . FELLED 2                     |  eyebrow, centred
+--------------------------------------------------+
```

- **Felled only:** description and story open; the mercy block shows `Not yet told.` and `Spare it to hear the rest.`
- **Unmet:** the plate shows the silhouette (no portrait), the name reads `???`, the place line reads `Not yet met.`, and all three
  blocks read `Not yet told.` with their conditions (`Meet it to see it.` for the description, then the two above).
- **Boss that cannot be spared:** the mercy block is absent, not locked, so the page does not promise what cannot come.
- **Longest paragraph:** a 120-word story is about 14 lines at 15/22 over 330 px, or about 310 px; the page is about 1,100 px tall and scrolls. The arrows live on the plate, not a bottom bar, so they stay visible without a fixed footer.

## 7. Where this document differs from the spec's sketch

1. **Regions are tabs now, with an act picker held back** until a second act places a foe (spec left it open).
2. **The silhouette tint is `vellumInkSoft` at about 70 percent, not "one dark tone"**, and sits on parchment, not an arena plate.
3. **The arrow buttons sit on the plate**, and the heading carries `No. 002 . 2 / 13`, so stepping shows place in the region.
4. **A boss that cannot be spared shows no mercy block**, rather than a locked one (spec: "has no mercy story"; this fixes how it looks).
5. **A finished region's tab carries a small star** (quiet completion; no reward, which stays a follow-up).
6. **Marks use `vellumVictory` (felled) and `vellumMercy` (spared)**, the two inks the vellum set already has.

## 8. Follow-ups this research suggests (not built by 204)

- A completion reward for a fully finished region (a Keeper's line or a keepsake); a game decision, not a UI one.
- Sort or filter by "not yet spared" (the replay hook made visible).
- A tap on a tile's marks to explain them, through `TooltipTarget`, as the journal's quest rows do.
