# 204 — The Foes ledger: every foe met, its description and its story

> The journal tab gains a FOES page that works like a Pokédex, split by region: every foe the run can meet has a number, a silhouette until you meet it, its portrait and description once you have, a paragraph of its story once you have beaten it, and a second paragraph once you have spared it. A research pass on how the Pokédex looks and works comes first. Each Chapter 1 foe's two paragraphs are written in the house voice and land without a ballot.

## Why

### Sources

- **T, 2026-12-08, in `/oversight`:** "Plot a change where we make a description of the enemy and a paragraph of backstory. Then add an "Enemy" button/section to the quest/journal tab where it is essentially a PokeDex of the enemies. (Consider the UI/UX of a PokeDex when plotting this)."
- **T, 2026-12-08, on PR #1904:** "Make sure in the plot there's a research pass for the UI/UX to function (and look) very much like a PokeDex, separated at a high level by region." And: "spare is not every time. So we can have it where once defeated, they get the backstory. BUT we can have an extra backstory provided if they're spared as well. This encourages replayability." And: "Don't bother with another ballot, just fill it in with our voice."
- **The blind read of the game's text** (2026-12-08, `narrative-all.md` read alone by a separate agent): the Chapter 1 foes are among the strongest carriers of the story (the Brine-Widow is the hulk's rule, the Tithe-Collector names the Owed, the Lamplighter plays out the sale), but a player sees that text only in passing, on the reveal and the aftermath.
- **The story** (`axiomancer-mechanics/content/story/story-overview.md`, The Carried Light, T 2026-11-12): ruling 4, mercy is given "in the dark, by hand"; ruling 13, a foe's approved portrait is canon for how it looks.

### What exists today

- **Descriptions.** Every foe in `axiomancer-mechanics/src/Enemy/enemy.library.ts` has a `description`; the thirteen Chapter 1 foes' were approved by T on 2026-11-13 (`plan/ballots/narrator-enemies.md`, rounds 2 to 4).
- **Backstory.** `Enemy.journalEntry?: CodexEntry` (`{ id, title, body }`). Three foes carry one: the Saint Beneath (T's approved J-01), and Green Jelly and the Death Beholder (text from before the current story; spec 177 removes those two).
- **Memory across runs.** `GameState.codex: CodexState` carries `unlockedEntries` (a spared foe's `journalEntry.id`, appended by the END_COMBAT reducer) and `defeatedEnemies` (slugs of foes beaten, spared or finished; `src/Game/defeat-ledger.ts`). A run end carries the codex over. Nothing records a foe that was met and not beaten.
- **No screen shows any of it.** The journal tab (`axiomancer-mobile/app/(tabs)/memoir/index.tsx`, `state/presenters/memoir.engine.ts`) has three sections: chronicle, quests, remains. `unlockedEntries` is read only by the dev inspector.
- **Portraits.** `Enemy.portraitAsset` names a file under `axiomancer-mobile/assets/images/enemies/` (webp).
- **The roster.** Chapter 1's foes are placed by `BW_ENCOUNTER_FOES` and `BW_ELITE_DRAWS` in `World/MapEvents/content.ts`, and the boss at `bw-k2`. Later maps place their own; seven coastal foes are placed by no map and wait for the Enemy revamp (134.5, T 2026-12-07).

## Design

- **Research first.** Before any screen is built, a research pass studies how the Pokédex looks and works across its generations (the handheld device frame, the regional dexes and the national one, the list and its numbering, seen against caught, the silhouette of an unseen entry, the entry page's portrait, type, habitat and flavour text, how you step between entries, the completion count) and writes `docs/research/foes-ledger-ux.md`: what each pattern is, which to take, which to leave, and how each maps onto this game's look (the journal tab's vellum, the oxblood heading, the arena plates). The grid and entry chunks build to that document. Where it differs from the sketch below, the document wins, and the PR that lands it says where.
- **Regions at the top.** The ledger is split by region first, as the Pokédex has a dex per region: Act 1's four maps (the Breakwater, the Charcoal Wood, the Beacon Crags, the Lantern Deep) are the four regions, each its own page with its own count (`BREAKWATER · SEEN 9 / 13 · BEATEN 6`). A later act adds its maps as regions. A region with no foe placed yet shows locked. The research pass rules whether regions are tabs, a region picker before the list, or both.
- **The entry point.** The journal tab gains a FOES row between quests and remains: the label, a small row of the last three foes met as portraits, and the total `SEEN 9 · BEATEN 6`. Tapping it opens the Foes ledger, a stack screen (`app/foes/`), like the quest screen, on the region the player is in.
- **The list.**
  - One entry per foe the region's map places, numbered `No. 001` upward within the region, in the order the map meets them (normals, then elites, then the boss). The numbers are fixed in data, so a later foe never renumbers an earlier one.
  - A grid of tiles, three across at 390 px. A foe never met is a dark silhouette of its portrait with `???` and its number. A foe met shows its portrait and name. A foe beaten adds a mark in the tile's corner: a closed hand once felled, an open hand once spared, both when both.
  - Elites and bosses carry a rank pip on the tile, so a boss reads as a boss in the grid.
- **The entry page.**
  - Top: the large portrait on its region's arena plate (spec 146), the number, the name and the rank.
  - Then: where it was met (the place name, from the node it fought on), the description (once met), the story (once beaten) and the mercy story (once spared). A paragraph not yet told shows `Not yet told.` and the condition that tells it (`Beat it to hear its story.`, `Spare it to hear the rest.`).
  - Last: the tallies, `MET 4 · SPARED 1 · FELLED 2`, across every run.
  - Swipe left and right (and two arrow buttons) step to the next and previous entry in the region's number order, skipping nothing: an unmet foe shows its silhouette page.
- **What unlocks what (T, 2026-12-08).** Meeting a foe (its fight starts) shows its name, portrait and description. Beating it either way, sparing or felling, tells its story. Sparing it tells a second paragraph, its mercy story, which only mercy hears (ruling 4). Mercy is not on offer every fight, so the second paragraph is a reason to meet a foe again on a later run. A boss that cannot be spared has no mercy story.
- **The new state.** `CodexState` gains an optional `foes?: Record<EnemySlug, { met: number; spared: number; felled: number }>`, written by the reducer at combat start (met) and END_COMBAT (spared or felled). The story is told when `spared + felled > 0`; the mercy story when `spared > 0`. An old save reads as none met, and its `defeatedEnemies` and `unlockedEntries` seed the tallies (a slug in `defeatedEnemies` counts as felled once; a foe whose `journalEntry.id` is in `unlockedEntries` counts as spared once). Carried across runs with the rest of the codex.
- **The text.**
  - The description is the foe's `description` as today; the Chapter 1 thirteen are approved and stay [T to confirm #1].
  - The story is the foe's `journalEntry.body`: who or what it was before and how it came to the place it fights.
  - The mercy story is a new optional field, `Enemy.mercyEntry?: CodexEntry`: what mercy shows of it. It is told by a spare, so it is what the foe says or does when let go, or what it was before its story's turn. It adds to the story, never repeats it.
  - Both are one paragraph, 60 to 120 words, in the Keeper's voice under the narrate skill's Narrator rules (no sentence over 40 words), true to the story's rulings and to the foe's portrait, naming no person or place the Chapter 1 text does not. Each entry's `title` is the foe's name.
- **Writing, without a ballot (T, 2026-12-08).** The chunk that writes the Chapter 1 paragraphs lands them straight into the game. It writes one story and one mercy story for each of the thirteen (the Saint Beneath keeps J-01 as his story; he gets a mercy story only if he can be spared). T reads them in the ledger on the phone; a line T wants changed goes through `/bug` or `/plot`.
- **Fit and look.** The grid and the entry page are checked at 390 px with the longest paragraph. The silhouette is the portrait drawn in one dark tone (a tint over the image's alpha), so no second art file is needed.

### Decisions made upfront (do not ask)

- Only foes a map places are listed [T to confirm #2]; the seven unplaced coastal foes, Float-Eye, Green Jelly and the Death Beholder join when a map places them.
- No sound, no animation beyond the screen's ordinary transition, no search box (the research pass may propose them as a follow-up, not build them).
- Backstory for later chapters' foes is written with those foes, in the enemy sessions (134.5), not here.

### Out of scope

- A foe's moves, stats or weaknesses on the entry page.
- Art: no new portraits; a foe with none shows a plain silhouette shape.
- Any change to combat, the mercy check or its rewards.

## Acceptance

- **A1** `CodexState.foes` records, per foe slug, the times met, spared and felled, across runs; an old save loads with tallies seeded from `defeatedEnemies` and `unlockedEntries`; a reducer test pins met at combat start and spared or felled at its end.
- **A2** `selectBestiary` (mechanics) returns every Act 1 placed foe grouped by region, in fixed number order within it, with its rank and state (unmet, met, beaten; story told or not; mercy story told or not), and a test pins the Breakwater's thirteen and their numbers.
- **A3** `docs/research/foes-ledger-ux.md` names the Pokédex patterns studied (with the generations and sources it drew on), says which this ledger takes and which it leaves and why, and sketches the region choice, the grid and the entry page at 390 px in this game's look.
- **A4** Each Chapter 1 foe has a story (`journalEntry`) and, if it can be spared, a mercy story (`mercyEntry`) in `enemy.library.ts`, each 60 to 120 words with no sentence over 40; the Saint Beneath's story is J-01 word for word; `scripts/check-prose.mjs` reads both fields under the Narrator rules.
- **A5** The journal tab shows the FOES row with the seen and beaten totals and the last three foes met, and it opens the Foes ledger on the player's region.
- **A6** The Foes ledger is split by region and lists every placed foe of a region as a numbered tile (silhouette and `???` unmet, portrait and name met, the felled and spared marks, a rank pip on elites and bosses), built to the research document; a screen test covers all three tile states and a locked region.
- **A7** The entry page shows the portrait, number, name, rank, where it was met, the description, the story and the mercy story or `Not yet told.` with the condition for each, and the tallies, and steps to the next and previous entry by swipe and by button; a screen test covers a fully told entry, a felled-only entry and an unmet one.

## Open questions

1. [T to confirm #1] The thirteen approved Chapter 1 descriptions stay as the description; only the two paragraphs are new. Or: redraft the descriptions shorter (one line, what it looks like) beside them.
2. [T to confirm #2] The ledger lists only foes a map places, numbered by the map's order. Or: every foe in the library, the unplaced ones at the end of their region.

## Chunks

Measure: 7 open · 0 closed · next A8

- [ ] **204.1** The codex counts every foe met, spared and felled · S · closes A1, A2 · needs — · alias: FL1a
  - `axiomancer-mechanics/src/Game/types.ts` (`CodexState.foes`), `game.reducer.ts` (met at combat start, spared or felled at END_COMBAT, beside `defeatedEnemies`), `game.migrate.ts` (an absent field reads as seeded from `defeatedEnemies` and `unlockedEntries`), `src/Enemy/types.ts` (`mercyEntry?: CodexEntry`), and `src/Game/bestiary.ts` (new): `selectBestiary(state)` over the placed roster (`BW_ENCOUNTER_FOES`, `BW_ELITE_DRAWS`, the boss nodes, and each later map's foes) grouped by region, with the fixed numbers in a table in the same file.
  - Measure: the reducer, migration and bestiary tests pass; an old save fixture loads with seeded tallies.
- [ ] **204.2** Research: how the Pokédex looks and works, for the Foes ledger · S · closes A3 · needs — · alias: FL1b
  - `docs/research/foes-ledger-ux.md` (new), through the scout agent (`.claude/agents/scout.md`) for the web sources: the Pokédex across its generations (device frame, regional and national dexes, numbering, seen and caught, silhouettes, the entry page, stepping, completion), and two or three other games' bestiaries for contrast. Each pattern: what it is, take or leave, why, and how it looks in this game's journal style. A 390 px sketch (ASCII or a static HTML mock under `docs/research/`) of the region choice, the grid and the entry page.
  - Measure: the document covers each pattern listed in the Design's first bullet and rules on tabs or picker for regions.
- [ ] **204.3** The Chapter 1 foes' stories and mercy stories, in the house voice · M · closes A4 · needs 204.1 · alias: FL1c
  - `axiomancer-mechanics/src/Enemy/enemy.library.ts`: for each of the thirteen Chapter 1 foes a `journalEntry` (`id` `journal-<slug>`, `title` its name; the Saint Beneath keeps J-01) and, if it can be spared, a `mercyEntry` (`id` `mercy-<slug>`), written under the Narrator rules (`.claude/skills/narrate/SKILL.md`), the story's rulings (`story-overview.md`), the foe's approved description and portrait, and the scene of the place it fights. No ballot: the text lands as written.
  - `scripts/check-prose.mjs` reads both fields; a test checks each Chapter 1 foe has its story, and its mercy story when it can be spared.
  - Measure: the test and `check-prose` pass; the PR body quotes every paragraph so T can read them in one place.
- [ ] **204.4** The FOES row and the Foes ledger's regions and grid · M · closes A5, A6 · needs 204.1, 204.2 · alias: FL1d
  - `axiomancer-mobile/state/presenters/memoir.engine.ts` (the row's totals and last three), `app/(tabs)/memoir/index.tsx` (the row), `state/presenters/foes.engine.ts` (new, the view-model over `selectBestiary`), `app/foes/index.tsx` (new, the region choice and the grid, built to `docs/research/foes-ledger-ux.md`), a silhouette portrait component, and screen tests.
  - Measure: the tests pass; 390 px screenshots of the journal row, of a region's grid with all three tile states, and of a locked region are in the PR.
- [ ] **204.5** The foe's entry page · M · closes A7 · needs 204.4 · alias: FL1e
  - `app/foes/[slug].tsx` (new), the entry view-model in `foes.engine.ts`, swipe and arrow stepping in the region's number order, `Not yet told.` with its condition for each paragraph, the tallies; screen tests for a fully told, a felled-only and an unmet entry.
  - Measure: the tests pass; 390 px screenshots of a fully told entry with the longest paragraph, a felled-only entry and an unmet entry are in the PR.
