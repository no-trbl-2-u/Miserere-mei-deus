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

One round with Microsoft's `skillopt` (pip, v0.2.0), driven through its `claude_code_exec` target. It used the same data (`narrate-data.mjs`, 19 pairs), the same split (13 train, 6 held out) and the same judge (`narrate-score.mjs`) as the Node engine. This is a measurement, not a gated baseline (D57). The adapter is `scripts/skill-tune/skillopt/`. The venv, the run and every draft stayed in the session scratchpad.

- Adapter commit the round ran on: 34db1fe4e (data and judge as of 35b4c8f2c)
- Date: 2026-11-30
- Models: Sonnet drafts (target), optimizes and judges. Every call went through the counting shim, which forces `--model sonnet`.
- Judge verdict it ran under: **not measurable** (`narrate-judge.md`: 2 of 6 held-out pairs agreed, heavy position bias). Under the spec, a round under a not-measurable judge keeps nothing. The scores below are reported as computed.

### The five numbers

| | |
|---|---|
| Held-out score before (seed skill, learned section empty) | 5 of 6 (83.3%). Lint passes 6 of 6, judge scores 5 of 6. |
| Held-out score after (the one candidate) | 5 of 6 (83.3%). Lint passes 6 of 6, judge scores 5 of 6. |
| Edits proposed | 6 from reflection (3 from the 5 failed train drafts, 3 from the 8 that passed). Merged to 5, ranked down to 3 by the learning-rate budget. The candidate is those 3. |
| Edits kept | 0. SkillOpt's gate rejected the candidate (`hard 0.8333 <= current 0.8333`; it keeps a candidate only when it scores strictly higher). The not-measurable judge would also have kept nothing. `best_skill.md` is the seed. |
| Model calls | 79 for the round: 26 drafts, 50 judge, 5 optimizer (SkillOpt's own tracker logged 4 that succeeded: 2 reflection, 1 merge, 1 ranking). Plus 2 smoke-test calls before it, so the shim counted 81 of 100. None were refused. |
| Wall time | 250 s for the round (SkillOpt's step: 195 s; drafting 97 s, reflection 22 s, merge 15 s, ranking 7 s, held-out eval 55 s), 4 drafts in parallel |

Train-side rollout under the seed skill scored 8 of 13 (lint passes 13 of 13, judge scores 8 of 13).

**What the numbers mean.** They cannot tell an improvement from noise. In most held-out judgements the judge picked whichever line was shown first (`cut, kept` across the two orders), so a draft "scored" because of the A/B order, not because of its text. Before and after scored the same total, but on different pairs: E-09 dropped out and the second E-13 came in.

**Defect in this run (fixed after it, in c0b2adee4).** A slot with one keep and two cuts makes two pairs. The adapter gave both the same item id, so their drafts shared one workspace and one prediction directory. Two pairs were hit. Held-out E-13: both drafts rewrote the Causeway Warden cut, so the Low-Water Man pair was never drafted from its own task, before or after. Train N-01 and N-02: the optimizer saw one transcript for each slot instead of two. The defect was the same on both sides of the gate, so the comparison is still like for like, but the held-out set was really 5 distinct tasks. A rerun after the fix needs about 79 more calls. With 19 left under this session's 100-call cap, there was no room for one.

### Setup steps, as run

1. `python3 --version`: Python 3.13.18.
2. `python3 -m venv <scratchpad>/skillopt-venv`: ok.
3. `<venv>/bin/pip install skillopt==0.2.0`: ok. It pulled openai, azure-identity, numpy, openpyxl, pydantic, httpx and others. The CLIs installed are `skillopt-train`, `skillopt-eval` and `skillopt-sleep`. There is no `skillopt` command.
4. Read the installed source: `scripts/train.py`, `skillopt/config.py`, `engine/trainer.py`, `envs/base.py`, `datasets/base.py`, `model/claude_backend.py`, `model/codex_harness.py`, `evaluation/gate.py`, `gradient/{reflect,aggregate}.py`, `optimizer/{clip,skill}.py`.
5. **The wheel cannot train as installed.** It ships no prompt files: the RECORD lists only `.py` files, and `skillopt/prompts/` holds just `__init__.py`. The sdist (`pip download skillopt==0.2.0 --no-binary :all:`) has none either. A zero-cost dry run (a fake shim, no model call) failed at step 2/6 REFLECT with `FileNotFoundError: Prompt 'analyst_success' not found. Searched: skillopt/prompts/analyst_success.md`.
6. `git clone --depth 1 --branch v0.2.0 https://github.com/microsoft/SkillOpt.git <scratchpad>/skillopt-src/repo`: ok. Every `.py` under `skillopt/` is identical to the wheel's. Only the `.md` and `.yaml` files differ.
7. Copied the 21 generic prompts: `cp <repo>/skillopt/prompts/*.md <venv>/.../site-packages/skillopt/prompts/`. The dry run then completed.
8. Installed the shim: `cp scripts/skill-tune/skillopt/claude-shim.sh <scratchpad>/shim-bin/claude`, put first on PATH, with `SKILLTUNE_COUNTER` and `SKILLTUNE_CAP=100`.
9. Smoke test: 2 real calls through the shim. One `claude_code_exec` draft (CLI mode, `--tools Read`, `dontAsk`) returned a line in 16 s. One `claude_chat` optimizer call returned JSON in 6 s.
10. The round: `PATH=<shim-bin>:$PATH SKILLTUNE_COUNTER=... SKILLTUNE_CAP=100 EXEC_EMPTY_RESPONSE_RETRIES=0 <venv>/bin/python -I -B scripts/skill-tune/skillopt/run_round.py --out <scratchpad>/real < /dev/null`: exit 0.

Settings forced by this environment:

- `claude_code_exec_max_thinking_tokens: 0`. The default of 16384 adds `--max-thinking-tokens`, which this CLI (2.1.333) does not list.
- `claude_code_exec_use_sdk: cli`. The `claude-agent-sdk` extra is not installed.
- `claude_code_exec_effort: ""`.
- `EXEC_EMPTY_RESPONSE_RETRIES=0`, so an empty draft is not silently re-run.

### Adapter mapping

- **Engine entry:** SkillOpt has no plugin hook for a new environment: `scripts/train.py` keeps a fixed registry. `run_round.py` imports that CLI module, adds `narrate` to `_ENV_REGISTRY` and calls its `main()`. The installed package is not patched beyond the copied prompts.
- **Items and split:** one item per verdict pair. `train` maps to SkillOpt `train/` and `heldout` maps to `val/`, the selection split the gate scores. `test/` is empty (`eval_test: false`). SkillOpt's own ratio split is not used.
- **Draft task:** the surface, the cruelty stop, and T's cut line as the line to replace. T's kept line, final words and note go only into the hidden reference the optimizer reads, and only for train pairs.
- **Seed skill:** the trainable document is the learned section alone (`## Learned from T's verdicts`, empty). The narrate `SKILL.md` goes into every draft's workspace as `NARRATE_SKILL.md`, as fixed context the optimizer never edits. That is the closest SkillOpt equivalent: it trains exactly one document.
- **Score:** `judge-bridge.mjs` runs `lintPass` and `modelJudge` in both A/B orders on the draft against T's kept line. `hard` = lint passes and the judge picks the draft in at least one order (it cannot tell them apart, or it prefers the draft). `soft` = the mean of the two parts. The gate metric is `hard`.
- **Round size:** 1 epoch, 1 step, batch 13 (every train pair), minibatch 13, learning rate (edit budget) 3, constant schedule. Slow update, meta skill and skill-aware reflection are off.

### Proposed edits (suggestions only, quoted verbatim; none adopted)

The three edits in the rejected candidate:

> ### Rewrite rules for 'editor cut this draft' tasks
> - Keep EVERY fact and image from the draft: each named object, place, count, direction and character. Do not compress into a few fragments. A shorter line that loses facts always loses.
> - Do not return the draft with small word swaps, and do not append a tag line or echo phrase (such as a repeated slogan) after the last sentence. Rebuild the weak sentences. Keep a draft sentence as it stands only when it is already concrete and strong.
> - Before writing, find the draft's weakest sentence. It is usually a stinger, aphorism, or attitude line like 'it does not want you here' or 'no one owes for it'. Replace it with a concrete event, act, or consequence that implies the same thing.
> - Keep the draft's subject, named places and objects. Do not invent new named entities or backstory. Any added detail must follow from the draft's own facts.

> ### Register and ending
> - The kept line is usually in a different register from the cut draft. If the draft is clipped fragments, rebuild it as one longer line joined by 'and... and', with each clause adding a physical detail or the thing's behaviour (a wall that stops and the sea comes over it regardless). If the draft is a long run-on, break it into short flat sentences, each carrying one image or fact.
> - End on the last concrete, understated image or fact (an object, an action, a quiet turn of fact). Never end on a punchline, a repeated word, an explanatory moral or a generic doom line.

> ### Output
> - Work in one step with no clarifying questions. Return exactly one <answer>...</answer> block containing only the finished line or lines.

The ranking step dropped two merged edits, "Concrete over abstract" and "Clarity and diction".

### What it would take to run it again

- The same 10 steps (see `scripts/skill-tune/skillopt/README.md`), including copying the prompts from the v0.2.0 tag. Without them, a pip install alone stops at reflection.
- About 79 Sonnet calls and 4 to 5 minutes for one round at this size, under the 100-call cap.
- A judge that is measurable first. Until then, every gate decision is made on position-biased scores.

## Side by side, for T's pick (190.5)

| | Node engine | SkillOpt package |
|---|---|---|
| Held-out score before / after | 60% / 60% (5 slots) | 83% / 83% (6 pairs, 5 distinct tasks) |
| Edits proposed / kept | 3 / 0 | 3 / 0 |
| Model calls | 81 | 79 (81 with 2 smoke tests) |
| Wall time | 681 s, drafts one at a time | 250 s, 4 drafts in parallel |
| Setup | none beyond the repo | a venv, the pip package, and 21 prompt files copied from the GitHub tag (the wheel ships without them) |
| Runs in `npm test` | its tests do (fakes, no model calls) | no |

The two scores are not on one scale. The Node engine drafts a fresh line from the slot brief and scores it when T's kept line does not win both A/B orders; the SkillOpt adapter asks for a rewrite of T's cut line and scores it when the judge picks the draft in at least one order. Neither result shows an improvement: the judge is not measurable (`narrate-judge.md`), so both gates kept nothing, and each slot moves the Node score by 20 points.
