# The final read: every Act 1 line against the story (316.10)

Spec 316, chunk 316.10 (alias SW1j). Read on `main` at `469cfdd7b`, after 316.1 to 316.9
merged (#2072 to #2080). The story is `axiomancer-mechanics/content/story/story-overview.md`,
its 2026-12-20 drafted chapters included; nothing else was read as canon.

## What was read

Every surface the census (`2026-12-20-census.md`) lists, in the order a player meets it:

- the four maps' blurbs, descriptions, arrival lines, fight lines, hazard, rest, dream, cache,
  quest, travel and village lines (`content.ts`, `arrival-lines.ts`, the four `*.layout.ts`);
- the cutscenes: the Breakwater's 22 scenes, each later map's arrival, the vault door and the
  deep stair;
- the screens: village keepers, smiths, rest, cache, hazard, mercy check, death and return,
  game over, combat summary, reveal, relic sources, title, Story page, event fallbacks;
- every placed foe's description, journal, mercy page, mercy lines, final blows and causes,
  and the seven cut foes' text;
- the signatures and the relics that grant them, the story beats, the continents' lines.

## Fixed, with a row in `plan/ballots/story-consistency.md`

| Row | Where | What was wrong |
|---|---|---|
| SC-18 | the sea keep's story beat | "by mercy or by the blade": a boss is never spared |
| SC-19 | the Death Beholder's page | told one lord who bought his piece; three lords hold theirs, and none bought it |
| SC-20 | the Forge's host line (`ld-14`) | the smith spoke in the host's place; Temperance Vosk never spoke |
| SC-21 | the Breakwater's host lines (`bw-t4`, `bw-m5`) | smith lines shown under the host's portrait, Osric Kell twice |
| SC-22 | the gorge bridge (`bc-9`) | the river bridge's count (two hundred and twelve) given again |
| SC-23 | the Toll-Keeper's third DANGER | named for the keep's causeway; he keeps the high pass |
| SC-24 | eleven signature relics | older, shorter rule text than the skill plays, and no skill named |

## Fixed without a row (no line contradicted the story; the line never reached a screen)

- **The later maps' fight lines.** The Charcoal Wood's, Beacon Crags' and Lantern Deep's fight
  nodes carry a written line each, the three door fights naming their lords, and no screen
  showed it: the app has no prelude, and the reveal shows only the foe's own description. They
  now play on the same narrator card as a Breakwater arrival line, before the reveal
  (`LATER_MAP_ARRIVAL_LINES` in `arrival-lines.ts`, pinned in `arrival-lines.engine.test.ts`).
- **`ANVIL_LINE`** was read by no village once each later map took its own line, and is gone.
- **The roster comment** in `enemy.library.ts` listed the cut foes by the places they left; it now
  says who stands where and that seven are placed nowhere.

## The cruelty rotation

The later maps' stops come from the overview's beat sheets, whose stop column runs
1, 2, 1, 3, 1, 4, 1, 5 down each map's nodes in meeting order, with the door fights (and the
glacier shrine and the deep stair) at 5; the Breakwater's per-surface rotation is 316.2's. The
read checked the stops each chunk's pull request recorded against those columns and found them
in order. The lines this chunk rewrote keep their node's stop: `bw-t4` at 4 (the town wagers on
your purse), `bw-m5` at 1, `ld-14` at 4 (the apprentices stamped), `bc-9` at 1. The finish and
cause lines sit at 5.

## Read and left, with the reason

- **The cut foes' text** (the Gallows Crow, Crane-Hook, Lamprey-Knot, Curfew-Ringer,
  Wreck-Picker, Smokehouse Gutter, Toll-Keeper) still names the Breakwater places it was
  written for. None of them is placed, so no player meets a page; the `bw-h2` crane blurb ("It
  has never once swung a man") disagrees only with the cut Crane-Hook's page.
- **The labyrinth (Aporia)** stays as it is, by T's ruling of 2026-12-09 (SC row open,
  Open question 6).
- **The inn's rest offer line** (`REST_INN_OFFER_DESC`) is reachable only at an inn shelter;
  the read found none placed in Act 1 today. It is true where it would stand.
- **Caleb Sowerby's first free night** (`cw-15`) is the beat sheet's own line.

## The guards

- `scripts/no-content-placeholders.test.mjs` (A10) fails on a `[content]` or
  `[NPC Content Needed]` mark in shipping source outside `MapEvents/types.ts`, which defines the
  mark. The mobile per-file count ratchet it replaces is retired.
- `scripts/check-prose.mjs` (A12) now lints the continents' lines (`starting-world.ts`) and a new
  `narration.copy.ts`, which holds the Narrator's lines from the title, event, hazard, Story page
  and map presenters, plus the rest screen's offer lines.
