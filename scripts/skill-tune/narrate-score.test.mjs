// scripts/skill-tune/narrate-score.test.mjs — the judge, its cap and its floor (spec 190.2, A3).
//
//   node --test scripts/skill-tune/narrate-score.test.mjs

import assert from 'node:assert/strict'
import test from 'node:test'

import { claudeRunner, makeModel } from './model.mjs'
import { BEFORE, renderReport } from './narrate-judge.mjs'
import { agreement, judgePrompt, lintPass, measurable, modelJudge, parseLetter, pairKey, pickExamples } from './narrate-score.mjs'

const pair = (i) => ({ ballot: 'b', slot: `S-${i}`, kept: `kept line ${i}`, cut: `cut line ${i}`, note: 'T SECRET NOTE' })
const pairs = (n) => Array.from({ length: n }, (_, i) => pair(i))

test('the cap refuses call N+1 and counts', () => {
  const m = makeModel({ cap: 3, run: () => 'A' })
  m('x'); m('x'); m('x')
  assert.equal(m.calls, 3)
  assert.throws(() => m('x'), /cap reached: 3 calls/)
  assert.equal(m.calls, 3)
})

test('the default cap is 100', () => {
  const m = makeModel({ run: () => 'A' })
  for (let i = 0; i < 100; i++) m('x')
  assert.throws(() => m('x'), /cap reached/)
})

test('a missing command throws loudly, naming the command', () => {
  assert.throws(() => claudeRunner('hi', { command: 'no-such-claude-binary-xyz' }), /no-such-claude-binary-xyz/)
})

test('a non-zero exit throws with stderr', () => {
  assert.throws(
    () => claudeRunner('hi', { command: process.execPath, args: ['-e', 'console.error("boom"); process.exit(3)'] }),
    /exited 3: boom/,
  )
})

test('swap rule: agrees only when T keep wins in both orders', () => {
  const always = (v) => () => v
  assert.deepEqual(agreement(pairs(2), always('kept')), { agreed: 2, total: 2, percent: 100, inconsistent: 0 })
  // always picks A: kept in kept-first, cut in cut-first
  const posA = (p, order) => (order === 'kept-first' ? 'kept' : 'cut')
  assert.deepEqual(agreement(pairs(2), posA), { agreed: 0, total: 2, percent: 0, inconsistent: 2 })
  assert.equal(agreement(pairs(2), always('cut')).inconsistent, 0)
})

test('modelJudge maps letters back through the swap', () => {
  const seen = []
  const model = (prompt) => { seen.push(prompt); return 'A' }
  const j = modelJudge(model, 'VOICE')
  assert.equal(j(pair(1), 'kept-first'), 'kept')
  assert.equal(j(pair(1), 'cut-first'), 'cut')
  assert.match(seen[1], /A: cut line 1/)
})

test('parseLetter', () => {
  assert.equal(parseLetter('B'), 'B')
  assert.equal(parseLetter(' a.'), 'A')
  assert.equal(parseLetter('Both are fine'), null)
})

test('the floor: 6 pairs at 100% is not measurable; 20 at 70% is', () => {
  assert.equal(measurable({ percent: 100, total: 6 }), false)
  assert.equal(measurable({ percent: 70, total: 20 }), true)
  assert.equal(measurable({ percent: 65, total: 20 }), false)
})

test('lintPass on fixed lines', () => {
  assert.equal(lintPass('The sea took the lamp and kept it.'), true)
  assert.equal(lintPass('He said "no" and left.'), false)
  assert.equal(lintPass('It was cold!'), false)
  assert.equal(lintPass('He went; she stayed.'), false)
  assert.equal(lintPass('He went — she stayed.'), false)
  assert.equal(lintPass('Thou shalt go.'), false)
  assert.equal(lintPass('A well-worn road.'), true)
  assert.equal(lintPass(`${'word '.repeat(41).trim()}.`), false)
})

test('the judge prompt leaks no note and no kept marker', () => {
  const p = pair(1)
  const prompt = judgePrompt({ voice: 'VOICE TEXT', surface: 'enemy description', a: p.cut, b: p.kept })
  assert.ok(!prompt.includes(p.note))
  assert.ok(!/kept|keeps? this|verdict/i.test(prompt.replace(p.kept, '')))
  assert.match(prompt, /VOICE TEXT/)
  assert.match(prompt, /single letter/)
})

test('the report names the verdict and the commit', () => {
  const r = { agreed: 5, total: 6, percent: 83.3, inconsistent: 0 }
  const lint = { kept: { n: 1, pass: 1 }, cut: { n: 1, pass: 0 } }
  const t = renderReport({ sha: 'abc', date: 'd', model: 'sonnet', held: r, all: r, floor: { percent: 70, minPairs: 20 }, calls: 24, lint })
  assert.match(t, /Commit: abc/)
  assert.match(t, /Verdict: not measurable/)
  assert.match(t, /information only; the judge is never tuned, so no leak/)
})

const sided = (i, side, note = '') => ({ ballot: 'b', slot: `S-${i}`, side, kept: `${side}-kept-${i}`, cut: `${side}-cut-${i}`, note })
const mixed = () => [
  ...Array.from({ length: 8 }, (_, i) => sided(i, 'train', i % 2 ? `train-note-${i}` : '')),
  ...Array.from({ length: 5 }, (_, i) => sided(100 + i, 'heldout', `HELD-NOTE-${i}`)),
]

test('pickExamples: train only, stable under shuffle, notes first', () => {
  const ps = mixed()
  const a = pickExamples(ps)
  assert.equal(a.length, 4)
  assert.ok(a.every((p) => p.side === 'train'))
  assert.ok(a.every((p) => p.note), 'four noted train pairs exist, so all four carry notes')
  const rev = pickExamples([...ps].reverse())
  const rot = pickExamples([...ps.slice(5), ...ps.slice(0, 5)])
  assert.deepEqual(rev.map(pairKey), a.map(pairKey))
  assert.deepEqual(rot.map(pairKey), a.map(pairKey))
  assert.throws(() => pickExamples(ps.slice(0, 2).concat(ps.slice(8))), /needs 4 train pairs/)
})

test('no held-out text reaches any judge prompt', () => {
  const ps = mixed()
  const ex = pickExamples(ps)
  const shown = new Set(ex.map(pairKey))
  const prompts = []
  const j = modelJudge((p) => { prompts.push(p); return 'A' }, 'VOICE', () => '', ex)
  agreement(ps.filter((p) => p.side === 'heldout'), j)
  agreement(ps.filter((p) => !shown.has(pairKey(p))), j)
  assert.ok(prompts.length > 0)
  for (const pr of prompts) {
    assert.ok(!/HELD-NOTE/.test(pr))
    for (const p of ps.filter((q) => q.side === 'heldout')) {
      // held-out lines appear only as the candidates under judgement, never in the examples block
      const head = pr.split('Two candidate lines follow.')[0]
      assert.ok(!head.includes(p.kept) && !head.includes(p.cut) && !head.includes(p.note))
    }
  }
  assert.throws(() => modelJudge(() => 'A', 'V', () => '', [sided(1, 'heldout')]), /train pair/)
})

test('the prompt carries the examples and notes, and still leaks no candidate note', () => {
  const ex = pickExamples(mixed())
  const cand = { kept: 'CAND-KEPT', cut: 'CAND-CUT', note: 'CAND-NOTE' }
  const prompt = judgePrompt({ voice: 'V', surface: 's', a: cand.cut, b: cand.kept, examples: ex })
  for (const e of ex) {
    assert.ok(prompt.includes(e.kept) && prompt.includes(e.cut) && prompt.includes(`Editor's note: ${e.note}`))
  }
  assert.ok(prompt.indexOf(ex[3].kept) < prompt.indexOf('A: CAND-CUT'))
  assert.ok(!prompt.includes(cand.note))
  const ab = prompt.split('Two candidate lines follow.')[1]
  assert.ok(!/kept|keeps? this|verdict|note/i.test(ab.replace('CAND-KEPT', '')))
})

test('the report shows before and after', () => {
  const r = { agreed: 5, total: 6, percent: 83.3, inconsistent: 0 }
  const lint = { kept: { n: 1, pass: 1 }, cut: { n: 1, pass: 0 } }
  const t = renderReport({ sha: 'abc', date: 'd', model: 'sonnet', held: r, all: r, floor: { percent: 70, minPairs: 20 }, calls: 24, lint, examples: pickExamples(mixed()), excluded: 4 })
  assert.match(t, /## Before \/ After/)
  assert.match(t, new RegExp(`commit ${BEFORE.sha}`))
  assert.match(t, /33\.3% \(2 of 6/)
  assert.match(t, /83\.3% \(5 of 6/)
  assert.match(t, /commit abc/)
  assert.match(t, /Slots: S-/)
})
