# 332 — The Breakwater's hazards are named for their places

> Five Breakwater hazards get a name and a set of lines that belong to the ground they stand on, and the chapel's stand-in puzzle becomes its puzzle.

## Why

### Sources

- **T's calls, 2026-12-24** (attended session on the "Chapter 1 gap map" of 2026-12-23, gaps 7 and 16):
  - **Names:** T picked "Use the 5 drafts" (drafted by a second agent, approved as written; T can still edit them on the PR). The wreck and the tower switchbacks keep theirs.
  - **The lines:** each renamed hazard needs its own set of lines, because the pooled ones speak of the old name. T picked "Agent drafts, I approve by merging".
  - **The chapel's puzzle:** keep the stand-in as the real pick.
- **Candidates promoted in part:** "Release marks" (`plan/CANDIDATES.md`, 2026-11-14), its chapel half. Its version half is stale: `app.json` and `package.json` both read 1.9.8.
- **Decisions:** D88 and D99 (game writing is built only from what T wrote or approved); T, 2026-11-08 (a content PR is approved only by T's merge). T's 2026-10-24 call "no authored set now" was about a random puzzle per node and is not reversed: the puzzles stay as they are.

### What exists (read in code, 2026-12-24, at d20315b)

- **Seven hazard nodes**, one puzzle each (`World/Continents/Coastal-Village/breakwater-puzzles.ts`, `BREAKWATER_HAZARD_PUZZLES`). A puzzle candidate takes its title from the pooled hazard it was cut from (`World/Hazard/puzzle/hazard-puzzle.candidates.ts`, `title: getHazardDef(hazardId).title`).
- **A pooled hazard** (`World/Hazard/hazard.content.ts`, `HazardDef`) carries a title and nine lines: `scenario`, `intro`, `boardHeadline`, `safeBoardNote`, `riskBoardNote`, `safeRouteName`, `riskRouteName`, `safeRouteDesc`, `riskRouteDesc`.
- **The screen** shows the place as the title and the hazard's title under it, then the pooled lines (`axiomancer-mobile/state/presenters/hazard-puzzle.engine.ts`). So River meadow reads "River meadow / THE LOOSED DOGS / THE PACK CLOSES".
- **Each place already has one line of its own**, approved (`World/MapEvents/content.ts`, the Breakwater hazard lines keyed by node).
- **The chapel** (`bw-l2`) is pinned to rank 19 of the difficulty curve, between the back lanes (18) and the tower switchbacks (20), "a placeholder pick until T chooses" (`BREAKWATER_PINNED_HAZARD_RANKS`). It plays `cand-cost-hard-06`.

| Node | Place | Title today | Title after |
|---|---|---|---|
| `bw-h4` | The wreck | THE RISING WATER | unchanged |
| `bw-d4` | Tower switchbacks | THE FAILING LEDGE | unchanged |
| `bw-m2` | River meadow | THE LOOSED DOGS | THE SOFT GROUND |
| `bw-p1` | Foothills | THE CREEPING ROT | THE PULLED CAIRNS |
| `bw-m4` | Manor road | THE ASHFALL | THE BLACK RUTS |
| `bw-t5` | Back lanes | THE FAMINE MARCH | THE UNLIT LANES |
| `bw-l2` | Clifftop chapel | THE FAMINE MARCH | THE OPEN SEAM |

## Design

- **A per-node text set.** A new table in `World/MapEvents/content.ts`, keyed by node id, gives a Breakwater hazard node its own title and its own nine lines (the `HazardDef` text fields, no numbers). A node the table misses keeps the pooled text, so the wreck and the tower switchbacks need no entry.
- **Where it is read.** The engine resolves "the text of the hazard at this node" in one function that returns the node's set when there is one and the pooled hazard's otherwise. The mobile presenter, the chapter content listing (`World/chapter1-content.ts`, `chapterHazards`) and the Compendium read through it. Nothing reads `getHazardDef(...).title` for a Breakwater node directly any more.
- **The puzzles do not change.** Hands, dice, goals, bands, the curve ranks and the sim-pinned picks stay byte for byte; only words move. The puzzle's play-log id stays the candidate id.
- **The writing.** The builder drafts the five sets (45 lines) in the Narrator's voice, each from its place's existing line, and they pass `scripts/check-prose.mjs`. Route names and board notes say what the player does on that ground (the meadow's silt, the foothills' scree, the manor road's ruts, the lanes' greased cobbles, the chapel's opened floor). The PR is labelled `content` and waits for T's merge; T edits lines on the PR.
- **The chapel.** The words "A placeholder pick until T chooses the chapel's puzzle" leave the comment in `breakwater-puzzles.ts`; the pin and the candidate stay. The comment says T kept it on 2026-12-24.

### Decisions made upfront (do not ask)

- Titles are stored in capitals, as every hazard title is.
- The pooled hazards (`hazard.content.ts`) are not edited: other maps draw them.
- No new art. The hazard screen draws no picture today.

## Acceptance

- **A1** The five nodes in the table show their new title on the hazard screen, in the chapter content listing and in the Compendium; the wreck and the tower switchbacks are unchanged.
- **A2** Each of the five has all nine lines of its own, and no line shown at those nodes comes from the pooled hazard. A test walks every Breakwater hazard node and fails on a missing field.
- **A3** No two Breakwater hazard nodes share a title.
- **A4** Every candidate's hand, dice, goals and bands, the curve ranks and `docs/reports/hazard-puzzle-curve.md` are unchanged by this spec.
- **A5** The chapel's comment no longer calls its puzzle a placeholder, and its pin is rank 19.

## Open questions

None. T answered every call on 2026-12-24; the 45 lines are approved by T's merge of the content PR.

## Chunks

Measure: 5 open · 0 closed · next A6

- [ ] **332.1** Five names, five sets of lines, and the chapel's pick made real · M · closes A1, A2, A3, A4, A5 · needs — · alias: HN1a
  - Owns: `World/MapEvents/content.ts` (the new table), the resolving function beside the hazard puzzle code, `World/chapter1-content.ts` (`chapterHazards`), `World/Continents/Coastal-Village/breakwater-puzzles.ts` (the comment), mobile `state/presenters/hazard-puzzle.engine.ts` and whichever Compendium presenter prints a hazard title, their tests.
  - Game writing: label the PR `content`; T merges. Run `npm run lint:content` and `scripts/check-prose.mjs`.
  - Read footgun `node-repoint-pinned-outside-world`: run the full mechanics and mobile gates, not a subset.
