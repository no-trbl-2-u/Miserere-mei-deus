// scripts/plan/settled.mjs: the plan as it reads once plan/pending/ settles. Each pending file's `## Edit` and `## Add`
// sections are applied in memory, in settle's order (settleOrder: date, then what adds before the closes, then name),
// the files on disk untouched. A /plot writes its new spec directly and its roadmap rows (and any spec it extends) as
// pending changes, which settle applies only on main after the merge, so a check reading the files as they stand
// would fail every plot's pull request by construction. Plan checks read this view instead; a close's own work (the chunk out of its spec, ARCHIVE.md) still
// waits for settle, and readers count the close as closed through pendingArchiveLines / pendingCloses
// (scripts/plan/pending.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { loadConfig } from './config.mjs';
import { parsePending, pendingFiles } from './pending.mjs';
import { retireSpec } from './retire-local.mjs'; // Miserere: the view retires a spec as settle does
import { retroProblems } from './retro-local.mjs'; // Miserere: a close's retro: line
import { applyEdits, applyPlanChanges, footgunsRefusal, holdBack, holdReason, settleOrder, tookLastChunk } from './settle.mjs';

/**
 * The settled view of the checkout at `root`: `read(rel)` gives a repo-relative file's text (\r\n read as \n) with
 * every pending edit and add applied, or null when the file isn't there; `problems` names each pending file that won't
 * settle (one that doesn't parse, an edit whose old text isn't there once or is there twice, an add to a spec with no
 * Measure line), as settle would skip it whole. `numbers` is what each `## Add` placeholder becomes (`07.?strip` →
 * `07.10`). `only(path)` limits the changes applied to the files it accepts (a copy of plan/ alone has no root
 * README.md). `held` is each file whose changes would leave a spec with no chunk at the end, file → why: as settle
 * holds it back, its changes stay out of the view and it is no problem, so a file waiting on a hand keeps every other
 * branch's plan checks green. The view never applies a close, but a close's `## Edit` can take a spec's last chunk line: when
 * its `absorb:` speaks for that spec, the spec is retired in the view the way settle retires it (file, rows, archive line),
 * so plan-check agrees with settle; one without `absorb:` is held, as settle holds it.
 */
export function settledView(root, { only = () => true, cfg = loadConfig(root) } = {}) {
  const changed = new Map();
  const read = (rel) => {
    if (changed.has(rel)) return changed.get(rel);
    const file = path.join(root, rel);
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : null;
  };
  const problems = [];
  const parsed = [];
  const numbers = new Map();
  for (const f of pendingFiles(root)) {
    try {
      parsed.push({ ...parsePending(f.text, f.file, cfg), file: f.file });
    } catch (e) {
      problems.push(e.message);
    }
  }
  const unparsed = problems.length;
  let emptiedBy = new Map();
  const held = holdBack((out) => {
    changed.clear();
    numbers.clear();
    problems.length = unparsed;
    emptiedBy = new Map();
    for (const p of settleOrder(parsed).filter((x) => !out.has(x.file))) {
      // One file's changes land together or not at all, as settle's transaction does.
      const tx = new Map();
      try {
        const given = applyPlanChanges(
          p,
          (q) => (tx.has(q) ? tx.get(q) : read(q)),
          (q, t) => tx.set(q, t),
          only,
        );
        for (const [q, t] of tx) {
          if (tookLastChunk(q, read(q), t, cfg)) emptiedBy.set(q, p);
          changed.set(q, t);
        }
        for (const [k, v] of given) numbers.set(k, v);
      } catch (e) {
        problems.push(`${p.file}: ${e.message}`);
      }
    }
    return { emptiedBy, read };
  });
  // Miserere: a spec an absorbing close empties retires here as it does in settle (the same test, then the same writes).
  for (const [spec, p] of emptiedBy) {
    if (!holdReason({ ...p, absorb: null }, spec, read(spec)) || holdReason(p, spec, read(spec))) continue;
    for (const [file, text] of retireSpec({ spec, p, read, queue: cfg.queue }).writes) if (only(file)) changed.set(file, text);
  }
  // Miserere: the footgun list sits outside `only`'s folder, so its `## Edit` pairs are applied here, in settle's order, to
  // the list on disk, and held to the lint settle holds them to (footgunsRefusal), the byte cap included.
  let list = fs.existsSync(path.join(root, cfg.footguns)) ? fs.readFileSync(path.join(root, cfg.footguns), 'utf8').replace(/\r\n/g, '\n') : null;
  for (const p of settleOrder(parsed).filter((x) => !held.has(x.file))) {
    const edits = p.edits.filter((e) => e.path === cfg.footguns);
    if (list === null || !edits.length) continue;
    const scratch = new Map([[cfg.footguns, list]]);
    try {
      applyEdits(edits, (q) => scratch.get(q) ?? null, (q, t) => scratch.set(q, t));
    } catch {
      continue; // a missing or doubled old text is the edit's own problem, reported where the edits apply
    }
    const refusal = footgunsRefusal(list, scratch.get(cfg.footguns), cfg);
    if (refusal) problems.push(`${p.file}: ${refusal}`);
    list = scratch.get(cfg.footguns);
  }
  for (const p of parsed) problems.push(...retroProblems(p, read)); // Miserere: a close's retro: line
  return { read, problems, pending: parsed.length, changed: [...changed.keys()], numbers, held };
}
