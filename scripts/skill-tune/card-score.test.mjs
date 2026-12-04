// scripts/skill-tune/card-score.test.mjs — the card judge's prompt, plan, score and floor (specs 191.3 and 191.7, A4, A9, A10).
//
//   node --test scripts/skill-tune/card-score.test.mjs

import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { renderReport } from './card-judge.mjs'
import { cardJudgePrompt, cyclicOrders, measurable, modelJudge, orderFor, pickExamples, planSlots, stableShuffle, topPickAgreement } from './card-score.mjs'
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
  const m = makeModel({ cap: 60, run: () => 'A' })
  const res = topPickAgreement(rs, modelJudge(m), { cap: 60 })
  assert.equal(m.calls, 60)
  assert.equal(res.overall.judged, 20)
  assert.equal(res.families.f1.judgeable, 10)
})

test('a short family hands its share to the others', () => {
  const rs = [...fam('f1', 2), ...fam('f2', 10), ...fam('f3', 10)]
  assert.deepEqual(planSlots(rs, 12).map((p) => p.chosen.length), [2, 5, 5])
})

test('a MERGE slot counts either kept card; chance rises to two in three', () => {
  const r = rec('f1', 1, { alsoKept: ['P-01c'] })
  for (const id of ['P-01a', 'P-01c']) {
    const res = topPickAgreement([r], (_r, _rul, order) => order.findIndex((c) => c.id === id))
    assert.equal(res.overall.agreed, 1)
    assert.ok(Math.abs(res.overall.chance - 200 / 3) < 1e-9)
    assert.ok(Math.abs(res.overall.chanceAll - 800 / 27) < 1e-9)
  }
  const res = topPickAgreement([r], (_r, _rul, order) => order.findIndex((c) => c.id === 'P-01b'))
  assert.equal(res.overall.agreed, 0)
  const mixed = topPickAgreement([r], (_r, _rul, order) => order.findIndex((c) => c.id === (order[0].id === 'P-01a' ? 'P-01c' : 'P-01a')))
  assert.equal(mixed.overall.agreed, 1)
  assert.equal(mixed.overall.changed, 1)
})

test('the three cyclic orders are rotations of the stable shuffle and each card leads once', () => {
  const r = rec('f1', 1)
  const os = cyclicOrders(r)
  assert.equal(os.length, 3)
  assert.deepEqual(os[0].map((c) => c.id), orderFor(r).map((c) => c.id))
  assert.equal(new Set(os.map((o) => o[0].id)).size, 3)
  for (const o of os) assert.deepEqual(o.map((c) => c.id).sort(), ['P-01a', 'P-01b', 'P-01c'])
  const four = rec('f1', 2, { candidates: ['a', 'b', 'c', 'd'].map((l) => cand('P-02', l)) })
  assert.equal(new Set(cyclicOrders(four).map((o) => o[0].id)).size, 3)
})

test('agreement needs all three picks to name the keep', () => {
  const rs = fam('f1', 4)
  let n = 0
  // slot 1: keep in all three; slot 2: keep in two; slots 3 and 4: wrong in all
  const res = topPickAgreement(rs, (r, _rul, order) => {
    const k = n++
    const slot = Math.floor(k / 3)
    const right = order.findIndex((c) => c.id === r.kept)
    const wrong = order.findIndex((c) => c.id !== r.kept)
    return slot === 0 ? right : slot === 1 ? (k % 3 === 2 ? wrong : right) : wrong
  }, { cap: 12 })
  assert.equal(res.overall.judged, 4)
  assert.equal(res.overall.agreed, 1)
  assert.equal(res.overall.pickAgreed, 5)
  assert.equal(res.overall.picks, 12)
  assert.ok(Math.abs(res.overall.pickPercent - (100 * 5) / 12) < 1e-9)
})

test('a judge that follows the letter changes its card with the order; a card-faithful one does not', () => {
  const rs = fam('f1', 5)
  const byLetter = topPickAgreement(rs, () => 0)
  assert.equal(byLetter.overall.changed, 5)
  assert.equal(byLetter.overall.positions.A, 15)
  assert.equal(byLetter.overall.agreed, 0)
  const byCard = topPickAgreement(rs, oracle)
  assert.equal(byCard.overall.changed, 0)
  assert.equal(byCard.overall.agreed, 5)
  assert.equal(byCard.overall.percent, 100)
})

test('a cap below three calls cannot judge a slot', () => {
  assert.throws(() => topPickAgreement(fam('f1', 3), oracle, { cap: 2 }), /cannot judge one slot/)
})

const MARK = (r) => `HELD${r.family}${r.slot}`
const marked = () =>
  all().map((r) => ({
    ...r,
    pitch: `pitch ${MARK(r)}p`,
    note: `${MARK(r)}n`,
    candidates: r.candidates.map((c) => ({ ...c, free: `${c.free} ${MARK(r)}f`, paid: `${c.paid} ${MARK(r)}x` })),
  }))

test('worked examples come only from other families, text and notes stripped of ids', () => {
  const rs = marked()
  for (const f of ['f1', 'f2', 'f3', 'f4']) {
    const ex = pickExamples(rs, f)
    assert.equal(ex.length, 4)
    assert.ok(ex.every((e) => e.family !== f))
    for (const fam of new Set(ex.map((e) => e.family))) assert.ok(ex.filter((e) => e.family === fam).length <= 2)
  }
  const flawed = rs.map((r) => (r.family === 'f2' ? { ...r, keep: 'redrawn', kept: null } : r))
  assert.ok(pickExamples(flawed, 'f1').every((e) => e.family !== 'f2' || e.keep !== 'redrawn'))
})

test('no held-out text reaches a prompt: the judged family contributes only its own slot, never its note', () => {
  const rs = marked()
  const prompts = []
  const m = makeModel({ cap: 99, run: (p) => { prompts.push(p); return 'A' } })
  const exs = {}
  const judge = modelJudge(m, (f) => (exs[f] ??= pickExamples(rs, f)))
  const res = topPickAgreement(rs, judge, { cap: 99 })
  assert.equal(prompts.length, 3 * res.overall.judged)
  const judged = planSlots(rs, 33).flatMap((p) => p.chosen)
  assert.equal(prompts.length, 3 * judged.length)
  let i = 0
  for (const p of planSlots(rs, 33)) {
    for (const r of p.chosen) {
      for (let o = 0; o < 3; o++, i++) {
        const prompt = prompts[i]
        assert.match(prompt, new RegExp(`${MARK(r)}p`))
        for (const other of rs) {
          const ownText = other === r
          if (other.family === r.family) {
            assert.equal(prompt.includes(`${MARK(other)}n`), false, 'a held-out note')
            if (!ownText) assert.equal(prompt.includes(MARK(other)), false, 'held-out text')
          }
        }
        assert.equal(prompt.includes(`${MARK(r)}f`), true)
      }
    }
  }
})

test('the same four examples serve every slot of a family, for any input order', () => {
  const rs = marked()
  const key = (xs) => xs.map((e) => `${e.family}/${e.slot}`)
  const a = key(pickExamples(rs, 'f2'))
  assert.deepEqual(a, key(pickExamples([...rs].reverse(), 'f2')))
  assert.deepEqual(a, key(pickExamples(stableShuffle(rs, 'z'), 'f2')))
})

test('an example shows its note and the keep; the judged slot never shows its own note', () => {
  const rs = marked()
  const ex = pickExamples(rs, 'f1')
  const r = rs[0]
  const p = cardJudgePrompt(r, 'rules', orderFor(r), ex)
  for (const e of ex) {
    assert.match(p, new RegExp(`${MARK(e)}n`))
    assert.match(p, new RegExp(`Designer's note: ${MARK(e)}n`))
  }
  assert.equal((p.match(/The designer kept: /g) ?? []).length, 4)
  assert.equal(p.includes(`${MARK(r)}n`), false)
  assert.doesNotMatch(p, /\b[A-Z]-\d{2}[a-z]\b/)
  const merged = cardJudgePrompt(r, 'rules', orderFor(r), [{ ...ex[0], alsoKept: [ex[0].cuts[0]] }])
  assert.match(merged, /The designer kept: [A-C] and [A-C]/)
  assert.doesNotMatch(cardJudgePrompt(r, 'rules', orderFor(r)), /Worked examples/)
  assert.throws(() => modelJudge(() => 'A', () => [rs[0]])(rs[1], 'x', orderFor(rs[1])), /another family/)
})

test('an unreadable reply counts as judged but not agreed', () => {
  const res = topPickAgreement(fam('f1', 3), modelJudge(() => 'hmm'))
  assert.equal(res.overall.judged, 3)
  assert.equal(res.overall.agreed, 0)
  assert.equal(res.families.f1.unanswered, 9)
})

test('the floor rule: 40% is not measurable, 60% is', () => {
  assert.equal(measurable({ percent: 40, judged: 100 }), false)
  assert.equal(measurable({ percent: 60, judged: 100 }), true)
  assert.equal(measurable({ percent: 50, judged: 100 }), true)
  assert.equal(measurable({ percent: 0, judged: 0 }), false)
})

test('the report prints per-family agreement beside chance, the verdict and clean keeps', () => {
  const result = topPickAgreement(all(), oracle, { cap: 120 })
  const summary = [{ family: 'f1', slots: 10, clean: 7, edited: 3, redrawn: 0, cut: 0, cleanShare: 0.7 }]
  const text = renderReport({ sha: 'abc', date: '2026-12-01', cap: 100, calls: 0, dry: true, result, summary })
  assert.match(text, /\| f1 \| 10 \| 10 \| 10 \| 100\.0% \| 100\.0% \| 33\.3% \| 3\.7% \| 0 \|/)
  assert.match(text, /Verdict: measurable/)
  assert.match(text, /## Before \/ After/)
  assert.match(text, /\| Overall agreement \| 46\.0% \(46 of 100\) \| 100\.0% \(40 of 40, all three orders\) \|/)
  assert.match(text, /\| Position B share \| 50\.0% \|/)
  assert.match(text, /\| Slots changed with order \| not measured \| 0 of 40 \|/)
  assert.match(text, /Order sensitivity: 0 of 40 slots/)
  const letter = renderReport({ sha: 'abc', date: 'd', cap: 100, calls: 0, dry: true, result: topPickAgreement(all(), () => 0, { cap: 120 }), summary })
  assert.match(letter, /Order sensitivity: 33 of 33 slots|Order sensitivity: 40 of 40 slots/)
  assert.match(letter, /A \d+ \(100\.0%\)|A \d+ \(/)
  assert.match(text, /Commit: abc/)
  assert.match(text, /\| f1 \| 10 \| 7 \| 3 \| 0 \| 0 \| 70\.0% \|/)
  const bad = renderReport({ sha: 'abc', date: 'd', cap: 100, calls: 0, dry: true, result: topPickAgreement(all(), () => 1, { cap: 120 }), summary, before: null })
  assert.match(bad, /Verdict: not measurable/)
})

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const CLI = join(ROOT, 'scripts', 'skill-tune', 'card-judge.mjs')
const REPORT = join(ROOT, 'docs', 'reports', 'skill-tune', 'card-judge.md')
const mtime = () => (existsSync(REPORT) ? statSync(REPORT).mtimeMs : null)

test('the CLI dry run loads the ledger, plans each family under the cap, prints the report and writes nothing', () => {
  const before = mtime()
  const out = execFileSync('node', [CLI, '--dry-run', '--cap', '36'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  assert.match(out, /^# Card judge: agreement with T/)
  assert.match(out, /Model: none \(dry run/)
  assert.match(out, /Model calls used: 0 \(cap 36\)/)
  assert.match(out, /\| \*\*overall\*\* \| 12 \|/)
  assert.match(out, /## Clean keeps per family/)
  assert.equal(mtime(), before)
})

test('the CLI rejects a cap that is not a positive integer', () => {
  for (const cap of ['0', '2', 'x', '1.5']) {
    const r = spawnSync('node', [CLI, '--dry-run', '--cap', cap], { encoding: 'utf8' })
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, /--cap needs an integer of at least 3/)
  }
})

test('the CLI dry run plans a third of the cap in slots, three calls each, and shows the examples block', () => {
  const r = spawnSync('node', [CLI, '--dry-run'], { encoding: 'utf8' })
  assert.equal(r.status, 0)
  assert.match(r.stderr, /plan \(cap 100\): 33 slots x 3 orders = 99 calls/)
  assert.match(r.stdout, /\| \*\*overall\*\* \| 33 \|/)
  assert.match(r.stdout, /## Worked examples in the judge prompt/)
  const none = spawnSync('node', [CLI, '--dry-run', '--no-examples'], { encoding: 'utf8' })
  assert.doesNotMatch(none.stdout, /Worked examples/)
  assert.doesNotMatch(none.stdout, /Before \/ After/)
})
