# Chapter 1 (the Breakwater): missing content index

Checked against `origin/main` for v2.0.0, 2026-12-26.

| category | count |
|---|---|
| TEXT (`[content]` or placeholder words) | 0 |
| ART (no picture of its own; section 2) | 0 |
| DESIGN PICKS (section 3) | 1 |
| **Total** | **1** |

Pieces that ship and are to be replaced later are not counted: the art in 2.1 and the sound in section 4. The words the plan 342 to 344 builds added on 2026-12-26 ship as drafts (T, 2026-12-26).

This covers T-owned content only: the Breakwater and the River Bridge crossing that closes Chapter 1. Card health passes (spec 323) are not content gaps and are not listed.

## 1. TEXT

Nothing is missing.

- `[content]` appears in no shipped Chapter 1 string. In `axiomancer-mechanics/src` and the app it is left only in test fixtures and in the constant `CACHE_ACTION_PLACEHOLDER` (`World/MapEvents/types.ts`), which only the hidden labyrinth's caches still use.
- `CONTENT_PLACEHOLDER_SLOTS` (`axiomancer-mobile/state/presenters/content-placeholders.ts`) is empty.

Every group the 2026-12-19 index listed now holds words:

| group | where the words are |
|---|---|
| Map description | `World/Continents/Coastal-Village/breakwater-chapter.ts` |
| 18 arrival lines | `BREAKWATER_ARRIVAL_LINES`, `World/MapEvents/arrival-lines.ts` |
| Quest objectives | `World/breakwater-chapter.questline.ts` |
| Quest node cards | `QUEST_NODES`, `World/MapEvents/content.ts` |
| Rest descriptions and dreams | `BREAKWATER_REST_LINES`, `BREAKWATER_REST_DREAMS`, same file |
| Hazard descriptions | `BREAKWATER_HAZARD_LINES`, same file |
| Hazard rules lines | `axiomancer-mobile/state/presenters/hazard-rules.copy.ts` |
| Village, innkeeper, shopkeeper, smith | `village.copy.ts`, `blacksmith.copy.ts` in `state/presenters` |
| Loot cache descriptions and actions | `COAST_LOOT_CACHES`, `World/MapEvents/content.ts` |
| Travel prompts | `TRAVEL`, same file |
| Charcoal Wood opening and its map blurb | `cwArrival`, same file; `state/exploration-maps/charcoal-wood.layout.ts` |
| Death, game over, defeat causes | `death-return.copy.ts`, `game-over.copy.ts`, `components/combat/encounter/combat-summary.copy.ts` |
| Item reward eyebrows | `relic-source.copy.ts` |

The 43 map blurbs are final (T, 2026-12-20). Every foe's description, journal and aftermath lines are held by `Enemy/e2e/aftermath-lines.engine.test.ts`.

## 2. ART

Every image in the game is AI-generated or open source or public domain, and credited (T, 2026-12-21); the records are each directory's `provenance.json` under `axiomancer-mobile/assets/images/`.

### 2.1 Accepted until Chapter 4 is finished

T, 2026-12-22: the 2026-12-21 swap (PR #2094) serves until Chapter 4 is finished. None of these blocks v2.0.0.

- The cutscene narrator figure.
- The cutscene scene pictures, including the ones several nodes share.
- The bridge travel picture (`bw-b2`).
- The map edge fog.
- The Penitent's Brooch and Brimming Locket icons (picks accepted on PR #2094).

### 2.2 No picture of its own

Nothing is missing. The grey cards Blow, Ward and Word and the Barnacle have had their own paintings since PR #2196 (2026-12-23); `axiomancer-mobile/assets/images/cards/index.ts` maps them.

## 3. DESIGN PICKS

| item | what is needed | file |
|---|---|---|
| Hazard puzzle for the Clifftop chapel (`bw-l2`) | T's pick; it is pinned to `cand-cost-hard-06` until then (D194) | `axiomancer-mechanics/src/World/Continents/Coastal-Village/breakwater-puzzles.ts` |

Settled since the last index:

- The quest relics, Ruby Signet and Mirror Brooch: T approved the quest rewards on 2026-11-12 (`plan/ballots/narrator-chapter1.md`, W-01 to W-06).
- The iOS App Store Connect id: T dropped the iPhone track on 2026-11-29 (chunks 129.2 and 129.4), so v2.0.0 does not need it. The placeholder stays in `axiomancer-mobile/eas.json`.

## 4. SOUND

None of these blocks v2.0.0.

- The seven fight and hazard sounds are public-domain placeholders for Act 1 (D234; `axiomancer-mobile/assets/audio/provenance.json`).
- The map theme and the combat track were made on Suno's free plan, which allows non-commercial use only. Both must be replaced or made again on a paid plan before the game earns money (T, 2026-12-24).
