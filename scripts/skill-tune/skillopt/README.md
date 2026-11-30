# SkillOpt adapter (spec 190.4)

A dev tool that runs one tuning round on `/narrate` with Microsoft's `skillopt` package
(pip, v0.2.0), on the same data, split and judge as the Node engine. Nothing in `npm test`,
the app or any build runs or imports it. The venv, the run and every draft stay in the
session scratchpad and are never committed. The result goes in
`docs/reports/skill-tune/engine-trial.md`, under "SkillOpt package".

## Files

| File | What it does |
|---|---|
| `narrate_env.py` | The SkillOpt environment: pairs from `narrate-data.mjs --json` as items, our split as SkillOpt's train and val, a `claude_code_exec` draft per item, scored by the judge bridge |
| `judge-bridge.mjs` | One draft against T's kept line through `narrate-score.mjs` (lint pass, then the judge in both A/B orders). Prints one JSON line |
| `run_round.py` | Writes the split and the seed skill, registers the environment with SkillOpt's `skillopt-train` CLI, runs one round, and saves `round.json` with the five numbers |
| `config.yaml` | One epoch, one step: all 13 train pairs in one batch, at most 3 edits, the gate on the held-out pairs |
| `claude-shim.sh` | The cap. Installed as `claude` first on PATH. It counts every call, refuses past 100, and forces `--model sonnet` |

## Mapping

- **Items:** one item per verdict pair. The draft task names the surface and the cruelty stop, and shows T's cut line as the line to replace. T's kept line, final words and note go only into the hidden reference text the optimizer reads, and only for train pairs.
- **Split:** our `side`. `train` goes to SkillOpt `train/`, `heldout` goes to `val/` (the selection split its gate scores on), and `test/` is empty (`eval_test: false`).
- **Skill:** the trainable document is the learned section alone (`## Learned from T's verdicts`, empty). The narrate `SKILL.md` is written into every draft's workspace as `NARRATE_SKILL.md`, as fixed context the optimizer cannot edit.
- **Score:** `hard` is 1 when the draft passes the lint and the judge picks it in at least one of the two orders (it cannot tell it from T's keep, or it prefers it). `soft` is the mean of the two parts. The gate compares `hard` and keeps a candidate only when it is strictly higher (`cand > current`).
- **Models:** Sonnet for both the target (`claude_code_exec`, CLI mode, `Read` only, `dontAsk`) and the optimizer (`claude_chat`). The judge's two calls go through `model.mjs`. All three pass through the shim.

## Run it again

```bash
S=<scratchpad>
python3 -m venv $S/skillopt-venv
$S/skillopt-venv/bin/pip install skillopt==0.2.0
# The wheel ships no prompt files, so reflection fails without them. Copy them from the v0.2.0 tag:
git clone --depth 1 --branch v0.2.0 https://github.com/microsoft/SkillOpt.git $S/skillopt-src/repo
cp $S/skillopt-src/repo/skillopt/prompts/*.md $S/skillopt-venv/lib/python3.13/site-packages/skillopt/prompts/
mkdir -p $S/shim-bin && cp scripts/skill-tune/skillopt/claude-shim.sh $S/shim-bin/claude && chmod +x $S/shim-bin/claude
PATH=$S/shim-bin:$PATH SKILLTUNE_COUNTER=$S/counter SKILLTUNE_CAP=100 EXEC_EMPTY_RESPONSE_RETRIES=0 \
  $S/skillopt-venv/bin/python -I -B scripts/skill-tune/skillopt/run_round.py --out $S/run < /dev/null
```

To check the plumbing without a model call, add `SKILLTUNE_FAKE=1` and point `SKILLTUNE_COUNTER` at a fresh file.
