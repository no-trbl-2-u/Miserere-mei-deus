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

- **T, 2026-12-08, in `/oversight`:** "Plot work to fix the contradictions." The contradictions come from a blind read of every line the player sees (`narrative-all.md`, a snapshot of `main` at `dfd8ed0ae`, read alone by a separate agent), checked against the story (`axiomancer-mechanics/content/story/story-overview.md`, The Carried Light). The approved scenes and quest lines follow the story's rulings and beat sheet; the contradictions sit in lines written before the story or beside it:
  - **Map blurbs** (`axiomancer-mobile/state/exploration-maps/breakwater.layout.ts`): `bw-l5` "The light still turns" (every scene: the tower has been dark thirty years; ruling: the lighthouse ends still dark); `bw-b2` "You did all this, and nothing changed" (the far-bank scene: the keep goes dark, the chain goes slack, the sea moves); `bw-t4` "Warm, loud, and paid for in advance" (the harbour-town scene: shuttered, hungry, quiet); `bw-l2` "An empty chapel over the sea" (the chapel scene: the town kneels there to the Saint Beneath); `bw-b1` "A toll-house with no keeper" (Tolliver Pease keeps the chain there).
  - **The bridge's travel prompt** (`World/MapEvents/content.ts`, `bw-b2`): "The bridge has a toll-house and no keeper", against Tolliver Pease.
  - **The Breakwater smith** (`ANVIL_LINE`, shared by every village): "A lean-to forge, coals still breathing", against the harbour-town scene's Osric Kell "at a cold forge".
  - **The crossroads** (`bw-w2`): the approved scene's frame is an iron cresset "to bring walkers in off the heath"; the place name, its blurb (a hangman "paid ... by the neck") and the beat sheet's gallows disagree.
  - **Ann Greave's brother:** Abel Corse's turn-in sends word ("Tell her that her brother is one of the seven"), and nothing delivers it; the beat sheet gave Ann a line at the walled manor (`bw-m5`), and the approved manor scene has none.
  - **Two foes' older lore:** Green Jelly's journal and final lines tell of "The Face Broker", a different creature from its description; the Death Beholder's stage, final and journal lines tell of "The Hinge-Priest", the labyrinth's bronze door-warden, not the eye its description names. Both predate the story (ruling 1).
  - **Two narrators:** the labyrinth's Sophist calls himself the narrator, while the story's narrator is the Keeper (ruling 5). The labyrinth (Aporia) predates the story and sits behind the Lantern Deep's sealed vault, which the story gives to Act 2.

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

- **Story consistency (T, 2026-12-08).** `plan/ballots/story-consistency.md` is the list of contradictions: each row has the line as it stands, where it is, what it contradicts (a ruling, a beat or an approved line, quoted), the fix, and its status. A test reads it: a row marked fixed fails while its old text is still in the source; a row marked open passes. New drafts for Chapter 1 surfaces are checked against the story's rulings and the approved lines before they land.
- **The replacements, without a ballot (T, 2026-12-08: "Don't bother with another ballot, just fill it in with our voice").** One chunk writes and lands them in the house voice, under the Narrator rules and each surface's word cap: the five contradicting map blurbs and the crossroads blurb (within the blurb's 18 words), the bridge's travel prompt, the Breakwater's own smith line for each of its two villages (the harbour town's Osric Kell at his cold forge; the walled manor's smith), and Ann Greave's line per call #10. Each new line is quoted in its row of the consistency list, so the list is the record of what changed. Every other Breakwater blurb already agrees with the story and is not rewritten. T reads them in the game; a line to change goes through `/bug` or `/plot`.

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
- **A29** T's verdict on round 7 is in its ledger's `## Verdicts` (attended).
- **A30** Every Breakwater foe (every foe in `BW_ENCOUNTER_FOES`, `BW_ELITE_DRAWS` and the door) carries T's approved `finalBlowLines` and `causeLines`, word for word; a test over those tables fails on a missing field, and the aftermath test's description-only list shrinks to the seven foes no map stages. The two fields are Narrator fields in `scripts/check-prose.mjs`.
- **A31** `plan/ballots/story-consistency.md` lists every contradiction above with its quoted line, source, the ruling or line it contradicts, its fix and its status; `scripts/story-consistency.test.mjs` (in root `npm test`) fails on a fixed row whose old text is still in the source; `story-overview.md` gains Open question 6 on the labyrinth per call #12.
- **A32** Green Jelly and the Death Beholder carry no line that tells of another creature (per call #11); their descriptions stay; the aftermath test's list of foes with no aftermath lines still passes.
- **A33** Each line the list marks for rewriting is replaced in the game in the house voice, within its surface's word cap and the Narrator rules, with no ballot; its row quotes the new line and is marked fixed; the consistency test passes.

## Open questions

None open. Settled by T on 2026-11-12: the word caps stay; the six `DRAFT (Claude)` enemy descriptions are replaced, T's saint beneath description kept; a panel holds 80 words and a screen six panels.
- [T to confirm #1] Pictures for the 18 scenes that have none: each shows the nearest existing scene picture until T supplies art (177.9).
- [T to confirm #2] Chapters 2 to 4's old lines become placeholders now, before those maps are redesigned (177.12).
- Confirmed by T (2026-11-12): the Saint Beneath's description and journal are redrawn to fit the story (ledger E-01) and land with the enemy descriptions in 177.8.
- Confirmed by T (2026-11-12): XP and reward for each quest step keep the engine's present numbers; the key, the questline and each reward take the names and lines W-01 to W-06 in the ledger.
- [T to confirm #3] On the seven nodes that already play a before-scene, the arrival line is that scene's last panel. Or: its own card after the scene; or: no arrival card on those nodes.
- [T to confirm #4] The arrival card plays once per run per node, like the before-scenes. Or: on every arrival at the node.
- Confirmed by T (2026-12-07): the two fields get a screen first (NV1y), and the end screens show one line each. Victory shows exactly one narrative line, by the mercy check: Spare shows the foe's spare line, Finish its finish line (always the most brutal stop), no check (a boss, or a foe that never offers Spare or Finish) the regular final-blow line, its variant the felling hit's size. The line fades in and a tap anywhere skips the fade; reduced motion shows it at once. CONTINUE is pinned to the bottom of the screen on victory and defeat, the same place whatever the line or the panels above it.
- Confirmed by T (2026-12-07): the rotation 1, 2, 1, 3, 1, 4, 1, 5 with an a and a b one stop up applies to the regular final-blow lines only. Every finish line and every defeat (cause) line is drafted at the most brutal stop (5). Spare lines take the rotation stop. The drafts cover what each end screen now shows per foe: the regular brutal, quiet and ironic lines, spare, finish and the defeat line.
- Confirmed by T (2026-12-07): the seven foes cut from Chapter 1 and staged by no map, and every foe of Chapters 2 to 4, wait for the Enemy revamp (134.5) and get no aftermath prose from this plot.
- Confirmed by T (2026-12-07): the variant rule is the felling hit's size for a regular win only (20 or more brutal, 10 to 19 quiet, under 10 ironic). A defeat has no variant: its cause line is always the foe's brutal one (the generic cause stays the fallback for a foe with none), so the engine summary carries no round counts or last-round damage.
- [T to confirm #9] The crossroads: keep the approved scene's cresset and let the blurb say the frame was the old gallows, given a cresset when its law was forgotten, so the place name, the blurb and the scene all hold. Or: a gallows only (the scene's first panel is redrawn); or a cresset only (the node is renamed and the gallows lines go).
- [T to confirm #10] Ann Greave hears that her brother lives: one added sentence in the far-bank scene (`bw-b2`), Ann at the rail with her brother beside her, since that scene always plays after the camp. Or: a line at the walled manor, as the beat sheet planned (it can play before the camp, so it cannot carry the news); or leave the message undelivered on purpose.
- [T to confirm #11] Green Jelly's and the Death Beholder's older lore lines are removed now, and their stories are written with them in the enemy sessions (134.5). Or: keep the lines until then.
- [T to confirm #12] The labyrinth (Aporia) is left as it is, recorded in the story's Open questions as written before The Carried Light, to be rewritten or retired when Act 2 is written; its Sophist stays its own narrator until then. Or: retire it now; or plot its rewrite with the Keeper as its narrator.

## Chunks

Measure: 12 open · 21 closed · next A34

- [ ] **177.3** T reviews the Chapter 1 drafts (attended) · S · closes A3 · needs — · alias: NV1c
  - T approved the 22 scenes, the quest names and lines, the four refusals and the two gate lines on 2026-11-12; they are in `plan/ballots/narrator-chapter1.md` and need no further review. What is left for this chunk is every other Chapter 1 surface, none of it drafted from the new story yet: the map blurbs, the arrival lines, the hazard, rest, dream, travel, village and loot lines, the screen copy and the enemy descriptions. They are drafted with `/narrate` from `axiomancer-mechanics/content/story/story-overview.md` once 177.11 has amended the voice rules, added to that ledger, and reviewed by T there (a review page is redrawn only if T asks for one); the session writes each verdict under `## Verdicts`.
  - Measure: every line in the ledger is approved (with its final text), rejected, or left for later, by T's word.
- [ ] **177.4** Map blurbs in the game · S · closes A4, A9 · needs 177.3 · alias: NV1d
  - `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts`, 33 lines.
  - `scripts/narrator-verdicts.test.mjs` (new, in root `npm test`): reads the ledger's verdicts and fails on an approved line still tagged `[content]` in a surface a closed chunk owns, and on an unapproved draft found in any source.
  - Measure: the test passes; a phone-width screenshot of the map sheet with the longest blurb is in the PR.
- [ ] **177.5** Arrival lines in the game · S · closes A5 · needs 177.3 · alias: NV1e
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
- [ ] **177.28** T rules on the aftermath drafts (attended) · S · closes A29 · needs — · alias: NV2b
  - T votes on `narrator-enemy-aftermath.ballot.html` (a or b per foe, a note per line to change); the session writes each verdict under the ledger's `## Verdicts` (`plan/ballots/README.md`, "When T pastes results").
  - Measure: every slot is approved with its final text, rejected, or left for later, by T's word.
- [ ] **177.29** The approved aftermath lines in the game · M · closes A30 · needs 177.28 · alias: NV2c
  - `axiomancer-mechanics/src/Enemy/enemy.library.ts`: both fields on each approved foe, word for word (the five normal foes' approved spare and finish drafts replace the `mercyLines` the game already carries, when T keeps card c); a rejected or unreviewed foe keeps none and is listed in the PR body.
  - `axiomancer-mechanics/src/Enemy/e2e/aftermath-lines.engine.test.ts`: `DESCRIPTION_ONLY` shrinks to the seven foes staged by no map (Gallows Crow, Crane-Hook, Lamprey-Knot, Curfew-Ringer, Wreck-Picker, Smokehouse Gutter, Toll-Keeper, left for the Enemy revamp, 134.5, T 2026-12-07); a new case reads `BW_ENCOUNTER_FOES`, `BW_ELITE_DRAWS` and the door's slug and fails on a foe missing either field.
  - `scripts/check-prose.mjs`: `finalBlowLines` and `causeLines` keys join the `enemy.library.ts` Narrator fields; if the three older foes' lines (Float-Eye, Green Jelly, Death Beholder) fail the Narrator rules the chunk lists them in the PR for T and leaves them as they are.
  - Measure: the new case passes on main's content; `check-prose` and the aftermath test pass.
- [ ] **177.30** The story-consistency list and its test · S · closes A31 · needs — · alias: NV2d
  - `plan/ballots/story-consistency.md` (the rows in the Why above, each line quoted from its source), `scripts/story-consistency.test.mjs` and its hook into the root `npm test`, and Open question 6 in `axiomancer-mechanics/content/story/story-overview.md` (the labyrinth, per call #12).
  - Measure: the test passes with every row open; flipping one row to fixed in a fixture fails it.
- [ ] **177.31** Green Jelly and the Death Beholder lose their older lore · S · closes A32 · needs — · alias: NV2e
  - `axiomancer-mechanics/src/Enemy/enemy.library.ts`: per call #11, Green Jelly's journal and final lines and the Death Beholder's stage, final and journal lines are removed; their descriptions, moves and numbers are untouched. The rows in the consistency list are marked fixed.
  - Measure: the enemy and aftermath tests pass; the consistency test passes; grep finds "Face Broker" and "Hinge-Priest" only in the labyrinth's own content, if at all.
- [ ] **177.32** The contradicting lines rewritten in the house voice · M · closes A33 · needs 177.30 · alias: NV2f
  - Written under the Narrator rules (`.claude/skills/narrate/SKILL.md`) from `story-overview.md` and the approved lines of `plan/ballots/narrator-chapter1.md` rounds 1 to 7; no ballot, the text lands as written. The crossroads line follows call #9 and Ann's call #10.
  - `breakwater.layout.ts` (the blurbs), `World/MapEvents/content.ts` (the bridge's travel prompt; a per-village smith line for `bw-t4` and `bw-m5` in place of `ANVIL_LINE` there; the later maps keep `ANVIL_LINE`), and Ann's line where call #10 puts it; each row in the consistency list quotes its new line and is marked fixed.
  - Measure: the consistency test, the narrator verdicts test and `check-prose` pass; the PR body quotes every old and new line side by side; a 390 px screenshot of each changed screen is in the PR.
