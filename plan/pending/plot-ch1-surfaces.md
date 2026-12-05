---
date: 2026-12-05
---
## Add plan/177-nv1-narrator-voice.md
~~~ acceptance
- **A?hazardline** A hazard node's own line shows on the hazard screen. Today `state/actions.ts` opens the hazard (`beginHazardAction`) and drops `result.event.description`, and `app/hazard/index.tsx` never reads it. The line shows above the board, unclipped at phone width, for every Breakwater hazard node. A screen test pins it with the longest line.
- **A?finishline** When the player kills a foe that has a finish line (its `mercyLines` finish entry: Quay-Crab, Bilge-Stalker, Coralback), the victory screen shows that line. Today `CombatEncounterPanel.tsx` skips the summary modal when the foe fell, and `VictoryScreen` takes no line. A foe with no finish line shows nothing new. A screen test pins both.
- **A?deadcopy** No Chapter 1 screen can show a `[content]` fallback:
  - `VILLAGE_CARD_SHOP_LINE` and `VILLAGE_EQUIPMENT_LINE` (read by nothing) are deleted.
  - `VILLAGE_HOST_LINE`, `QUEST_GIVER_FALLBACK` and `QUEST_LOCKED_LINE`, the fallbacks for a node that authors no line of its own, are removed.
  - A village node's description and a quest node's description and locked line become required. A test over every chapter's village and quest nodes fails on a missing one.
~~~
~~~ chunks
- [ ] **177.?hazardline** A hazard shows its node's line · S · closes A?hazardline · needs — · alias: NV1t
  - `state/actions.ts` (carry the description into the hazard slice), `app/hazard/index.tsx`, a screen test.
  - The words stay the placeholders until 177.6 lands T's approved lines. This chunk only gives them a place.
  - Measure: the hazard screen test shows the node's line, and the 2026-12-04 packet's longest hazard draft fits at 390 px in a screenshot in the PR.
- [ ] **177.?finishline** The victory screen shows the felled foe's finish line · S · closes A?finishline · needs — · alias: NV1u
  - `components/combat/encounter/CombatEncounterPanel.tsx`, the victory screen and its presenter, and a screen test.
  - Measure: Quay-Crab's finish line shows on victory; a foe without one shows none.
- [ ] **177.?deadcopy** No `[content]` fallback can reach a Chapter 1 screen · S · closes A?deadcopy · needs — · alias: NV1v
  - `state/presenters/village.copy.ts`, `village.engine.ts`, `quest.copy.ts`, `quest.engine.ts`, the quest and village node types, and a test over every chapter's nodes.
  - Measure: grep finds none of the five constants; the new test passes on main's content.
~~~

## Edit plan/177-nv1-narrator-voice.md
~~~ old
`quest.copy.ts`, `village.copy.ts` (the three counter lines only), `relic-source.copy.ts`.
~~~
~~~ new
`quest.copy.ts`, `village.copy.ts` (the rest counter line only; the card-shop and equipment lines are deleted by NV1v, and the quest fallback lines go with them), `relic-source.copy.ts`.
~~~

## Edit plan/README.md
~~~ old
| 177 | The Narrator's voice, and Chapter 1's unwritten lines in it | [177-nv1-narrator-voice.md](177-nv1-narrator-voice.md) | planned | 5 left |
~~~
~~~ new
| 177 | The Narrator's voice, and Chapter 1's unwritten lines in it | [177-nv1-narrator-voice.md](177-nv1-narrator-voice.md) | planned (**Asap**: NV1t, NV1u, NV1v) | 8 left |
~~~

## Edit plan/README.md
~~~ old
- **99.13** · automate footgun `resolve-after-move-unsaved` (seen 2×), spec 99's ladder chunk.
~~~
~~~ new
- **99.13** · automate footgun `resolve-after-move-unsaved` (seen 2×), spec 99's ladder chunk.
- **177.?hazardline** · NV1t: a hazard shows its node's line (T, `/plot asap`, 2026-12-05)
- **177.?finishline** · NV1u: the victory screen shows the felled foe's finish line (T, `/plot asap`, 2026-12-05)
- **177.?deadcopy** · NV1v: no `[content]` fallback can reach a Chapter 1 screen (T, `/plot asap`, 2026-12-05)
~~~
