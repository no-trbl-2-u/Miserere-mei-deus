# 316 — Every line written: no placeholder left, and every line serves the story

> Every piece of player-facing writing in the game is written in the house voices, checked against The Carried Light, and placed where it belongs: no `[content]` placeholder survives, there is no ballot, and the lines land without waiting for T's approval.

## Why

### Sources

- **T, 2026-12-20 (attended, then asleep under full permission):** "Don't even bother with a ballot. Create a plot to use Opus subagents to write content for every piece of this and put it in its place. I want you to include the journal, enemy descriptions, EVERYTHING. Furthermore, make sure EVERY line still makes sense based on the entire narrative of the story. Once everything is done, every single line should serve a purpose. Write it oscillating between cruelty in the voice. Once it's plotted, merge it, then heads down and spawn as many subagents as you can to get it all done in parallel."
- **The inventory:** taken 2026-12-20 from main 25e6b5e22, which runs the same game code as v1.9.8. It found 165 marked `[content]` strings and 15 declared placeholders (3 reward eyebrows and 12 signature-skill names and descriptions). Chapter 1's rows are `docs/reports/chapter1-missing-content.md`. Regions 2 to 4 are counted in this spec's Design.
- **Precedent for writing without a ballot:** T, 2026-12-08: "Don't bother with another ballot, just fill it in with our voice" (spec 177, the story-consistency replacements).
- **The story:** `axiomancer-mechanics/content/story/story-overview.md` (The Carried Light, T 2026-11-12) and its rulings. Ruling 12 (cruelty rotation) is the "oscillating" T asks for.
- **The voice:** `axiomancer-mechanics/docs/narrative/NARRATOR.md` (the Narrator), `VOICE_REGISTERS.md` (Rulebook and People), `.claude/skills/narrate/SKILL.md` §§1, 4-7 (stops, caps, rotation, checks), and the approved Chapter 1 ledger `plan/ballots/narrator-chapter1.md` as the worked example.

### What exists today

- **Approved and in the game:** the 22 Breakwater scenes, the quest names and turn-in lines, and the gate refusals (177.9, 177.13, BW1e). Also the six Chapter 1 foe descriptions and journals (177.8, 204.3), the Saint Beneath's phase lines, and the five story-consistency replacements (177.32). These are the canon wording. Nothing in this spec rewrites them except to fix a contradiction the final read finds.
- **Planned behind a ballot:** spec 177's 177.3 to 177.7 and 177.28 to 177.29, and spec 196's 196.3 to 196.4. Each waits on T's review. This spec writes and lands the same surfaces without one, so its chunks close those as well (Design, "What this supersedes").
- **Not in the story yet:** Chapters 2 to 4 have only the map table (Act 1, map by map), the setup and payoff list, and the endings. Their beat sheets and cast are the overview's Open question 4. A region-2-to-4 line can only make sense against the narrative once those beats exist.

## Design

### The voices

- **The Narrator** (the Keeper, NARRATOR.md and the narrate skill) writes every place, arrival, hazard, rest, dream, travel, quest node, cache, scene, map description, enemy description, journal, mercy entry, aftermath line, story page, and screen narration.
- **The People** write village keepers' and cast members' spoken lines, in the voice the cast sheet gives each person, with no quotation marks.
- **The Rulebook** writes the hazard rules lines, the reward eyebrows and the signature skills' descriptions. It is exact about what the rule does, and its names are in-world.
- **The oscillation:** within each surface, lines rotate through cruelty stops 1, 2, 1, 3, 1, 4, 1, 5 in the order a player meets them (ruling 12). Finish lines and defeat cause lines stay at stop 5 (T, 2026-12-07). Rulebook lines carry no stop.
- Every line obeys its surface's word cap and the Narrator's lint. A child's death is named, never shown. No sentence, name or place comes from McCarthy or Elden Ring.

### Purpose and coherence

- **Every line serves a purpose:** it plants or pays off something on the setup and payoff list, characterizes a lord, cast member or the Keeper, carries the map's question toward its answer, or tells the player what a choice costs. A line that does none of these is cut or rewritten. A blurb that only names its place is not enough.
- **Facts come from the overview,** plus small physical detail. Each chunk lists the details it invents in its PR body.
- **The Keeper's arc per map** (the map table) governs his register. He is a courteous guide in the Breakwater, speaks of the Lamp as something he once stood under in the Wood, slips in the Crags, and asks for the pieces at the deep stair.

### Chapters 2 to 4 get their beat sheets first (316.1)

316.1 writes a beat sheet and cast for the Charcoal Wood, the Beacon Crags and the Lantern Deep into the overview. Each is a section modelled on Chapter 1's, built only from the rulings, the map table, the setup and payoff list and each map's node labels.

- **Each map's lord is named** and placed at its boss node.
- **Each village gets its keepers,** one person per portrait the game already holds: the host, innkeeper, shopkeeper and smith portraits are reused.
- **Each node's job is stated.**
- **What 316.1 does not change:** the overview's rulings, the endings and the setup and payoff list. Where a beat needs a fact they do not carry, the beat picks the smallest one and lists it under a new `## Drafted 2026-12-20 (T to read)` heading in the overview.

The same chunk writes `docs/reports/narrative/2026-12-20-census.md`, the census: every player-facing text surface in the shipping source (files, fields, counts), each assigned to exactly one chunk below. No surface is unowned and none is owned twice.

### File ownership (so the writers run in parallel)

| Chunk | Owns |
|---|---|
| 316.2 Breakwater | `MapEvents/arrival-lines.ts`; the Breakwater blocks of `MapEvents/content.ts` (place rows, hazard and rest builders' lines, dreams, caches and their actions, travel prompts, quest node cards, the two village lines, `ANVIL_LINE` if the Breakwater still shares it); `breakwater-chapter.ts`; the four objective lines in `breakwater-chapter.questline.ts`; `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (all 43 blurbs are final now, and the ballot candidates are replaced) |
| 316.3 Charcoal Wood | the Charcoal Wood block of `content.ts`, `charcoal-wood.ts`, `charcoal-wood.layout.ts` (cw-1's three River Bridge lines included) |
| 316.4 Beacon Crags | the Beacon Crags block of `content.ts`, `beacon-crags.ts`, `beacon-crags.layout.ts` |
| 316.5 Lantern Deep | the Lantern Deep block of `content.ts`, `lantern-deep.ts`, `lantern-deep.layout.ts` (the vault door and the deep stair, where the Keeper's guilt is revealed and he asks for the pieces) |
| 316.6 Screens and the People | the mobile copy files: `village.copy.ts`, `blacksmith.copy.ts`, `death-return.copy.ts`, `game-over.copy.ts`, `combat-summary.copy.ts`, `hazard-rules.copy.ts`, `relic-source.copy.ts`, `reveal.copy.ts`, `quest.copy.ts`; `content-placeholders.ts` |
| 316.7 Foes and the journal | `axiomancer-mechanics/src/Enemy/enemy.library.ts`: every foe's description, phase and stage lines, move texts that are narration, `journalEntry`, `mercyEntry`, `spareStory`, `mercyLines`, `finalBlowLines`, `causeLines`, for all foes (the cut seven and the three region-2-to-4 foes included). Also the FOES ledger and codex copy |
| 316.8 Signatures | the Blood Price and Defender signature names and descriptions in `Combat/combat.signature.ts` (text only, never a cost or number) |
| 316.9 The story page | `Story/story-beats.ts`, `Story/story-so-far.ts`, `World/chapter-story.ts`, the continent blurbs in `World/starting-world.ts` |
| 316.10 The read | any file, for contradictions only, after 316.2 to 316.9 land |

Two chunks that both edit `content.ts` edit disjoint blocks and rebase on each other. A shared constant used by more than one region (the anvil line, the cache placeholder) belongs to 316.2. Another region that needs its own line adds its own constant in its own block.

### What this supersedes

- 316.1 closes 177.3, 177.28 and 196.3: the reviews are waived by T's 2026-12-20 word.
- 316.2 closes 177.4, 177.5 and 177.6.
- 316.6 closes 177.7 and 196.4.
- 316.7 closes 177.29.

Each chunk writes one pending close per chunk it closes. 177's A9 (no unapproved draft in the game) is answered by this spec's own rule: T's word approves every line this spec lands, and T reads them in the game and sends a change through `/bug`.

### Decisions made upfront (do not ask)

- No card text, keyword, button label or number changes. The signature skills keep their costs and effects.
- The labyrinth (Aporia) stays as it is (T, 2026-12-09, the overview's Open question 6). Its lines are not rewritten here.
- The Saint Beneath's description keeps T's own words (T, 2026-11-12).
- Art, item picks and the iOS app id are not text and are not in scope.
- A placeholder mechanism (`CACHE_ACTION_PLACEHOLDER`, `arrivalCardPanel`'s skip) may stay in code, but no shipped data uses it once 316.10 closes.

## Acceptance

- **A1** The overview carries a beat sheet and cast for Chapters 2 to 4, every invented fact listed under its drafted heading. The census lists every player-facing text surface with its owning chunk.
- **A2** Breakwater: every arrival, hazard, rest, dream, travel, cache action, cache description, quest node, objective and map-description line is written, and all 43 map blurbs are final. The arrival card shows on every fight node.
- **A3** Charcoal Wood: every line in its files is written.
- **A4** Beacon Crags: every line in its files is written.
- **A5** Lantern Deep: every line in its files is written, the deep stair carries the Keeper's reveal and the asking, and Act 1 ends on the asking.
- **A6** Every screen copy line, village keeper line, hazard rules line and reward eyebrow is written. The village keepers speak in the People voice, as cast.
- **A7** Every foe in the library has a description, a journal entry, a mercy entry where it can be spared, and its aftermath lines (`finalBlowLines` and `causeLines`, `mercyLines` where it offers spare or finish). No foe's lore names a creature other than itself.
- **A8** The six Blood Price and Defender signatures have final names and descriptions that state exactly what they do.
- **A9** The story page and the journal's STORY row tell Chapters 2 to 4 as the overview's new beats rule. The continent blurbs agree with the story.
- **A10** A new root test (`scripts/no-content-placeholders.test.mjs`, in root `npm test`) fails on any `[content]` or `[NPC Content Needed]` in shipping source, outside tests, fixtures, and the placeholder mechanism's own definitions.
- **A11** A blind read of every line the player sees, against the overview, finds no contradiction left. Each one it found is fixed and listed in `plan/ballots/story-consistency.md`.
- **A12** Every changed narrative file is in `scripts/check-prose.mjs`'s Narrator field table with its surface's cap, and `check-prose` passes.

## Open questions

- [T to confirm #1] "Oscillating between cruelty" is the rotation of stops 1, 2, 1, 3, 1, 4, 1, 5 within each surface, with finish and cause lines at 5. Or: every line at stop 4 or 5; or: alternating stop 1 and stop 5 only.
- [T to confirm #2] Chapters 2 to 4's beats and casts are drafted by 316.1 and written into the overview under a drafted heading for T to read. Or: write their lines without beat sheets (place lines only, no story); or: hold regions 2 to 4 for T's own story session.
- [T to confirm #3] The labyrinth (Aporia) stays out, as T ruled on 2026-12-09. Or: rewrite it now to the Keeper's story.
- [T to confirm #4] The session merges each content PR itself once its checks and review are green, by T's 2026-12-20 word, instead of waiting for T's merge. Or: leave them open for T.

## Chunks

Measure: 12 open · 0 closed · next A13

- [ ] **316.1** Chapters 2 to 4 beat sheets and cast, and the census · M · closes A1 · needs — · alias: SW1a
  - The overview's new sections and the census, as Design says. Run `node --test scripts/story-consistency.test.mjs` and root `npm test` (capped, see the gate note).
  - Measure: every node of the three maps has a job in a beat sheet, and the census has no surface without an owner.
- [ ] **316.2** The Breakwater's every line · L · closes A2 · needs 316.1 · alias: SW1b
  - `arrival-lines.ts` becomes a table keyed by node, with no generator of `[content]`. Hazard and rest descriptions become per-node tables.
  - Measure: grep finds no `[content]` in the owned files; the chapter e2e, `cache-action-lines.engine.test.ts` and the arrival-card tests pass; a phone-width shot of the arrival card with the longest line is in the PR.
- [ ] **316.3** The Charcoal Wood's every line · M · closes A3 · needs 316.1 · alias: SW1c
  - Measure: grep finds no `[content]` in the owned files; `layout-engine-parity` passes.
- [ ] **316.4** The Beacon Crags' every line · M · closes A4 · needs 316.1 · alias: SW1d
  - Measure: as 316.3, for its files.
- [ ] **316.5** The Lantern Deep's every line · M · closes A5 · needs 316.1 · alias: SW1e
  - Measure: as 316.3, for its files.
- [ ] **316.6** Screens, rules and the village keepers · M · closes A6 · needs 316.1 · alias: SW1f
  - Where a keeper line is shared by every village, the chunk makes it per-village if the presenter knows the village. Otherwise it writes a line true in every village and says which in the PR.
  - Measure: grep finds no `[content]` in the owned files; each screen's copy test passes.
- [ ] **316.7** Every foe: descriptions, journals, mercy and aftermath · L · closes A7 · needs 316.1 · alias: SW1g
  - Measure: the aftermath test's description-only list is empty, and a new case fails on any foe missing a field A7 names.
- [ ] **316.8** The Blood Price and Defender signatures named and described · S · closes A8 · needs 316.1 · alias: SW1h
  - Text only, labelled `review:rules-change`.
  - Measure: every description is checked against the skill's program in `combat.signature.ts`, and the signature tests pass.
- [ ] **316.9** The story page for Chapters 2 to 4 · S · closes A9 · needs 316.1 · alias: SW1i
  - Measure: the story presenter's tests pass; the page reads in order from the Breakwater to the deep stair.
- [ ] **316.10** Every line read against the story, and the placeholder guard · M · closes A10, A11, A12 · needs 316.2, 316.3, 316.4, 316.5, 316.6, 316.7, 316.8, 316.9 · alias: SW1j
  - A blind read of the census's every surface on the merged main, a fix for each contradiction or purposeless line, and the guard test.
  - Measure: the guard test passes on main, and the blind read's report is in `docs/reports/narrative/`.

**Gate note for every chunk:** tests run capped. Use vitest `--maxWorkers=2` on the touched mechanics tests and jest `--maxWorkers=1` on the touched mobile tests, never a bare `npm run verify`. Run root `node scripts/check-prose.mjs`, `node scripts/check-comments.mjs` (if present) and the story-consistency and narrator-verdicts tests. CI runs the full verify.
