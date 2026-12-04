// scripts/skill-tune/card-score.test.mjs — the card judge's prompt, plan, score and floor (spec 191.3, A4).
//
//   node --test scripts/skill-tune/card-score.test.mjs

import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { renderReport } from './card-judge.mjs'
import { cardJudgePrompt, measurable, modelJudge, orderFor, planSlots, stableShuffle, topPickAgreement } from './card-score.mjs'
import { makeModel } from './model.mjs'

const cand = (slot, l) => ({ id: `${slot}${l}`, type: 'Attack', free: `free text ${l}`, paid: `paid text ${l}`, why: l === 'b' ? `Mirrors ${slot}a; plain.` : 'plain' })
const rec = (family, i, over = {}) => {
  const slot = `P-${String(i).padStart(2, '0')}`
  return {
    family, subLane: 'Payoff', slot, pitch: `pitch ${slot}`,
    candidates: ['a', 'b', 'c'].map((l) => cand(slot, l)),
    kept: `${slot}a`, keptOffPage: false, alsoKept: [], cuts: [`${slot}b`, `${slot}c`],
    note: 'T SECRET NOTE', keep: 'clean', ...over,
  }
}
const fam = (family, n) => Array.from({ length: n }, (_, i) => rec(family, i + 1))
const all = () => [...fam('f1', 10), ...fam('f2', 10), ...fam('f3', 10), ...fam('f4', 10)]
// A judge that always picks the position holding T's keep.
const oracle = (r, _rul, order) => order.findIndex((c) => [r.kept, ...r.alsoKept].includes(c.id))

test('the prompt holds no note, id, verdict, kept marker or colour', () => {
  const r = rec('f1', 1, { note: 'T SECRET NOTE' })
  const p = cardJudgePrompt(r, 'Session 0 rulings text', orderFor(r))
  assert.match(p, /pitch P-01/)
  assert.match(p, /Session 0 rulings text/)
  assert.match(p, /free text a/)
  assert.doesNotMatch(p, /SECRET|T SECRET NOTE/)
  for (const id of ['P-01a', 'P-01b', 'P-01c']) assert.doesNotMatch(p, new RegExp(id))
  assert.doesNotMatch(p, /kept|clean|edited|verdict|subLane|Payoff/i)
  assert.match(p, /another card/)
  assert.match(p, /^A: /m)
  assert.match(p, /^C: /m)
})

test('a card id in the rulings never reaches the judge', () => {
  const r = rec('f1', 1)
  const p = cardJudgePrompt(r, 'Ruling: P-01b mirrors P-02 closely.', orderFor(r))
  assert.doesNotMatch(p, /Ruling:[^\n]*P-0/)
  assert.match(p, /Ruling: another card mirrors another card closely\./)
})

test('skipped slots are skipped and counted per family', () => {
  const rs = [...fam('f1', 4)]
  rs[0] = rec('f1', 1, { keptOffPage: true, kept: 'P-01d' })
  rs[1] = rec('f1', 2, { keep: 'cut', kept: null, cuts: [] })
  const [p] = planSlots(rs, 100)
  assert.equal(p.skipped.offpage, 1)
  assert.equal(p.skipped.cut, 1)
  assert.equal(p.judgeable, 2)
  const r = topPickAgreement(rs, oracle)
  assert.equal(r.families.f1.judged, 2)
  assert.equal(r.families.f1.skipped.offpage, 1)
  assert.equal(r.families.f1.skipped.cut, 1)
})

test('the shuffle is stable and not always keep-first', () => {
  const items = [1, 2, 3, 4, 5]
  assert.deepEqual(stableShuffle(items, 'x'), stableShuffle(items, 'x'))
  assert.deepEqual([...stableShuffle(items, 'x')].sort(), items)
  const firsts = new Set(fam('f1', 12).map((r) => orderFor(r)[0].id.slice(-1)))
  assert.ok(firsts.size > 1)
})

test('the cap is never exceeded; the subset is deterministic and equal per family', () => {
  const rs = all()
  const a = planSlots(rs, 20)
  const b = planSlots(rs, 20)
  assert.deepEqual(a.map((p) => p.chosen.map((r) => r.slot)), b.map((p) => p.chosen.map((r) => r.slot)))
  assert.deepEqual(a.map((p) => p.chosen.length), [5, 5, 5, 5])
  const m = makeModel({ cap: 20, run: () => 'A' })
  const res = topPickAgreement(rs, modelJudge(m), { cap: 20 })
  assert.equal(m.calls, 20)
  assert.equal(res.overall.judged, 20)
  assert.equal(res.families.f1.judgeable, 10)
})

test('a short family hands its share to the others', () => {
  const rs = [...fam('f1', 2), ...fam('f2', 10), ...fam('f3', 10)]
  assert.deepEqual(planSlots(rs, 12).map((p) => p.chosen.length), [2, 5, 5])
})

test('a MERGE slot counts either kept card; chance rises to two in three', () => {
  const r = rec('f1', 1, { alsoKept: ['P-01c'] })
  const order = orderFor(r)
  for (const id of ['P-01a', 'P-01c']) {
    const res = topPickAgreement([r], () => order.findIndex((c) => c.id === id))
    assert.equal(res.overall.agreed, 1)
    assert.ok(Math.abs(res.overall.chance - 200 / 3) < 1e-9)
  }
  const res = topPickAgreement([r], () => order.findIndex((c) => c.id === 'P-01b'))
  assert.equal(res.overall.agreed, 0)
})

test('agreement, chance and the position distribution', () => {
  const res = topPickAgreement(fam('f1', 6), () => 0)
  assert.equal(res.families.f1.positions.A, 6)
  assert.equal(res.families.f1.judged, 6)
  assert.ok(Math.abs(res.overall.chance - 100 / 3) < 1e-9)
  assert.equal(topPickAgreement(fam('f1', 6), oracle).overall.percent, 100)
})

test('an unreadable reply counts as judged but not agreed', () => {
  const res = topPickAgreement(fam('f1', 3), modelJudge(() => 'hmm'))
  assert.equal(res.overall.judged, 3)
  assert.equal(res.overall.agreed, 0)
  assert.equal(res.families.f1.unanswered, 3)
})

test('the floor rule: 40% is not measurable, 60% is', () => {
  assert.equal(measurable({ percent: 40, judged: 100 }), false)
  assert.equal(measurable({ percent: 60, judged: 100 }), true)
  assert.equal(measurable({ percent: 50, judged: 100 }), true)
  assert.equal(measurable({ percent: 0, judged: 0 }), false)
})

test('the report prints per-family agreement beside chance, the verdict and clean keeps', () => {
  const result = topPickAgreement(all(), oracle)
  const summary = [{ family: 'f1', slots: 10, clean: 7, edited: 3, redrawn: 0, cut: 0, cleanShare: 0.7 }]
  const text = renderReport({ sha: 'abc', date: '2026-12-01', cap: 100, calls: 0, dry: true, result, summary })
  assert.match(text, /\| f1 \| 10 \| 10 \| 10 \| 100\.0% \| 33\.3% \|/)
  assert.match(text, /Verdict: measurable/)
  assert.match(text, /Commit: abc/)
  assert.match(text, /\| f1 \| 10 \| 7 \| 3 \| 0 \| 0 \| 70\.0% \|/)
  const bad = renderReport({ sha: 'abc', date: 'd', cap: 100, calls: 0, dry: true, result: topPickAgreement(all(), () => 1), summary })
  assert.match(bad, /Verdict: not measurable/)
})

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const CLI = join(ROOT, 'scripts', 'skill-tune', 'card-judge.mjs')
const REPORT = join(ROOT, 'docs', 'reports', 'skill-tune', 'card-judge.md')
const mtime = () => (existsSync(REPORT) ? statSync(REPORT).mtimeMs : null)

test('the CLI dry run loads the ledger, plans each family under the cap, prints the report and writes nothing', () => {
  const before = mtime()
  const out = execFileSync('node', [CLI, '--dry-run', '--cap', '12'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  assert.match(out, /^# Card judge: agreement with T/)
  assert.match(out, /Model: none \(dry run/)
  assert.match(out, /Model calls used: 0 \(cap 12\)/)
  assert.match(out, /\| \*\*overall\*\* \| 12 \|/)
  assert.match(out, /## Clean keeps per family/)
  assert.equal(mtime(), before)
})

test('the CLI rejects a cap that is not a positive integer', () => {
  for (const cap of ['0', 'x', '1.5']) {
    const r = spawnSync('node', [CLI, '--dry-run', '--cap', cap], { encoding: 'utf8' })
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, /--cap needs a positive integer/)
  }
})
