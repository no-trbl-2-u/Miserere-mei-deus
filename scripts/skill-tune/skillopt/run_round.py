"""One SkillOpt round on /narrate (spec 190.4). A dev tool: nothing in npm test or the build runs it.

    <venv>/bin/python -I scripts/skill-tune/skillopt/run_round.py --out <scratchpad>/skillopt-run

Run it with the counting `claude` shim first on PATH (see README.md). It writes the split,
the seed skill and SkillOpt's run under --out, then prints and saves round.json: held-out
score before and after, edits proposed and kept, model calls (the shim's counter), wall time.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import narrate_env  # noqa: E402


def counter_value() -> int | None:
    path = os.environ.get("SKILLTUNE_COUNTER")
    if not path or not os.path.exists(path):
        return None
    with open(path) as f:
        return int((f.read().strip() or "0"))


def refused_calls() -> int:
    path = os.environ.get("SKILLTUNE_COUNTER", "") + ".log"
    if not os.path.exists(path):
        return 0
    with open(path) as f:
        return sum(1 for line in f if " refused " in line)


def read_json(path: str):
    if not os.path.exists(path):
        return None
    with open(path) as f:
        return json.load(f)


def part_shares(results: list[dict] | None) -> dict | None:
    if not results:
        return None
    n = len(results)
    return {
        "n": n,
        "hard": sum(int(r.get("hard", 0)) for r in results),
        "lint": sum(1 for r in results if r.get("lint")),
        "judge": sum(int(r.get("judge", 0) or 0) for r in results),
    }


def collect(run: str) -> dict:
    """The five numbers, from SkillOpt's own artifacts."""
    history = read_json(os.path.join(run, "history.json")) or []
    state = read_json(os.path.join(run, "runtime_state.json")) or {}
    base = read_json(os.path.join(run, "selection_eval_baseline", "results.json"))
    step = history[0] if history else {}
    step_dir = os.path.join(run, "steps", "step_0001")
    cand = read_json(os.path.join(step_dir, "selection_eval", "results.json"))
    ranked = read_json(os.path.join(step_dir, "ranked_edits.json")) or {}
    merged = read_json(os.path.join(step_dir, "merged_patch.json")) or {}
    apply_report = read_json(os.path.join(step_dir, "edit_apply_report.json")) or []
    train = read_json(os.path.join(step_dir, "rollout", "results.json"))
    best = ""
    if os.path.exists(os.path.join(run, "best_skill.md")):
        with open(os.path.join(run, "best_skill.md")) as f:
            best = f.read()
    action = step.get("action")
    return {
        "heldout_before": part_shares(base),
        "heldout_after": part_shares(cand),
        "train_rollout": part_shares(train),
        "gate_action": action,
        "edits_raw_patches": step.get("n_patches"),
        "edits_merged": len(merged.get("edits", []) or []),
        "edits_proposed": ranked.get("edits", []) or [],
        "edits_applied": [r for r in apply_report if str(r.get("status", "")).startswith("applied")],
        "edits_kept_by_skillopt_gate": len(ranked.get("edits", []) or []) if action in ("accept", "accept_new_best") else 0,
        "best_skill_equals_seed": best.strip() == narrate_env.SEED_SKILL.strip() or not best,
        "best_skill": best,
        "best_score": state.get("best_score"),
        "current_score": state.get("current_score"),
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True, help="run directory, in the scratchpad")
    ap.add_argument("--config", default=os.path.join(HERE, "config.yaml"))
    args = ap.parse_args()
    out = os.path.abspath(args.out)
    os.makedirs(out, exist_ok=True)

    split_dir = os.path.join(out, "split")
    counts = narrate_env.write_split(split_dir)
    seed_path = os.path.join(out, "seed_skill.md")
    with open(seed_path, "w", encoding="utf-8") as f:
        f.write(narrate_env.SEED_SKILL)
    run = os.path.join(out, "run")

    import scripts.train as train  # SkillOpt's own CLI module

    train._register_builtins()
    train._ENV_REGISTRY["narrate"] = narrate_env.NarrateAdapter
    sys.argv = ["skillopt-train", "--config", args.config, "--cfg-options",
                f"env.split_dir={split_dir}", f"env.skill_init={seed_path}", f"env.out_root={run}"]

    calls_before = counter_value() or 0
    t0 = time.time()
    failure = None
    try:
        train.main()
    except BaseException as e:  # noqa: BLE001
        failure = f"{type(e).__name__}: {e}"
        traceback.print_exc()
    wall = time.time() - t0

    result = {
        "split": counts,
        "wall_time_s": round(wall, 1),
        "model_calls": (counter_value() or 0) - calls_before,
        "refused_calls": refused_calls(),
        "failure": failure,
        **collect(run),
    }
    with open(os.path.join(out, "round.json"), "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print(json.dumps({k: v for k, v in result.items() if k != "best_skill"}, ensure_ascii=False, indent=2))
    return 1 if failure else 0


if __name__ == "__main__":
    sys.exit(main())
