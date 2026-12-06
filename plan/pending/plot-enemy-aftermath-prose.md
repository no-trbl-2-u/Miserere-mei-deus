---
date: 2026-12-06
---
## Add plan/177-nv1-narrator-voice.md
~~~ acceptance
- **A?aftermathscreens** A felled foe's `finalBlowLines` line shows on the victory screen, and a lost fight's `causeLines` line shows in the defeat panel's cause slot, picked by a rule the engine's fight summary carries; a foe with no lines shows the screen it shows today (the generic cause line stays the fallback). A screen test pins both lines, each of the three variants and the fallback. Today the engine and the mobile aftermath presenter read these fields and no mounted screen shows either (the defeat aftermath panel was deleted in 154.8; `CombatVictoryPanel` is mounted by nothing).
- **A?aftermathdraft** Round 7 of the Chapter 1 ledger drafts, for each of the 13 Breakwater foes with no aftermath prose, its three final-blow lines (brutal, quiet, ironic) and three cause lines (brutal, broken, quiet), two candidate sets per foe with `/narrate` at the cruelty stops of the rotation (a at the rotation stop, b one stop up), within the line cap; the ballot page shows each draft on the victory screen and the defeat panel mocks.
- **A?aftermathverdict** T's verdict on round 7 is in its ledger's `## Verdicts` (attended).
- **A?aftermathland** Every Breakwater foe (every foe in `BW_ENCOUNTER_FOES`, `BW_ELITE_DRAWS` and the door) carries T's approved `finalBlowLines` and `causeLines`, word for word; a test over those tables fails on a missing field, and the aftermath test's description-only list shrinks to the seven foes no map stages. The two fields are Narrator fields in `scripts/check-prose.mjs`.
~~~
~~~ chunks
- [ ] **177.?aftermathscreens** The victory and defeat screens show a foe's aftermath lines · M · closes A?aftermathscreens · needs — · alias: NV1y
  - `axiomancer-mechanics/src/Combat/combat.attribution.ts` and `combat.encounter.types.ts` (the summary gains what picks a variant: the felling hit's damage, and for a defeat the last round's damage to VITAE and the rounds fought), `components/combat/encounter/VictoryScreen.tsx` and `CombatSummaryModal.tsx` (fed from `CombatEncounterPanel.tsx`), the presenter that picks the line, and a screen test. The dead aftermath presenter (`state/presenters/aftermath.engine.ts`, `components/event/aftermath/CombatVictoryPanel.tsx`) is deleted or reused, not left beside the new path.
  - The variant rule [T to confirm #8]: victory uses the tiers the presenter has today (the felling hit 20 or more is brutal, 10 to 19 quiet, under 10 ironic); defeat is broken when the round limit ran out or the fight ran six rounds or more, brutal when the last round took 40 percent or more of max VITAE, else quiet.
  - The victory line sits under the headline, above the foe's finish line when it has one. The defeat line takes the cause slot and `DEFEAT_CAUSE_LINES` (spec 177's NV1g owns that copy) is the fallback for a foe with none.
  - Measure: the screen test passes; a 390 px screenshot of each screen with a test-only line is in the PR.
- [ ] **177.?aftermathdraft** Round 7: the Breakwater foes' aftermath lines drafted for T's ballot · M · closes A?aftermathdraft · needs 177.?aftermathscreens · alias: NV1z
  - `plan/ballots/narrator-enemy-aftermath.md` and `narrator-enemy-aftermath.ballot.html` (from `ballot-shell.html`), listed in `plan/ballots/index.html` (kind `voice`); `.claude/skills/narrate/SKILL.md` for the stops and caps; `node scripts/check-prose.mjs` on the drafts. One slot per foe, 13 slots: Quay-Crab, Net-Mender, Coralback, Brine-Widow, Bilge-Stalker, the Cave Choir, the Tithe-Collector, Saltwick Swarm, the Lamplighter, the Wrecker, the Wreckmaster, the Half-Taken (id `enemy-tide-gate`) and the Saint Beneath. Each draft is six lines and leans on the foe's approved description (`plan/ballots/narrator-enemies.md`) and the story overview, and invents no story.
  - The drafts need T's stop: the rotation 1, 2, 1, 3, 1, 4, 1, 5 across the 13 slots, b one stop up [T to confirm #6]. The cap is the `line` surface's 45 words, and a victory line should read in one or two sentences.
  - T's verdict is the next chunk's; nothing here lands in `enemy.library.ts`.
  - Measure: the ballot opens with 13 slots and two six-line drafts each, every line within 45 words and every sentence within 40.
- [ ] **177.?aftermathverdict** T rules on the aftermath drafts (attended) · S · closes A?aftermathverdict · needs 177.?aftermathdraft · alias: NV2a
  - T votes on `narrator-enemy-aftermath.ballot.html` (a or b per foe, a note per line to change); the session writes each verdict under the ledger's `## Verdicts` (`plan/ballots/README.md`, "When T pastes results").
  - Measure: every slot is approved with its final text, rejected, or left for later, by T's word.
- [ ] **177.?aftermathland** The approved aftermath lines in the game · M · closes A?aftermathland · needs 177.?aftermathverdict · alias: NV2b
  - `axiomancer-mechanics/src/Enemy/enemy.library.ts`: both fields on each approved foe, word for word; a rejected or unreviewed foe keeps none and is listed in the PR body.
  - `axiomancer-mechanics/src/Enemy/e2e/aftermath-lines.engine.test.ts`: `DESCRIPTION_ONLY` shrinks to the seven foes staged by no map (Gallows Crow, Crane-Hook, Lamprey-Knot, Curfew-Ringer, Wreck-Picker, Smokehouse Gutter, Toll-Keeper, left for the Enemy revamp, 134.5 [T to confirm #7]); a new case reads `BW_ENCOUNTER_FOES`, `BW_ELITE_DRAWS` and the door's slug and fails on a foe missing either field.
  - `scripts/check-prose.mjs`: `finalBlowLines` and `causeLines` keys join the `enemy.library.ts` Narrator fields; if the three older foes' lines (Float-Eye, Green Jelly, Death Beholder) fail the Narrator rules the chunk lists them in the PR for T and leaves them as they are.
  - Measure: the new case passes on main's content; `check-prose` and the aftermath test pass.
~~~
~~~ questions
- [T to confirm #5] The two fields have no screen today, so the lines get one first (NV1y) and T's ballot shows them in place. Or: retire `finalBlowLines` and `causeLines` and drop this plot.
- [T to confirm #6] The cruelty stops rotate 1, 2, 1, 3, 1, 4, 1, 5 across the 13 foes, a draft at the rotation stop and b one stop up, T picks a or b per foe. Or: one fixed stop for all (name it); or: a single draft per foe.
- [T to confirm #7] The seven foes cut from Chapter 1 and staged by no map, and every foe of Chapters 2 to 4, wait for the Enemy revamp (134.5) and get no aftermath prose from this plot. Or: draft the seven now.
- [T to confirm #8] The variant rule in NV1y (the felling hit's size for a win; the round limit, the last round's damage and the rounds fought for a defeat). Or: name the rule.
~~~
~~~ section Out of scope
- Aftermath prose (`finalBlowLines`, `causeLines`) for foes staged by no Chapter 1 map and for Chapters 2 to 4's foes: it waits on the Enemy revamp (134.5). Float-Eye, Green Jelly and the Death Beholder already carry theirs.
~~~

## Edit plan/README.md
~~~ old
- **177.3** · attended: T reviews the Chapter 1 lines still to be drafted from the new story; the scenes and the quest lines are approved (NV1c) · since: 2026-11-11 · until: T's word · max_age: 30d
~~~
~~~ new
- **177.3** · attended: T reviews the Chapter 1 lines still to be drafted from the new story; the scenes and the quest lines are approved (NV1c) · since: 2026-11-11 · until: T's word · max_age: 30d
- **177.?aftermathverdict** · attended: T rules on the enemy aftermath drafts (NV2a) · since: 2026-12-06 · until: T's word · max_age: 30d
~~~
