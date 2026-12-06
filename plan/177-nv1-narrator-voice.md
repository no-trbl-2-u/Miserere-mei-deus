# 177 — The Narrator's voice, and Chapter 1's unwritten lines in it

> Narration in the game (places, fights' arrival lines, hazards, rests, dreams, cutscenes, travel, screens, enemy descriptions) is written in one locked voice with its own rules and its own lint, and every Chapter 1 line T approves from the drafts replaces its `[content]` placeholder.

## Why

### Sources

- **T, 2026-11-08** (`plan/ballots/narrator-voice.md`): player-facing text has three voices. The Narrator ("like Cormac McCarthy wrote it") covers narration, map text, enemy journals and flavor; the Rulebook covers cards and rules; the People covers NPC lines.
- **T, 2026-11-10:** the Narrator is for "enemy journals, quests, story encounters, narration, anything but cards and NPCs", and "I'm looking for blood meridian level prose".
- **T, 2026-11-11:** "determine every single \"content\" item in chapter 1 (except for NPCs and cards), then write a piece of content for each in this voice ... Then plot all the rows in order to add these content items." Scope: "Every content tag, BUT, if you decide an NPC will need to speak, just put [NPC Content Needed]".
- **T, 2026-11-11, on the rules the voice breaks:** "Yes, plot them first", and for how: "Narrator exemption" (the rules stay for cards, rules text and NPC lines; the Narrator's surfaces get their own).
- **The drafts:** withdrawn unvoted on 2026-11-12 (T: the story is rewritten from scratch). The ledger `plan/ballots/narrator-chapter1.md` (113 prose lines, 13 names) and its review page were deleted; both are redrawn from the new Act 1 story.

### What exists today

- **Placeholders.** Chapter 1 carries about 100 `[content]` strings. The drafts' ledger lists each with its source file.
- **Rules that forbid the voice.** `axiomancer-mechanics/docs/narrative/ANTI_IMITATION.md` bans a named author's style, chained "and" clauses, biblical narration and archaic inversion. `DELIVERY_REGISTER.md` MB-1 caps a narration sentence at 20 words and MB-2 forbids a narrator who sympathizes. `scripts/check-prose.mjs` enforces MB-1 and bans faux-archaic words on 15 listed files.
- **Files the lint does not read.** `World/MapEvents/arrival-lines.ts`, `World/breakwater-chapter.questline.ts`, `World/Continents/Coastal-Village/breakwater-chapter.ts`, the mobile `breakwater.layout.ts` and the mobile copy files the drafts touch are not in its list.
- **Already planned, not replanned here.** Spec 116 owns the quest chain: 116.4 (BW1d) is T writing the chain's lines and 116.5 (BW1e) puts them in the game. The drafts' Quest nodes, Quest chain and Names sections are options for BW1d. This spec adds only a note to 116 (see the pending file).
- **Where the ledgers are.** `plan/ballots/` arrives on `main` with PR #1617 (the one ballots folder), and the drafts' ledger and review page with the PR stacked on it. Until both merge, the `plan/ballots/narrator-*` paths this spec names are not on `main`; 177.1 and 177.2 do not read them, and 177.3 onward wait on T's review, which needs them merged.
- **The review is on hold** (T, 2026-11-11: "hold that ballot", then "let's actually write the ACT 1 story together"). The drafts were written before the story. T reviews them (177.3) after the Act 1 story is written; lines the story changes are redrawn first.
- **The voice is round 5's** (T, 2026-11-12: "Leave on the most recent narrator voice"). Rounds 4 and 5 closed with no per-slot picks; round 5's three takes (plain, cruel, grief) are the voice, and the cruelty stop is picked per line.

## Design

- **The Narrator exemption.** One decision (`D188`, proposed) says: the Narrator may calibrate against Cormac McCarthy and Elden Ring, borrowing manner and never a sentence, on the surfaces listed in the voice bible. Every other voice keeps `ANTI_IMITATION.md` and MB-1 to MB-8 unchanged.
- **The voice bible.** A new `axiomancer-mechanics/docs/narrative/NARRATOR.md`: the scope (what the Narrator writes and what it never writes), the rules below, the five cruelty stops, and the calibration set (T's locked passages and T's rejections with reasons, copied from the ledgers). `ANTI_IMITATION.md`, `DELIVERY_REGISTER.md` and `VOICE_REGISTERS.md` each gain one paragraph pointing at it.
- **The Narrator's rules** (lintable ones marked):
  - A sentence runs at most 40 words (lint).
  - Each surface has a word cap for the whole line (lint): map blurb 18, arrival line 32, loot cache action 30, hazard, rest, dream, travel, quest and description lines 45, screen copy 40, journal 200 (T, 2026-11-12). A story screen or a cutscene has no cap on the whole: see the next rule.
  - **Story screens and cutscenes tell their part of the story** (T, 2026-11-11: "When we have a story screen, it shouldn't be so short ... set it to 40 ... Let's actually tell the part of the story, not just an ambiguous line or two"). Their sentence ceiling is 40 words where MB-1 says 20 (lint). Each is told in panels, one paragraph a panel, and says what happens, to whom and what it costs, as the Act 1 story rules it (review). A panel holds at most 80 words and a screen at most six panels (T, 2026-11-12: "80 words, 6 panels").
  - No quotation marks; reported speech is set off with a comma (lint). No exclamation marks and no semicolons (lint, as today).
  - Canonical player terms keep their spelling (`VITAE`, `GUARD`) (review).
  - No sentence of McCarthy's or of Elden Ring's is reused, and no name, place or character of theirs (review; the lint cannot see this).
  - Violence is told flat and never dwelt on. The prologue's assault stays off-screen and the child's death is named, never shown (review; story overview, prologue step 9).
- **The lint.** `scripts/check-prose.mjs` gains a table of Narrator fields (file, and the field or constant names in it) with each one's word cap. On those fields it applies the Narrator's rules in place of `mb1-long-sentence` and `faux-archaic`. Every other field is linted exactly as today. The files the drafts touch join the content list, so a line added there cannot ship unlinted. A `[content]` placeholder is skipped, as today.
- **Only approved lines land.** T reviews the drafts on the review page (tick to approve, note to change). The verdict is recorded in the ledger's `## Verdicts`. A content chunk lands the approved text exactly; a rejected or unreviewed line keeps its `[content]` tag and is listed in the chunk's PR body.
- **Fit.** The drafts are longer than the placeholders. Each content chunk checks its screen at phone width with its longest approved line and fixes the layout (wrap, scroll or type size from the existing scale) if it clips. No line is shortened to fit without T.
- **Spoken lines stay out.** The four lines marked `[NPC Content Needed]` (village host, innkeeper, shopkeeper, blacksmith) keep their placeholders. They belong to the People voice.
- The word caps above are settled (T, 2026-11-12: "Keep the caps").
- The six enemy descriptions marked `DRAFT (Claude)` are replaced by the approved drafts, and T's own description of the saint beneath is kept as he wrote it (T, 2026-11-12: "Yes, replace, but make sure my description for the saint beneath is kept"). This binds 177.8.

### Decisions made upfront (do not ask)

- No story is added. A detail the drafts invent ships only inside a line T approved; the ledger lists them.
- No card text, rules text, button label or NPC line changes.
- The quest chain's text is BW1e's (spec 116), not this spec's.
- The cruelty slider used when drafting is a session skill (`.claude/skills/narrate/SKILL.md`), not game code; this spec only records its five stops in the voice bible.

### Out of scope

- Chapters 2 to 4.
- The People voice and the four spoken lines.
- Enemy journals for foes with no story yet.
- Rewriting lines that are already authored and untagged, except the two village lines the drafts name.

- **Fixtures and the arrival card** (T approved, 2026-12-06, merging PR #1837). Chunk 177.23 made an approved arrival line a card in the node's before-slot, so a node without a scene now has something to play there once a line is approved for it. The state-fixture builder marked a placed node seen only when it had a scene, so such a node's fixture would open on the card, not the staged fight. The invariant: a fixture stages the node's own event, so the node's before-slot is spent for every placed node. No line is approved yet (177.5 is held behind 177.3), so nothing fails today; the fix lands before 177.5 can.

## Out of scope

- Aftermath prose (`finalBlowLines`, `causeLines`) for foes staged by no Chapter 1 map and for Chapters 2 to 4's foes: it waits on the Enemy revamp (134.5). Float-Eye, Green Jelly and the Death Beholder already carry theirs.

## Acceptance

- **A3** T's verdict on the drafts is in `plan/ballots/narrator-chapter1.md` (attended; the ledger is redrawn from the new Act 1 story first, 2026-11-12).
- **A4** Map blurbs. Every approved map blurb is in `breakwater.layout.ts`; the map sheet shows the longest one unclipped at phone width.
- **A5** Arrival lines. Every approved arrival line is in `arrival-lines.ts`, keyed by node; the arrival card (A24) shows the longest one unclipped.
- **A6** Event lines. Every approved hazard, rest, dream, travel, village and loot cache action line is in `content.ts`; each event screen shows its longest line unclipped.
- **A7** Screen copy. Every approved defeat, withdraw, death return, game over, quest screen and village counter line, and each approved reward eyebrow, is in its copy file; each screen shows it unclipped.
- **A9** No approved line is left as a placeholder, and no unapproved draft is in the game: a test reads the ledger's verdicts and the sources and fails on either.
- **A23** No Chapter 1 screen can show a `[content]` fallback:
  - `VILLAGE_CARD_SHOP_LINE` and `VILLAGE_EQUIPMENT_LINE` (read by nothing) are deleted.
  - `VILLAGE_HOST_LINE`, `QUEST_GIVER_FALLBACK` and `QUEST_LOCKED_LINE`, the fallbacks for a node that authors no line of its own, are removed.
  - A village node's description and a quest node's description and locked line become required. A test over every chapter's village and quest nodes fails on a missing one.
- **A26** A fixture that places the run on a node marks that node's before-slot seen whether or not the node has a scene: the staged node opens on its own event, so an arrival card approved for a scene-less fight node (177.23, PR #1837) never plays ahead of the staged fight. A test registers an arrival card for a scene-less fight node and fails on the builder as it is on main.
- **A27** A felled foe's `finalBlowLines` line shows on the victory screen, and a lost fight's `causeLines` line shows in the defeat panel's cause slot, picked by a rule the engine's fight summary carries; a foe with no lines shows the screen it shows today (the generic cause line stays the fallback). A screen test pins both lines, each of the three variants and the fallback. Today the engine and the mobile aftermath presenter read these fields and no mounted screen shows either (the defeat aftermath panel was deleted in 154.8; `CombatVictoryPanel` is mounted by nothing).
- **A28** Round 7 of the Chapter 1 ledger drafts, for each of the 13 Breakwater foes with no aftermath prose, its three final-blow lines (brutal, quiet, ironic) and three cause lines (brutal, broken, quiet), two candidate sets per foe with `/narrate` at the cruelty stops of the rotation (a at the rotation stop, b one stop up), within the line cap; the ballot page shows each draft on the victory screen and the defeat panel mocks.
- **A29** T's verdict on round 7 is in its ledger's `## Verdicts` (attended).
- **A30** Every Breakwater foe (every foe in `BW_ENCOUNTER_FOES`, `BW_ELITE_DRAWS` and the door) carries T's approved `finalBlowLines` and `causeLines`, word for word; a test over those tables fails on a missing field, and the aftermath test's description-only list shrinks to the seven foes no map stages. The two fields are Narrator fields in `scripts/check-prose.mjs`.

## Open questions

None open. Settled by T on 2026-11-12: the word caps stay; the six `DRAFT (Claude)` enemy descriptions are replaced, T's saint beneath description kept; a panel holds 80 words and a screen six panels.
- [T to confirm #1] Pictures for the 18 scenes that have none: each shows the nearest existing scene picture until T supplies art (177.9).
- [T to confirm #2] Chapters 2 to 4's old lines become placeholders now, before those maps are redesigned (177.12).
- Confirmed by T (2026-11-12): the Saint Beneath's description and journal are redrawn to fit the story (ledger E-01) and land with the enemy descriptions in 177.8.
- Confirmed by T (2026-11-12): XP and reward for each quest step keep the engine's present numbers; the key, the questline and each reward take the names and lines W-01 to W-06 in the ledger.
- [T to confirm #3] On the seven nodes that already play a before-scene, the arrival line is that scene's last panel. Or: its own card after the scene; or: no arrival card on those nodes.
- [T to confirm #4] The arrival card plays once per run per node, like the before-scenes. Or: on every arrival at the node.
- [T to confirm #5] The two fields have no screen today, so the lines get one first (NV1y) and T's ballot shows them in place. Or: retire `finalBlowLines` and `causeLines` and drop this plot.
- [T to confirm #6] The cruelty stops rotate 1, 2, 1, 3, 1, 4, 1, 5 across the 13 foes, a draft at the rotation stop and b one stop up, T picks a or b per foe. Or: one fixed stop for all (name it); or: a single draft per foe.
- [T to confirm #7] The seven foes cut from Chapter 1 and staged by no map, and every foe of Chapters 2 to 4, wait for the Enemy revamp (134.5) and get no aftermath prose from this plot. Or: draft the seven now.
- [T to confirm #8] The variant rule in NV1y (the felling hit's size for a win; the round limit, the last round's damage and the rounds fought for a defeat). Or: name the rule.

## Chunks

Measure: 12 open · 18 closed · next A31

- [ ] **177.3** T reviews the Chapter 1 drafts (attended) · S · closes A3 · needs — · alias: NV1c
  - T approved the 22 scenes, the quest names and lines, the four refusals and the two gate lines on 2026-11-12; they are in `plan/ballots/narrator-chapter1.md` and need no further review. What is left for this chunk is every other Chapter 1 surface, none of it drafted from the new story yet: the map blurbs, the arrival lines, the hazard, rest, dream, travel, village and loot lines, the screen copy and the enemy descriptions. They are drafted with `/narrate` from `axiomancer-mechanics/content/story/story-overview.md` once 177.11 has amended the voice rules, added to that ledger, and reviewed by T there (a review page is redrawn only if T asks for one); the session writes each verdict under `## Verdicts`.
  - Measure: every line in the ledger is approved (with its final text), rejected, or left for later, by T's word.
- [ ] **177.4** Map blurbs in the game · S · closes A4, A9 · needs 177.3 · alias: NV1d
  - `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts`, 33 lines.
  - `scripts/narrator-verdicts.test.mjs` (new, in root `npm test`): reads the ledger's verdicts and fails on an approved line still tagged `[content]` in a surface a closed chunk owns, and on an unapproved draft found in any source.
  - Measure: the test passes; a phone-width screenshot of the map sheet with the longest blurb is in the PR.
- [ ] **177.5** Arrival lines in the game · S · closes A5 · needs 177.3, 177.25 · alias: NV1e
  - `axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts`: a table keyed by node id in place of the generated placeholder; a node with no approved line keeps `[content] <place>.`
  - Measure: the verdicts test passes for this surface; a screenshot of the arrival card with the longest line is in the PR.
- [ ] **177.6** Hazard, rest, dream, travel, village and loot lines in the game · M · closes A6 · needs 177.3 · alias: NV1f
  - `axiomancer-mechanics/src/World/MapEvents/content.ts`: per-node tables for the hazard and rest lines (they are built from the place name today), the three dreams, the two cave travel prompts, a village line each for `bw-t4` and `bw-m5`, and the two action lines of each of the five caches (spec 178's 178.3 makes the old watchtower and the high pass caches).
  - Measure: the verdicts test passes for these surfaces; `cache-action-lines.engine.test.ts` and the chapter e2e pass; one screenshot per event screen with its longest line is in the PR.
- [ ] **177.7** Screen copy in the game · S · closes A7 · needs 177.3 · alias: NV1g
  - Mobile: `combat-summary.copy.ts`, `reveal.copy.ts`, `death-return.copy.ts`, `game-over.copy.ts`, `quest.copy.ts`, `village.copy.ts` (the rest counter line only; the card-shop and equipment lines are deleted by NV1v, and the quest fallback lines go with them), `relic-source.copy.ts`.
  - `VITAE` keeps its spelling in the defeat line. The four spoken lines keep their placeholders.
  - Measure: the verdicts test passes for these surfaces; one screenshot per screen is in the PR.
- [ ] **177.22** No `[content]` fallback can reach a Chapter 1 screen · S · closes A23 · needs — · alias: NV1v
  - `state/presenters/village.copy.ts`, `village.engine.ts`, `quest.copy.ts`, `quest.engine.ts`, the quest and village node types, and a test over every chapter's nodes.
  - Measure: grep finds none of the five constants; the new test passes on main's content.
- [ ] **177.25** A fixture on any node marks its before-slot seen · S · closes A26 · needs — · alias: NV1z
  - `axiomancer-mechanics/src/Game/fixtures/state-fixture.builder.ts` (`applyWorld`, the `sceneSeen` line): mark `target.node` seen whenever the fixture names one, in place of only when `getNodeScene` finds a scene. A fixture that names no node stays as it is (the start node's before-slot still plays).
  - `axiomancer-mechanics/src/Game/e2e/state-fixture.engine.test.ts`: the two tests that assert a scene-less node is left unseen ("leaves seenScenes alone on a node with no scene in its slot" and "marks nothing seen on every Breakwater node that has none") are rewritten to the new rule, and their `guard-test` comment stays true. One new test registers an arrival card with `registerArrivalCardSource` for a scene-less Breakwater fight node (restoring the source after), builds the fixture on that node and expects `resolveMapEvent` to return the encounter, not a before-slot cutscene; it fails on main's builder.
  - Measure: the new test fails on the old builder and passes on the new; the fixture engine tests and the arrival card screen test (`arrival-card.screen.NV1w.test.tsx`) pass.
- [ ] **177.26** The victory and defeat screens show a foe's aftermath lines · M · closes A27 · needs — · alias: NV1y
  - `axiomancer-mechanics/src/Combat/combat.attribution.ts` and `combat.encounter.types.ts` (the summary gains what picks a variant: the felling hit's damage, and for a defeat the last round's damage to VITAE and the rounds fought), `components/combat/encounter/VictoryScreen.tsx` and `CombatSummaryModal.tsx` (fed from `CombatEncounterPanel.tsx`), the presenter that picks the line, and a screen test. The dead aftermath presenter (`state/presenters/aftermath.engine.ts`, `components/event/aftermath/CombatVictoryPanel.tsx`) is deleted or reused, not left beside the new path.
  - The variant rule [T to confirm #8]: victory uses the tiers the presenter has today (the felling hit 20 or more is brutal, 10 to 19 quiet, under 10 ironic); defeat is broken when the round limit ran out or the fight ran six rounds or more, brutal when the last round took 40 percent or more of max VITAE, else quiet.
  - The victory line sits under the headline, above the foe's finish line when it has one. The defeat line takes the cause slot and `DEFEAT_CAUSE_LINES` (spec 177's NV1g owns that copy) is the fallback for a foe with none.
  - Measure: the screen test passes; a 390 px screenshot of each screen with a test-only line is in the PR.
- [ ] **177.27** Round 7: the Breakwater foes' aftermath lines drafted for T's ballot · M · closes A28 · needs 177.26 · alias: NV2a
  - `plan/ballots/narrator-enemy-aftermath.md` and `narrator-enemy-aftermath.ballot.html` (from `ballot-shell.html`), listed in `plan/ballots/index.html` (kind `voice`); `.claude/skills/narrate/SKILL.md` for the stops and caps; `node scripts/check-prose.mjs` on the drafts. One slot per foe, 13 slots: Quay-Crab, Net-Mender, Coralback, Brine-Widow, Bilge-Stalker, the Cave Choir, the Tithe-Collector, Saltwick Swarm, the Lamplighter, the Wrecker, the Wreckmaster, the Half-Taken (id `enemy-tide-gate`) and the Saint Beneath. Each draft is six lines and leans on the foe's approved description (`plan/ballots/narrator-enemies.md`) and the story overview, and invents no story.
  - The drafts need T's stop: the rotation 1, 2, 1, 3, 1, 4, 1, 5 across the 13 slots, b one stop up [T to confirm #6]. The cap is the `line` surface's 45 words, and a victory line should read in one or two sentences.
  - T's verdict is the next chunk's; nothing here lands in `enemy.library.ts`.
  - Measure: the ballot opens with 13 slots and two six-line drafts each, every line within 45 words and every sentence within 40.
- [ ] **177.28** T rules on the aftermath drafts (attended) · S · closes A29 · needs 177.27 · alias: NV2b
  - T votes on `narrator-enemy-aftermath.ballot.html` (a or b per foe, a note per line to change); the session writes each verdict under the ledger's `## Verdicts` (`plan/ballots/README.md`, "When T pastes results").
  - Measure: every slot is approved with its final text, rejected, or left for later, by T's word.
- [ ] **177.29** The approved aftermath lines in the game · M · closes A30 · needs 177.28 · alias: NV2c
  - `axiomancer-mechanics/src/Enemy/enemy.library.ts`: both fields on each approved foe, word for word; a rejected or unreviewed foe keeps none and is listed in the PR body.
  - `axiomancer-mechanics/src/Enemy/e2e/aftermath-lines.engine.test.ts`: `DESCRIPTION_ONLY` shrinks to the seven foes staged by no map (Gallows Crow, Crane-Hook, Lamprey-Knot, Curfew-Ringer, Wreck-Picker, Smokehouse Gutter, Toll-Keeper, left for the Enemy revamp, 134.5 [T to confirm #7]); a new case reads `BW_ENCOUNTER_FOES`, `BW_ELITE_DRAWS` and the door's slug and fails on a foe missing either field.
  - `scripts/check-prose.mjs`: `finalBlowLines` and `causeLines` keys join the `enemy.library.ts` Narrator fields; if the three older foes' lines (Float-Eye, Green Jelly, Death Beholder) fail the Narrator rules the chunk lists them in the PR for T and leaves them as they are.
  - Measure: the new case passes on main's content; `check-prose` and the aftermath test pass.
