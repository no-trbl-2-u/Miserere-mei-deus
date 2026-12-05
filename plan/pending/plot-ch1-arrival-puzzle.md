---
date: 2026-12-05
---
## Add plan/177-nv1-narrator-voice.md
~~~ acceptance
- **A?arrivalcard** A Breakwater fight, elite or boss node whose arrival line T has approved opens on the narrator card (the cutscene screen's look: the teller over a vellum panel) before the fight reveal; an elite's card adds its "Holds the road to <place>" line. A node whose line is still a placeholder shows no card. The reveal itself stays as T settled it on 2026-11-11 (name, LEVEL, VITAE, figure; FR1a). A screen test pins a card, an elite's road line and a placeholder node with no card (T, 2026-12-05: option C of the four placements).
- **A?round6** Round 6 of the Chapter 1 ledger drafts every Breakwater arrival line (each node in `BREAKWATER_ENCOUNTER_NODES`), two candidates per slot, with `/narrate` at cruelty stops rotating 1 to 5 across the slots (T, 2026-12-05), within the arrival line cap; the ballot page shows each draft on the arrival card's mock.
~~~
~~~ chunks
- [ ] **177.?arrivalcard** A fight's arrival line plays on a narrator card before the reveal · S · closes A?arrivalcard · needs — · alias: NV1w
  - The before-scene path (`resolve-map-event.ts`, `game.reducer.ts`, `state/actions.ts`, `app/cutscene/index.tsx`) plays a one-panel card from `arrivalLineAt`; `state/presenters/encounter-reveal.engine.ts` keeps `arrivalLine` and `roadLine` for it and the reveal draws neither; `arrival-lines.ts`'s comment says where the line shows.
  - A node with a before-scene plays the arrival line as that scene's last panel [T to confirm #3]. The card plays once per run per node, like the before-scenes [T to confirm #4].
  - Measure: the screen test passes; with one test-only approved line, a 390 px screenshot of the card and of the unchanged reveal is in the PR.
- [ ] **177.?round6** Round 6: the arrival lines drafted for T's ballot · S · closes A?round6 · needs — · alias: NV1x
  - `plan/ballots/narrator-chapter1-6.md` and `narrator-chapter1-6.ballot.html` (from `ballot-shell.html`), listed in `plan/ballots/index.html`; `.claude/skills/narrate/SKILL.md` for the stops and caps; `node scripts/check-prose.mjs` on the drafts.
  - T's verdict is NV1c's (177.3); NV1e (177.5) lands the approved lines.
  - Measure: the ballot opens with every encounter node's slot and two drafts each, every draft within 32 words.
~~~
~~~ questions
- [T to confirm #3] On the seven nodes that already play a before-scene, the arrival line is that scene's last panel. Or: its own card after the scene; or: no arrival card on those nodes.
- [T to confirm #4] The arrival card plays once per run per node, like the before-scenes. Or: on every arrival at the node.
~~~

## Edit plan/177-nv1-narrator-voice.md
~~~ old
- **A5** Arrival lines. Every approved arrival line is in `arrival-lines.ts`, keyed by node; the fight reveal shows the longest one unclipped.
~~~
~~~ new
- **A5** Arrival lines. Every approved arrival line is in `arrival-lines.ts`, keyed by node; the arrival card (A?arrivalcard) shows the longest one unclipped.
~~~

## Edit plan/177-nv1-narrator-voice.md
~~~ old
  - Measure: the verdicts test passes for this surface; a screenshot of the fight reveal with the longest line is in the PR.
~~~
~~~ new
  - Measure: the verdicts test passes for this surface; a screenshot of the arrival card with the longest line is in the PR.
~~~

## Edit plan/README.md
~~~ old
planned (**Asap**: NV1t, NV1u, NV1v)
~~~
~~~ new
planned (**Asap**: NV1t, NV1u, NV1v, NV1w, NV1x)
~~~

## Edit plan/README.md
~~~ old
| 99 | Guard the traps
~~~
~~~ new
| 196 | The hazard puzzle says how it plays | [196-hr1-puzzle-rules.md](196-hr1-puzzle-rules.md) | planned (**Asap**: 196.1 and 196.2) | 4 left |
| 99 | Guard the traps
~~~

## Edit plan/README.md
~~~ old
- **195.2** · CG1b: a loop PR red from an old main is refreshed, and a hung check gets one retry (T, `/plot asap`, 2026-12-04)
~~~
~~~ new
- **195.2** · CG1b: a loop PR red from an old main is refreshed, and a hung check gets one retry (T, `/plot asap`, 2026-12-04)
- **177.?arrivalcard** · NV1w: a fight's arrival line plays on a narrator card before the reveal (T, `/plot asap`, 2026-12-05)
- **177.?round6** · NV1x: round 6, the arrival lines drafted for T's ballot (T, `/plot asap`, 2026-12-05)
- **196.1** · HR1a: the puzzle's stakes card and board make room for rules text (T, `/plot asap`, 2026-12-05)
- **196.2** · HR1b: the rules lines drafted for T's ballot (T, `/plot asap`, 2026-12-05)
~~~

## Edit plan/README.md
~~~ old
- **177.3** · attended: T reviews the Chapter 1 lines still to be drafted from the new story; the scenes and the quest lines are approved (NV1c) · since: 2026-11-11 · until: T's word · max_age: 30d
~~~
~~~ new
- **177.3** · attended: T reviews the Chapter 1 lines still to be drafted from the new story; the scenes and the quest lines are approved (NV1c) · since: 2026-11-11 · until: T's word · max_age: 30d
- **196.3** · attended: T rules on the puzzle rules drafts (HR1c) · since: 2026-12-05 · until: T's word · max_age: 30d
~~~
