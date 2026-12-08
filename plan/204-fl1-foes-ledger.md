# 204 — The Foes ledger: every foe met, its description and its story

> The journal tab gains a FOES page that works like a field guide: every foe the run can meet has a number, a silhouette until you meet it, its portrait and description once you have, and a paragraph of its story once you have beaten it. Each Chapter 1 foe gets that paragraph, drafted by the Narrator and approved by T.

## Why

### Sources

- **T, 2026-12-08, in `/oversight`:** "Plot a change where we make a description of the enemy and a paragraph of backstory. Then add an "Enemy" button/section to the quest/journal tab where it is essentially a PokeDex of the enemies. (Consider the UI/UX of a PokeDex when plotting this)."
- **The blind read of the game's text** (2026-12-08, `narrative-all.md` read alone by a separate agent): the Chapter 1 foes are among the strongest carriers of the story (the Brine-Widow is the hulk's rule, the Tithe-Collector names the Owed, the Lamplighter plays out the sale), but a player sees that text only in passing, on the reveal and the aftermath.
- **The story** (`axiomancer-mechanics/content/story/story-overview.md`, The Carried Light, T 2026-11-12): ruling 4, mercy is given "in the dark, by hand"; ruling 13, a foe's approved portrait is canon for how it looks.

### What exists today

- **Descriptions.** Every foe in `axiomancer-mechanics/src/Enemy/enemy.library.ts` has a `description`; the thirteen Chapter 1 foes' were approved by T on 2026-11-13 (`plan/ballots/narrator-enemies.md`, rounds 2 to 4).
- **Backstory.** `Enemy.journalEntry?: CodexEntry` (`{ id, title, body }`). Three foes carry one: the Saint Beneath (T's approved J-01), and Green Jelly and the Death Beholder (text from before the current story).
- **Memory across runs.** `GameState.codex: CodexState` carries `unlockedEntries` (a spared foe's `journalEntry.id`, appended by the END_COMBAT reducer) and `defeatedEnemies` (slugs of foes beaten, spared or finished; `src/Game/defeat-ledger.ts`). A run end carries the codex over. Nothing records a foe that was met and not beaten.
- **No screen shows any of it.** The journal tab (`axiomancer-mobile/app/(tabs)/memoir/index.tsx`, `state/presenters/memoir.engine.ts`) has three sections: chronicle, quests, remains. `unlockedEntries` is read only by the dev inspector.
- **Portraits.** `Enemy.portraitAsset` names a file under `axiomancer-mobile/assets/images/enemies/` (webp).
- **The roster.** Chapter 1's foes are placed by `BW_ENCOUNTER_FOES` and `BW_ELITE_DRAWS` in `World/MapEvents/content.ts`, and the boss at `bw-k2`. Later maps place their own; seven coastal foes are placed by no map and wait for the Enemy revamp (134.5, T 2026-12-07).

## Design

- **The entry point.** The journal tab gains a FOES row between quests and remains: the label, a small row of the last three foes met as portraits, and the counts `SEEN 9 · BEATEN 6` (the field guide's "seen" and "caught"). Tapping it opens the Foes ledger, a stack screen (`app/foes/`), like the quest screen.
- **The list.**
  - One entry per foe the Act 1 maps place, numbered `No. 001` upward in the order the maps meet them (the Breakwater's normals, then its elites, then its boss, then the Charcoal Wood, and so on); the numbers are fixed in data, so a later chapter's foes never renumber Chapter 1's.
  - A chip row filters by map (Breakwater, Charcoal Wood, Beacon Crags, Lantern Deep); a map with no placed foe is not shown.
  - A grid of tiles, three across at 390 px. A foe never met is a dark silhouette of its portrait with `???` and its number. A foe met shows its portrait and name. A foe beaten adds a mark in the tile's corner: an open hand if the run ever spared it, a closed one if it was only ever finished.
  - Elites and bosses carry a rank pip on the tile, so a boss reads as a boss in the grid.
- **The entry page.**
  - Top: the large portrait on its arena plate (spec 146's plate for the map it was met on), the number, the name and the rank.
  - Then: where it was met (map and place name, from the node it fought on), the description (once seen), and the story paragraph (once unlocked, below); until then the paragraph's place reads `Not yet told.` with the condition that tells it.
  - Last: the tallies, `MET 4 · SPARED 1 · FELLED 2`, across every run.
  - Swipe left and right (and two arrow buttons) step to the next and previous entry in number order, skipping nothing: an unmet foe shows its silhouette page.
- **What unlocks what** [T to confirm #1]. Meeting a foe (its fight starts) shows its name, portrait and description. Beating it tells its story: sparing it, or for a boss beating it, unlocks the paragraph, as `unlockedEntries` does today; finishing a normal or an elite without ever sparing it leaves the paragraph untold. Mercy is the one way to hear a foe out (ruling 4).
- **The new state.** `CodexState` gains an optional `foes?: Record<EnemySlug, { met: number; spared: number; felled: number }>`, written by the reducer at combat start (met) and END_COMBAT (spared or felled). An old save reads as none met; `defeatedEnemies` stays as it is and is derived-compatible. Carried across runs with the rest of the codex.
- **The text.** Each foe's description is its `description` as today (the Chapter 1 thirteen are approved and are not redrafted) [T to confirm #2]. Each foe's story is its `journalEntry.body`: one paragraph, 60 to 120 words, in the Keeper's voice (the narrate skill's Narrator rules: no sentence over 40 words), telling who or what it was before and how it came to the place it fights, true to the story's rulings and to its portrait. The entry's `title` is the foe's name.
- **Drafting.** The Narrator drafts two paragraphs (a and b) for each of the twelve Chapter 1 foes without an approved one (the Saint Beneath keeps J-01), on a `voice` ballot at the cruelty stop of its scene rotation; T picks a or b per foe and may note a line to change. Nothing reaches the game until T's verdict.
- **Fit and look.** The grid and the entry page are checked at 390 px with the longest approved paragraph. Fonts, the vellum plate and the oxblood heading follow the journal tab's existing look. The silhouette is the portrait drawn in one dark tone (a tint over the image's alpha), so no second art file is needed.

### Decisions made upfront (do not ask)

- Only foes a map places are listed; the seven unplaced coastal foes, Float-Eye, Green Jelly and the Death Beholder join when a map places them.
- No sound, no animation beyond the screen's ordinary transition, no search box.
- Backstory for later chapters' foes is written with those foes, in the enemy sessions (134.5), not here.

### Out of scope

- A foe's moves, stats or weaknesses on the entry page.
- Art: no new portraits; a foe with none shows a plain silhouette shape.
- Any change to combat, the mercy check or its rewards.

## Acceptance

- **A1** `CodexState.foes` records, per foe slug, the times met, spared and felled, across runs; an old save loads with it empty; a reducer test pins met at combat start and spared or felled at its end.
- **A2** `selectBestiary` (mechanics) returns every Act 1 placed foe in fixed number order with its map, rank and state (unmet, met, beaten; story told or not), and a test pins Chapter 1's thirteen and their numbers.
- **A3** Round 1 of `plan/ballots/narrator-foe-stories.md` drafts two story paragraphs for each of the twelve Chapter 1 foes without an approved one, each 60 to 120 words with no sentence over 40 words, on a ballot listed in `plan/ballots/index.html`.
- **A4** T's verdict on the foe stories is in the ledger (attended).
- **A5** Each approved story is its foe's `journalEntry` in `enemy.library.ts`, word for word; a foe with none approved keeps none; a test checks each Chapter 1 foe against the ledger.
- **A6** The journal tab shows the FOES row with the seen and beaten counts and the last three foes met, and it opens the Foes ledger.
- **A7** The Foes ledger lists every placed foe as a numbered tile (silhouette and `???` unmet, portrait and name met, the spared or felled mark beaten, a rank pip on elites and bosses), filtered by map; a screen test covers all three states.
- **A8** The entry page shows the portrait, number, name, rank, where it was met, the description, the story or `Not yet told.` with its condition, and the tallies, and steps to the next and previous entry by swipe and by button; a screen test covers a told and an untold entry.

## Open questions

1. [T to confirm #1] A foe's story is told when you spare it (a boss's when you beat it); finishing it does not tell it. Or: any win tells it; or the first win tells the description and a spare tells the story.
2. [T to confirm #2] The thirteen approved Chapter 1 descriptions stay as the description; only the story paragraph is new. Or: redraft the descriptions shorter (one line, what it looks like) beside the new paragraph.
3. [T to confirm #3] The ledger lists only foes a map places, numbered by the maps' order. Or: every foe in the library, the unplaced ones at the end.

## Chunks

Measure: 8 open · 0 closed · next A9

- [ ] **204.1** The codex counts every foe met, spared and felled · S · closes A1, A2 · needs — · alias: FL1a
  - `axiomancer-mechanics/src/Game/types.ts` (`CodexState.foes`), `game.reducer.ts` (met at combat start, spared or felled at END_COMBAT, beside `defeatedEnemies`), the save migration (an absent field reads as empty), and `src/Game/bestiary.ts` (new): `selectBestiary(state)` over the placed roster (`BW_ENCOUNTER_FOES`, `BW_ELITE_DRAWS`, the boss nodes, and each later map's foes) with the fixed numbers in a table in the same file.
  - Measure: the reducer and bestiary tests pass; an old save fixture loads.
- [ ] **204.2** Round 1: the Chapter 1 foes' stories drafted for T's ballot · M · closes A3 · needs — · alias: FL1b
  - `plan/ballots/narrator-foe-stories.md` (the ledger: per foe, its approved description, its portrait, its scene and place, and drafts a and b) and `narrator-foe-stories.ballot.html` from `ballot-shell.html`, listed in `plan/ballots/index.html` (kind `voice`), through `/narrate` (`.claude/skills/narrate/SKILL.md`).
  - Each paragraph keeps to the story's rulings (`story-overview.md`) and to the foe's portrait, and names no person or place the Chapter 1 text does not.
  - Measure: the ballot opens with twelve slots and two drafts each, every paragraph 60 to 120 words and every sentence within 40.
- [ ] **204.3** T rules on the foe stories (attended) · S · closes A4 · needs 204.2 · alias: FL1c
  - T votes (a or b per foe, a note per line to change); the session writes each verdict under the ledger's `## Verdicts` (`plan/ballots/README.md`, "When T pastes results").
  - Measure: every slot is approved with its final text, rejected, or left for later, by T's word.
- [ ] **204.4** The approved foe stories in the game · S · closes A5 · needs 204.3 · alias: FL1d
  - `axiomancer-mechanics/src/Enemy/enemy.library.ts`: each approved paragraph as the foe's `journalEntry` (`id` `journal-<slug>`, `title` its name), word for word; `scripts/check-prose.mjs` reads the field under the Narrator rules; a test against the ledger.
  - Measure: the test passes on main's content; `check-prose` passes.
- [ ] **204.5** The FOES row and the Foes ledger grid · M · closes A6, A7 · needs 204.1 · alias: FL1e
  - `axiomancer-mobile/state/presenters/memoir.engine.ts` (the row's counts and last three), `app/(tabs)/memoir/index.tsx` (the row), `state/presenters/foes.engine.ts` (new, the grid's view-model over `selectBestiary`), `app/foes/index.tsx` (new, the grid and map chips), a silhouette portrait component, and screen tests.
  - Measure: the tests pass; 390 px screenshots of the journal row and of a grid with all three tile states are in the PR.
- [ ] **204.6** The foe's entry page · M · closes A8 · needs 204.5 · alias: FL1f
  - `app/foes/[slug].tsx` (new), the entry view-model in `foes.engine.ts`, swipe and arrow stepping in number order, `Not yet told.` with its condition, the tallies; screen tests for a told and an untold entry.
  - Measure: the tests pass; 390 px screenshots of a told entry with the longest approved paragraph and of an unmet entry are in the PR.
