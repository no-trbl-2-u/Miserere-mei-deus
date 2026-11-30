"""SkillOpt environment for the /narrate tuning trial (spec 190.4).

Feeds SkillOpt (pip `skillopt==0.2.0`) the same data, split and judge as the Node engine:

- data: `node scripts/skill-tune/narrate-data.mjs --json`, one item per verdict pair;
- split: the pair's own side ('train' -> SkillOpt train, 'heldout' -> SkillOpt val, the
  selection split its gate scores on); SkillOpt's test split is left empty;
- judge: `judge-bridge.mjs`, which runs narrate-score.mjs (lint pass + the A/B judge in
  both orders) on a fresh draft against T's kept line.

The trainable skill is the learned section alone (`## Learned from T's verdicts`, empty at
first). The narrate skill itself is fixed context: it is written into every draft's workspace
as NARRATE_SKILL.md and never offered to the optimizer as editable text.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor

from skillopt.datasets.base import BatchSpec, SplitDataLoader
from skillopt.envs.base import EnvAdapter
from skillopt.model.codex_harness import prepare_workspace, render_skill_md, run_target_exec

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
NARRATE_SKILL = os.path.join(ROOT, ".claude", "skills", "narrate", "SKILL.md")
BRIDGE = os.path.join(HERE, "judge-bridge.mjs")
DATA_SCRIPT = os.path.join(ROOT, "scripts", "skill-tune", "narrate-data.mjs")

SEED_SKILL = "## Learned from T's verdicts\n"


class CapReached(RuntimeError):
    """The shim refused a call: the round stops instead of scoring a refused call as a miss."""


def load_pairs() -> list[dict]:
    """Our pairs as SkillOpt items, with the slot's surface and cruelty stop from its records."""
    out = subprocess.run(["node", DATA_SCRIPT, "--json"], cwd=ROOT, capture_output=True, text=True, check=True)
    data = json.loads(out.stdout)
    by_slot: dict[str, dict] = {}
    for r in data["records"]:
        key = f"{r['ballot']}|{r['slot']}"
        if r.get("verdict") in ("kept", "kept-edited") or key not in by_slot:
            by_slot[key] = r
    items = []
    seen: dict[str, int] = {}
    for p in data["pairs"]:
        key = f"{p['ballot']}|{p['slot']}"
        rec = by_slot.get(key, {})
        # A slot with one keep and two cuts makes two pairs: each item needs its own id,
        # or the two drafts share a workspace and a prediction directory.
        seen[key] = seen.get(key, 0) + 1
        items.append({
            "id": f"{key}#{seen[key]}",
            "ballot": p["ballot"],
            "slot": p["slot"],
            "side": p["side"],
            "surface": rec.get("surface") or "game narration",
            "stop": rec.get("stop"),
            "kept": p["kept"],
            "kept_final": p.get("keptFinal"),
            "cut": p["cut"],
            "note": p.get("note") or "",
            "task_type": rec.get("surface") or "game narration",
        })
    return items


def write_split(split_dir: str) -> dict:
    """Write train/, val/ (our held-out) and an empty test/ for SplitDataLoader."""
    items = load_pairs()
    sides = {"train": [i for i in items if i["side"] == "train"],
             "val": [i for i in items if i["side"] == "heldout"],
             "test": []}
    for name, rows in sides.items():
        os.makedirs(os.path.join(split_dir, name), exist_ok=True)
        with open(os.path.join(split_dir, name, "items.json"), "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=False, indent=2)
    return {k: len(v) for k, v in sides.items()}


def task_text(item: dict) -> str:
    stop = item.get("stop")
    lines = [
        "# One line of Narrator text",
        "",
        f"Surface: {item['surface']}",
        f"Cruelty stop: {stop if stop is not None else 'as the brief implies'} (given; do not ask).",
        f"Ballot: {item['ballot']}, slot {item['slot']}",
        "",
        "The editor cut this draft for the slot. Keep its subject and facts, and write the",
        "line the editor would keep instead:",
        "",
        f"> {item['cut']}",
        "",
        "Follow NARRATE_SKILL.md (the fixed rules) and the learned guidance in the",
        "skillopt-target skill. Return only the new line, inside <answer>...</answer>.",
    ]
    return "\n".join(lines)


def parse_answer(text: str) -> str:
    m = re.search(r"<answer>(.*?)</answer>", text or "", re.S)
    return (m.group(1) if m else (text or "")).strip()


def judge(surface: str, kept: str, draft: str, timeout: int = 600) -> dict:
    proc = subprocess.run(
        ["node", BRIDGE],
        input=json.dumps({"surface": surface, "kept": kept, "draft": draft}),
        capture_output=True, text=True, timeout=timeout, cwd=ROOT,
    )
    if proc.returncode != 0:
        err = (proc.stderr or "").strip()
        if "cap of" in err:
            raise CapReached(err)
        raise RuntimeError(f"judge-bridge exited {proc.returncode}: {err}")
    return json.loads(proc.stdout.strip().splitlines()[-1])


class NarrateLoader(SplitDataLoader):
    pass


class NarrateAdapter(EnvAdapter):
    def __init__(self, split_dir: str = "", split_mode: str = "split_dir", workers: int = 4,
                 analyst_workers: int = 2, failure_only: bool = False, minibatch_size: int = 13,
                 edit_budget: int = 3, seed: int = 42, exec_timeout: int = 300, target_model: str = "sonnet") -> None:
        self.workers = int(workers)
        self.analyst_workers = int(analyst_workers)
        self.failure_only = bool(failure_only)
        self.minibatch_size = int(minibatch_size)
        self.edit_budget = int(edit_budget)
        self.exec_timeout = int(exec_timeout)
        self.target_model = target_model
        self.dataloader = NarrateLoader(split_dir=split_dir, split_mode=split_mode, seed=seed)
        with open(NARRATE_SKILL, encoding="utf-8") as f:
            self.narrate_text = f.read()

    def setup(self, cfg: dict) -> None:
        super().setup(cfg)
        self.target_model = cfg.get("target_model", self.target_model)
        self.dataloader.setup(cfg)

    def get_dataloader(self):
        return self.dataloader

    def build_env_from_batch(self, batch: BatchSpec, **kwargs):
        return list(batch.payload or [])

    def build_train_env(self, batch_size: int, seed: int, **kwargs):
        return self.build_env_from_batch(self.dataloader.build_train_batch(batch_size=batch_size, seed=seed))

    def build_eval_env(self, env_num: int, split: str, seed: int, **kwargs):
        return self.build_env_from_batch(self.dataloader.build_eval_batch(env_num=env_num, split=split, seed=seed))

    def build_reference_text(self, item: dict) -> str:
        if item.get("side") != "train":
            return ""
        parts = [f"T kept: {item['kept']}"]
        if item.get("kept_final"):
            parts.append(f"T's final words: {item['kept_final']}")
        if item.get("note"):
            parts.append(f"T's note: {item['note']}")
        return "\n".join(parts)

    def get_task_types(self) -> list[str]:
        return ["enemy description", "game narration"]

    def _one(self, item: dict, skill_content: str, out_dir: str) -> dict:
        safe = re.sub(r"[^A-Za-z0-9_.-]+", "_", item["id"])
        pred_dir = os.path.join(out_dir, "predictions", item["id"])
        os.makedirs(pred_dir, exist_ok=True)
        work_dir = os.path.join(out_dir, "work", safe)
        text = task_text(item)
        skill_md = render_skill_md(
            skill_content,
            description="Learned guidance for drafting one line of Narrator text.",
            preamble="Read NARRATE_SKILL.md first: it holds the fixed voice rules. This skill adds what was learned from the editor's verdicts.",
        )
        prepare_workspace(work_dir=work_dir, skill_md=skill_md, task_text=text,
                          extra_files={"NARRATE_SKILL.md": self.narrate_text})
        prompt = ("Read NARRATE_SKILL.md and task.md, then write the one line task.md asks for. "
                  "Return only that line inside <answer>...</answer>.")
        response, raw = run_target_exec(work_dir=work_dir, prompt=prompt, model=self.target_model,
                                        timeout=self.exec_timeout, allowed_tools="Read", permission_mode="dontAsk")
        if "cap of" in (raw or "") and not response.strip():
            raise CapReached("shim refused a target call")
        draft = parse_answer(response)
        row = {"id": item["id"], "task_type": item["task_type"], "task_description": text,
               "predicted_answer": draft, "target_user_prompt": text, "n_turns": 1}
        if not draft:
            row.update(hard=0, soft=0.0, agent_ok=False, fail_reason="empty draft from the target")
        else:
            s = judge(item["surface"], item["kept"], draft)
            row.update(hard=int(s["hard"]), soft=float(s["soft"]), agent_ok=True, lint=s["lint"],
                       judge=s["judge"], judge_orders=[s["keptFirst"], s["cutFirst"]])
            if not s["hard"]:
                why = []
                if not s["lint"]:
                    why.append("fails the Narrator lint")
                if not s["judge"]:
                    why.append("the judge picked T's kept line over the draft in both orders")
                row["fail_reason"] = "; ".join(why)
        conv = [{"role": "user", "content": text}, {"role": "assistant", "content": draft},
                {"role": "system", "content": f"score: hard={row['hard']} soft={row['soft']} {row.get('fail_reason', '')}".strip()}]
        with open(os.path.join(pred_dir, "conversation.json"), "w", encoding="utf-8") as f:
            json.dump(conv, f, ensure_ascii=False, indent=2)
        with open(os.path.join(pred_dir, "target_user_prompt.txt"), "w", encoding="utf-8") as f:
            f.write(text)
        return row

    def rollout(self, env_manager, skill_content: str, out_dir: str, **kwargs) -> list[dict]:
        items: list[dict] = list(env_manager)
        os.makedirs(out_dir, exist_ok=True)
        with ThreadPoolExecutor(max_workers=max(1, self.workers)) as ex:
            results = list(ex.map(lambda it: self._one(it, skill_content, out_dir), items))
        results = self.attach_reference_context(results, items)
        with open(os.path.join(out_dir, "results.json"), "w", encoding="utf-8") as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
        if results and all(r.get("agent_ok") is False for r in results):
            raise RuntimeError(f"every draft in {out_dir} failed: {results[0].get('fail_reason')}")
        return results
