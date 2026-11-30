# Engine trial: one tuning round, two engines

A measurement, not a gated baseline (D57). The same data, split and judge for both engines: the 19 narrator pairs from `scripts/skill-tune/narrate-data.mjs` (13 train, 6 held out; the round uses the first pair of each slot: 10 train slots, 5 held-out slots), the judge of `scripts/skill-tune/narrate-score.mjs` (voice section only, never T's notes), Sonnet for drafts, judge and optimizer, a cap of 100 model calls per round. Nothing is applied to the skill.

- Commit: 43c2fc3a8ed5780dc5246a85daaba4ced55b2850
- Date: 2026-11-30
- Model: Sonnet (`claude -p --model sonnet`)

## Node engine

Written by `node scripts/skill-tune/narrate-round.mjs` (`scripts/skill-tune/round.mjs`). The score of a skill is the share of held-out slots where its draft passes the lint and the judge does not prefer T's kept line (T's line must win both A/B orders to count against the draft).

- Judge verdict the round ran under: not measurable (`docs/reports/skill-tune/narrate-judge.md`)
- Held-out score before: 60.0%
- Held-out score after: 60.0%
- Edits proposed: 3
- Edits kept: 0 (not measurable: nothing kept)
- Model calls: 81 of 100 (plan: 81; 10 train slots, 5 held-out slots, 3 candidates scored)
- Wall time: 680.9 s
- Train score of the current skill (information): 60.0%

### Edits proposed (verbatim; suggestions for the learned section, not content)

- `ADD: Write short, plain, declarative sentences with a past-tense backstory ("He sat down beside it", "She called it steady") and a closing turn that shows what time or the sea has done. Don't write one long comma-chained sentence or end on an abstract irony.`
- `ADD: Be explicit about every custom, rule or role you mention: say plainly who did what and when, and name the concrete act. Don't use bare shorthand like "the custom" or "calls the custom".`
- `ADD: For map descriptions, use concrete physical images and let a flat fragment list or an "and... and..." run carry the scene. Show the people and the tide doing something, and skip metaphor and "waits" or "has stood longer than" framing.`

### Candidate held-out scores

- 80.0% with `ADD: Write short, plain, declarative sentences with a past-tense backstory ("He sat down beside it", "She called it steady") and a closing turn that shows what time or the sea has done. Don't write one long comma-chained sentence or end on an abstract irony.`
- 80.0% with `ADD: Be explicit about every custom, rule or role you mention: say plainly who did what and when, and name the concrete act. Don't use bare shorthand like "the custom" or "calls the custom".`
- 80.0% with `ADD: For map descriptions, use concrete physical images and let a flat fragment list or an "and... and..." run carry the scene. Show the people and the tide doing something, and skip metaphor and "waits" or "has stood longer than" framing.`

## SkillOpt package

Filled by 190.4.
