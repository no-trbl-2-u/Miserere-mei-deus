# 190 — /narrate learns from T's ballot verdicts

> After every narrator ballot T closes, a tuning round reads the verdicts, proposes small edits to how `/narrate` drafts, and stages them for T only when they score strictly better on verdicts the round never saw.

## Why

### Sources

- **T, 2026-11-29:** "Look up Microsoft's SkillOpt and tell me if you see any room for it's application within this project".
- **T, 2026-11-30:** "Plot what this would look like in order to continuously enhance our ballots", then "also desperately plot the narration one as well", then "Separately" (narration and card drafting are two plots; the card one is its own spec and PR).
- **T, 2026-11-30, in session:** both plots go on the Asap lane ("Both asap"); the engine is not picked up front ("Trial both, then pick").
- **SkillOpt** (Microsoft Research, MIT, `github.com/microsoft/SkillOpt`, v0.2.0 read on 2026-11-29): it treats one skill document as the trainable state of a frozen agent. A round runs the agent on scored tasks, reflects on the failures, proposes small add, delete or replace edits, and keeps a candidate only when it scores strictly higher on a held-out split. It needs an automatic scorer and a held-out split. Its docs state no per-run cost.

### What exists today

- **The skill.** `.claude/skills/narrate/SKILL.md` (183 lines) holds the voice rules T locked, the scope table, the cruelty stops and the drafting procedure. It changes only when a session edits it by hand.
- **The verdicts.** `plan/ballots/narrator-enemies.md` records rounds 1 to 4 (round 1: no slot kept, with T's two notes; round 2: `kept 7 of 13`, one `KEEP x | cut: y | note:` line per slot, `*` marking T's changed words). `plan/ballots/narrator-voice.md` records the locked passages and the rejections with reasons. `plan/ballots/narrator-chapter1.md` and `narrator-chapter1-5.md` record lines approved as written. The set is small: the first chunk counts it, and the spec does not assume a number.
- **A ledger reader, for another job.** `scripts/narrator-verdicts.test.mjs` (spec 177) reads `narrator-chapter1.md` to check approved lines against the game. It does not read keeps against cuts.
- **A lint.** `scripts/check-prose.mjs` applies the Narrator's lintable rules (sentence cap, banned words) to listed fields.
- **Nothing learns from a verdict.** T's notes ("Don't be so literal in describing them. The user can see.") reach the next round only when the session running it copies them into the skill.
- **Related, not replanned.** Spec 177 owns Chapter 1's lines and T's review of them (177.3). This spec never drafts, changes or lands a game line.

## Design

- **The target is one marked section.** `SKILL.md` gains a section `## Learned from T's verdicts`, empty at first. A tuning round may propose edits to that section only. Every line above it is T's and is frozen to the round [T to confirm #1].
- **The data.** `scripts/skill-tune/narrate-data.mjs` reads the four narrator ledgers and emits one record per judged candidate: ballot id, slot, surface, cruelty stop where the ledger gives it, the candidate text, the verdict (`kept`, `kept-edited`, `cut`, `redrawn`), T's note, and T's final text when T changed words. A slot with a keep and a cut yields a **pair**. It is generated on demand and never committed; the ledgers stay the only record.
- **The split.** Pairs are split train and held-out by a hash of the slot id (about 70 to 30), stable across runs, so a round never tunes on a held-out pair. A new ballot's pairs fall on both sides by the same hash.
- **The score has two parts.**
  - **Lint pass:** the share of drafts that clear `check-prose.mjs`'s Narrator rules. Deterministic.
  - **Judge preference:** a judge prompt sees T's kept line and a fresh draft for the same slot and brief, unlabelled and in random order, and picks the one closer to T's verdicts. A draft scores when the judge cannot tell it from the kept line or prefers it.
- **The judge is measured before it is trusted.** On held-out pairs the judge picks between T's keep and T's cut. Its agreement with T is reported with the pair count. Below the floor (default 70% agreement on at least 20 held-out pairs) the round reports "not measurable" and proposes nothing [T to confirm #2].
- **A round.** Draft every held-in slot with the current skill; collect the failures with T's notes; propose at most three small edits to the learned section; re-draft the held-out slots with each candidate; keep a candidate only when its held-out score is strictly higher than the current skill's. Rejected edits are kept in the report so a later round does not propose them again.
- **Two engines, trialled once.** One round is run each way on the same data, split and judge: (a) a Node script in `scripts/skill-tune/` that follows the method above; (b) Microsoft's `skillopt` package (Python 3.10+), driven through its `claude_code_exec` target. The trial report gives, per engine: held-out score before and after, edits proposed and kept, model calls, wall time, and what it took to set up. T picks from that report.
- **How a round reaches the model.** Headless `claude -p` under the session's own sign-in. No API key is added to the repo or its secrets [T to confirm #3]. A runner that cannot do this stops loud (reflex 2) and the chunk says so; it does not fall back to a made-up score.
- **A cap.** A round stops at 300 model calls and reports what it finished [T to confirm #4].
- **Staged, never applied.** A round's output is a proposal file, `plan/ballots/tuning/narrate-<YYYY-MM-DD>.md`: the edit as a diff of the learned section, the scores, the judge's agreement, and three before-and-after drafts. The round's PR carries the proposal and the report and **never** the edit to `SKILL.md`, because a `loop:pr` PR merges without T (D95). T adopts or rejects in an attended session.
- **Drafts stay in the scratchpad.** Every draft a round writes is scoring material. None is committed, shown as content or put in the game (D88, D99).
- **Continuous.** `node scripts/skill-tune/status.mjs` prints, per target, how many verdict pairs are newer than the last adopted or rejected proposal. The step that writes a narrator ballot's verdicts into its ledger gains one line: run the status, and when it is not zero, run a round. `/digest` lists a non-zero count.

### Decisions made upfront (do not ask)

- `D?skill-tuning-staged` (proposed): text a tuning round proposes for a skill or a drafting procedure is staged as a proposal file and adopted only by T's word; a round keeps a candidate only when it scores strictly higher on held-out verdicts; a judge below its agreement floor proposes nothing.
- The round edits no file under `axiomancer-mechanics/` or `axiomancer-mobile/`.
- The report is a measurement, not a gated baseline (D57). No CI gate reads it.
- The Python engine, if T picks it, is a dev tool only: nothing in `npm test`, the app or the build depends on it.
- Other ballot kinds (screens, look, enemy movesets) are out of scope.

### Out of scope

- Card drafting (its own spec, plotted the same day).
- SkillOpt-Sleep (the nightly reader of agent sessions): cloud and CI sessions here are short-lived.
- Any change to the voice bible, `NARRATOR.md`.

## Acceptance

- **A1** `node scripts/skill-tune/narrate-data.mjs` prints the records and pairs from the four narrator ledgers with a count per ledger and per verdict; a test pins the parse on the round 2 paste in `narrator-enemies.md` (seven kept, the two `*` edits) and fails on a verdict line it cannot read.
- **A2** The split is stable: the same slot id lands on the same side on every run, and a test pins it.
- **A3** The judge's agreement with T on the held-out pairs is reported with the pair count, and the run reports "not measurable" below the floor.
- **A4** The trial report holds the Node engine's round: scores before and after, edits proposed and kept, model calls, wall time.
- **A5** The trial report holds the `skillopt` package's round on the same data, split and judge, with the same numbers and its setup steps; or it says exactly which step failed and why.
- **A6** T's engine pick is recorded in this spec (attended).
- **A7** A tuning round writes `plan/ballots/tuning/narrate-<date>.md` with the diff, the scores, the judge's agreement and three before-and-after drafts, and proposes nothing when no candidate beats the current skill on held-out pairs.
- **A8** A test fails when a tuning round's change set touches `.claude/skills/narrate/SKILL.md` outside an attended adoption, or any file under the two game packages.
- **A9** T's word on the first proposal (adopt, adopt in part, reject) is recorded in the proposal file, and `SKILL.md`'s learned section matches it (attended).
- **A10** `node scripts/skill-tune/status.mjs` prints the count of verdict pairs newer than the last ruled proposal; the ledger-writing step and `/digest` name it; a test pins the count on a fixture ledger.

## Open questions

1. [T to confirm #1] May a round propose edits only to the learned section? Default: yes, T's rules above it are frozen. Or: the whole skill, still staged.
2. [T to confirm #2] The judge's floor. Default: 70% agreement with T on at least 20 held-out pairs. Or: another number; or no floor, with the agreement printed beside every score.
3. [T to confirm #3] How a round reaches the model. Default: `claude -p` under the session's sign-in, no API key added. Or: an API key in the repo's secrets.
4. [T to confirm #4] The cap per round. Default: 300 model calls. Or: another number.

## Chunks

Measure: 10 open · 0 closed · next A11

- [ ] **190.1** Verdict pairs from the narrator ledgers · M · closes A1, A2 · needs — · alias: NT1a
  - `scripts/skill-tune/narrate-data.mjs`, its test in the root `npm test`, and the stable split. Reads the four ledgers named in Why; writes nothing to the repo.
  - Measure: the count of records and pairs per ledger is printed, and the round 2 paste parses to seven keeps.
- [ ] **190.2** The judge, and how often it agrees with T · M · closes A3 · needs 190.1 · alias: NT1b
  - The judge prompt, the lint-pass score, the model call through `claude -p` with the cap, and the agreement run on held-out pairs. The report goes to `docs/reports/skill-tune/narrate-judge.md` with the commit it ran on.
  - A runner that cannot reach the model stops loud; the chunk is then run in an attended session and says so.
  - Measure: agreement percent, pair count, and "measurable" or "not measurable".
- [ ] **190.3** Engine trial: one round the Node way · M · closes A4 · needs 190.2 · alias: NT1c
  - `scripts/skill-tune/round.mjs`: draft, reflect, propose at most three edits, gate on held-out. Its section of `docs/reports/skill-tune/engine-trial.md`.
  - Measure: the report's Node section carries all five numbers.
- [ ] **190.4** Engine trial: one round with Microsoft's SkillOpt package · M · closes A5 · needs 190.2 · alias: NT1d
  - An adapter that feeds the same data, split and judge to `skillopt` (pip, Python 3.10+, `claude_code_exec`). Its section of the same report, with the setup steps as run. Nothing is added to `npm test` or the build.
  - Measure: the report's SkillOpt section carries the same five numbers, or names the step that failed.
- [ ] **190.5** T picks the engine (attended) · S · closes A6 · needs 190.3, 190.4 · alias: NT1e
  - T reads `engine-trial.md` and says Node, SkillOpt, or stop. The pick is written into this spec's Design. On "stop", the chunks after this one are dropped by T's word.
  - Measure: the pick is in the spec.
- [ ] **190.6** The first tuning round on /narrate, staged · M · closes A7, A8 · needs 190.5 · alias: NT1f
  - The learned section added to `SKILL.md`, empty, in this chunk (the one edit to the skill a loop PR makes). One round with the picked engine; the proposal file; the test of A8.
  - Measure: a proposal file exists with its scores, or the run reports that no candidate beat the current skill.
- [ ] **190.7** T rules on the first proposal (attended) · S · closes A9 · needs 190.6 · alias: NT1g
  - T reads the three before-and-after drafts and the diff, and adopts, adopts in part or rejects. The session applies T's word to the learned section and records it in the proposal file.
  - Measure: the proposal file carries T's word and the skill matches it.
- [ ] **190.8** Each closed narrator ballot asks for the next round · S · closes A10 · needs 190.7 · alias: NT1h
  - `scripts/skill-tune/status.mjs`, its test, one line in `plan/ballots/README.md` "When T pastes results" and in the narrate skill's ledger step, and the `/digest` line.
  - Measure: on a fixture ledger with two new pairs the status prints 2.
