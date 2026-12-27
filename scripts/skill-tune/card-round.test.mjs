import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { DRAFT_START, PROPOSE_START, checkChangeSet, guidanceLines, judgeAgreement, renderProposal, runCardRound } from './card-round.mjs'
import { makeModel } from './model.mjs'

test('A6: a change set may hold the proposal file and the scripts', () => {
  assert.deepEqual(checkChangeSet(['plan/ballots/tuning/card-drafting-2026-12-07.md', 'scripts/skill-tune/card-round.mjs']), [])
})

test('A6: the guidance file is refused outside an attended adoption, allowed inside one', () => {
  assert.equal(checkChangeSet(['docs/lane-creator-drafting.md']).length, 1)
  assert.deepEqual(checkChangeSet(['docs/lane-creator-drafting.md'], { adoption: true }), [])
})

test('A6: ballots, ledgers and both game packages are refused, even in an adoption', () => {
  const bad = [
    'plan/ballots/rehearsal-defender.md',
    'plan/ballots/rehearsal-defender.ballot.html',
    'plan/ballots/index.html',
    'axiomancer-mechanics/src/cards.ts',
    'axiomancer-mobile/app/x.tsx',
  ]
  for (const adoption of [false, true]) assert.equal(checkChangeSet(bad, { adoption }).length, bad.length)
})

test('A6: the frozen flow files are refused', () => {
  assert.equal(checkChangeSet(['docs/lane-creator.md', 'docs/card-spec.md', 'docs/card-voice.md']).length, 3)
})

test('guidanceLines reads the bullets under Guidance only', () => {
  const t = '# T\n\n- not this\n\n## Guidance\n\nNone yet.\n- rule one\n- rule two\n'
  assert.deepEqual(guidanceLines(t), ['rule one', 'rule two'])
  assert.deepEqual(guidanceLines('# T\n\n## Guidance\n\nNone.\n'), [])
})

test('judgeAgreement reads the overall row and the verdict of the judge report', () => {
  const t = '| **overall** | 33 | 108 | 10 | 30.3% | 41.4% | 34.3% | 4.5% | 10 | |\n| defender | 8 | 29 | 3 | 37.5% | 45.8% | 33.3% | 3.7% | 3 | 0 / 1 |\n- Verdict: not measurable\n'
  const j = judgeAgreement(t)
  assert.equal(j.verdict, 'not measurable')
  assert.equal(j.rows.length, 2)
  assert.equal(j.rows[1].family, 'defender')
  assert.equal(j.rows[1].agreement, '37.5%')
})

const rec = (family, slot, kept = 'a') => ({
  family, slot, pitch: `pitch ${slot}`, kept, alsoKept: [], note: '', keep: 'clean', keptOffPage: false, cuts: [],
  candidates: ['a', 'b', 'c'].map((s) => ({ id: `${slot}${s}`, type: 'Attack', free: `free ${slot}${s}`, paid: null, why: 'w' })),
})
// the judge takes four worked examples, two a family at most, so two families beside the judged one
const recs = [...['T1', 'T2'].map((s) => rec('x', s)), ...['H1', 'H2'].map((s) => rec('y', s)), ...['Z1', 'Z2'].map((s) => rec('z', s))].map((r) => ({ ...r, kept: `${r.slot}a` }))
// the judged slot of a judge prompt, without the worked examples above it
const judged = (p) => p.slice(p.indexOf('The slot to fill:'))

test('not measurable: no model call, nothing kept, the proposal says so', () => {
  const model = makeModel({ cap: 10, run: () => { throw new Error('must not be called') } })
  const res = runCardRound({ records: recs, rulingsOf: () => '', guidance: [], model, measurable: false, heldOut: 'y' })
  assert.equal(res.calls, 0)
  assert.deepEqual(res.kept, [])
  const text = renderProposal({ date: '2026-12-07', sha: 'abc', res, judge: { verdict: 'not measurable', rows: [{ family: 'overall', judged: 33, agreement: '30.3%' }] }, floor: 50, current: [] })
  assert.match(text, /not measurable/)
  assert.match(text, /No candidate beat the current guidance|proposes nothing/i)
  assert.match(text, /30\.3%/)
})

test('measurable: a strictly better candidate is kept and three before/after drafts are shown', () => {
  const run = (p) => {
    if (p.startsWith(PROPOSE_START)) return 'ADD: rule alpha'
    if (p.startsWith(DRAFT_START)) return p.includes('rule alpha') ? 'GOOD card' : 'plain card'
    // judge: pick the kept card (a) unless the draft is GOOD
    const blocks = judged(p).split(/\n(?=[A-D]: )/).filter((b) => /^[A-D]: /.test(b))
    const k = blocks.findIndex((b) => !/GOOD|plain/.test(b))
    const g = blocks.findIndex((b) => b.includes('GOOD'))
    return 'ABCD'[g >= 0 ? g : k]
  }
  const model = makeModel({ cap: 100, run })
  const res = runCardRound({ records: recs, rulingsOf: () => '', guidance: [], model, measurable: true, heldOut: 'y' })
  assert.equal(res.kept.length, 1)
  assert.ok(res.after > res.before)
  assert.equal(res.samples.length, 2)
  assert.ok(res.calls <= 100)
  const text = renderProposal({ date: '2026-12-07', sha: 'abc', res, judge: { verdict: 'measurable', rows: [] }, floor: 50, current: [] })
  assert.match(text, /ADD: rule alpha/)
  assert.match(text, /GOOD card/)
  assert.match(text, /plain card/)
})

test('the judge sees the same Why line on the draft and the kept card', () => {
  const whys = []
  const run = (p) => {
    if (p.startsWith(PROPOSE_START)) return 'NONE'
    if (p.startsWith(DRAFT_START)) return 'plain card'
    whys.push(...[...judged(p).matchAll(/^\s*Why: (.*)$/gm)].map((m) => m[1]))
    return 'A'
  }
  const model = makeModel({ cap: 100, run })
  runCardRound({ records: recs, rulingsOf: () => '', guidance: [], model, measurable: true, heldOut: 'y' })
  assert.ok(whys.length > 0)
  assert.equal(new Set(whys).size, 1)
  assert.ok(!whys.includes('w'))
})

test('measurable: a candidate that only ties the baseline is rejected', () => {
  const run = (p) => {
    if (p.startsWith(PROPOSE_START)) return 'ADD: rule beta'
    if (p.startsWith(DRAFT_START)) return 'plain card'
    // the judge always names the kept card, whatever the guidance: no candidate can beat the baseline
    const blocks = judged(p).split(/\n(?=[A-D]: )/).filter((b) => /^[A-D]: /.test(b))
    return 'ABCD'[blocks.findIndex((b) => !/plain/.test(b))]
  }
  const model = makeModel({ cap: 100, run })
  const res = runCardRound({ records: recs, rulingsOf: () => '', guidance: [], model, measurable: true, heldOut: 'y' })
  assert.equal(res.proposed.length, 1)
  assert.equal(res.candidates.length, 1)
  assert.equal(res.candidates[0].score, res.before)
  assert.deepEqual(res.kept, [])
  assert.equal(res.after, res.before)
  assert.deepEqual(res.samples, [])
  const text = renderProposal({ date: '2026-12-07', sha: 'abc', res, judge: { verdict: 'measurable', rows: [] }, floor: 50, current: [] })
  assert.match(text, /No candidate beat the current guidance/)
  assert.match(text, /No change proposed/)
})

const CLI = fileURLToPath(new URL('./card-round.mjs', import.meta.url))
const cli = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' })
const tuningFile = () => {
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: fileURLToPath(new URL('.', import.meta.url)), encoding: 'utf8' }).trim()
  return `${root}/plan/ballots/tuning/card-drafting-${new Date().toISOString().slice(0, 10)}.md`
}

// every file in the tuning dir with its mtime and size, so a rewrite of an existing file shows too
const tuningSnapshot = () => {
  const dir = tuningFile().replace(/\/[^/]*$/, '')
  if (!existsSync(dir)) return {}
  return Object.fromEntries(readdirSync(dir).map((f) => [f, `${statSync(`${dir}/${f}`).mtimeMs}:${statSync(`${dir}/${f}`).size}`]))
}

test('main: --dry-run prints the proposal with no model named and writes no file', () => {
  const had = existsSync(tuningFile())
  const before = tuningSnapshot()
  const content = had ? readFileSync(tuningFile(), 'utf8') : null
  const r = cli('--dry-run')
  assert.equal(r.status, 0)
  assert.match(r.stdout, /^# Card drafting tuning round, \d{4}-\d{2}-\d{2}/)
  assert.match(r.stdout, /Model: none \(dry run\)/)
  assert.match(r.stdout, /## The judge's agreement with T/)
  assert.equal(existsSync(tuningFile()), had)
  assert.deepEqual(tuningSnapshot(), before)
  if (had) assert.equal(readFileSync(tuningFile(), 'utf8'), content)
})

test('main: a bad --cap or an unknown --held family is refused', () => {
  const cap = cli('--dry-run', '--cap', '0')
  assert.notEqual(cap.status, 0)
  assert.match(cap.stderr, /--cap needs a positive integer/)
  const held = cli('--dry-run', '--held', 'no-such-family')
  assert.notEqual(held.status, 0)
  assert.match(held.stderr, /--held needs one of/)
})

test('the round asks the judge with worked examples from the other families only', () => {
  const prompts = []
  const run = (p) => {
    if (p.startsWith(PROPOSE_START)) return 'NONE'
    if (p.startsWith(DRAFT_START)) return 'plain card'
    prompts.push(p)
    return 'A'
  }
  runCardRound({ records: recs, rulingsOf: () => '', guidance: [], model: makeModel({ cap: 100, run }), measurable: true, heldOut: 'y' })
  assert.ok(prompts.length > 0)
  for (const p of prompts) {
    assert.match(p, /^Example 4\. The slot: /m)
    const own = /The slot to fill: pitch (\w)/.exec(p)[1]
    assert.doesNotMatch(p, new RegExp(`Example \\d\\. The slot: pitch ${own}`), 'no example from the judged family')
  }
})

test('an unreadable judge reply stops the round and scores nothing', () => {
  const run = (p) => (p.startsWith(PROPOSE_START) ? 'ADD: rule gamma' : p.startsWith(DRAFT_START) ? 'plain card' : 'I cannot say.')
  const res = runCardRound({ records: recs, rulingsOf: () => '', guidance: [], model: makeModel({ cap: 100, run }), measurable: true, heldOut: 'y' })
  assert.match(res.stoppedAt, /unreadable judge reply/)
  assert.equal(res.before, null)
  assert.equal(res.trainScore, null)
  assert.deepEqual(res.kept, [])
})
