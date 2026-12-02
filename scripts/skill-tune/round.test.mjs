import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { makeModel } from './model.mjs'
import { LEARNED_HEADING, applyEdit, composeSkill, parseEdits, planBudget, runRound } from './round.mjs'
import { judgeVerdict, skillOptBodyOf } from './narrate-round.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SKILL = readFileSync(join(ROOT, '.claude/skills/narrate/SKILL.md'), 'utf8')

const mk = (slot, kept = 'Kept line.') => ({ slot, ballot: 'b', kept, cut: 'Cut line.', note: `note ${slot}` })
const train = ['T1', 'T2', 'T3'].map((s) => mk(s))
const held = ['H1', 'H2'].map((s) => mk(s))

// A fake model: drafts say "GOOD" when the prompt carries the learned rule, else "plain".
// The judge prefers T's line unless the draft is GOOD.
function fakeRun({ proposal = 'ADD: rule alpha\nADD: rule beta', good = (p) => p.includes('rule alpha') } = {}) {
  return (prompt) => {
    if (prompt.includes('Which line would the editor keep')) {
      const a = /^A: (.*)$/m.exec(prompt)[1]
      const b = /^B: (.*)$/m.exec(prompt)[1]
      const draftIsA = a !== 'Kept line.'
      const draft = draftIsA ? a : b
      const prefDraft = draft.startsWith('GOOD')
      return prefDraft ? (draftIsA ? 'A' : 'B') : draftIsA ? 'B' : 'A'
    }
    if (prompt.includes('Reply with only edit lines')) return proposal
    return good(prompt.split('## Learned from')[1] ?? '') ? 'GOOD line here.' : 'plain line here.'
  }
}

const ctx = (over = {}) => ({
  skillText: SKILL,
  trainPairs: train,
  heldPairs: held,
  surfaceOf: () => 'scene',
  briefOf: () => 'a brief',
  stopOf: () => 2,
  measurable: true,
  model: makeModel({ cap: 100, run: fakeRun() }),
  ...over,
})

test('edits touch only the learned section', () => {
  const learned = applyEdit([], { op: 'add', text: 'rule one' })
  const text = composeSkill(SKILL, learned)
  assert.ok(text.startsWith(SKILL.replace(/\s+$/, '')))
  assert.ok(text.includes(`${LEARNED_HEADING}\n\nrule one`))
  const again = composeSkill(SKILL, applyEdit(learned, { op: 'replace', old: 'rule one', text: 'rule two' }))
  assert.equal(again.split(LEARNED_HEADING)[0], text.split(LEARNED_HEADING)[0])
  assert.deepEqual(applyEdit(['x', 'y'], { op: 'delete', old: 'x' }), ['y'])
})

test('a candidate that beats the baseline is kept, only the best one', () => {
  const r = runRound(ctx())
  assert.equal(r.before, 0)
  assert.equal(r.proposed.length, 2)
  assert.equal(r.after, 1)
  assert.deepEqual(r.kept.map((e) => e.text), ['rule alpha'])
  assert.deepEqual(r.learned, ['rule alpha'])
})

test('a candidate equal to the baseline is not kept (strictly higher)', () => {
  const r = runRound(ctx({ model: makeModel({ cap: 100, run: fakeRun({ good: () => false }) }) }))
  assert.equal(r.before, 0)
  assert.equal(r.kept.length, 0)
  assert.equal(r.after, r.before)
})

test('not measurable keeps nothing but still scores', () => {
  const r = runRound(ctx({ measurable: false }))
  assert.equal(r.kept.length, 0)
  assert.equal(r.notMeasurable, true)
  assert.equal(r.candidates.length, 2)
  assert.equal(r.candidates[0].score, 1)
  assert.equal(r.after, r.before)
})

test('the call budget never exceeds the cap and the round stops cleanly', () => {
  const full = planBudget({ trainN: 10, heldN: 5, cap: 100 })
  assert.equal(full.candidates, 3)
  assert.ok(full.calls <= 100)
  assert.equal(planBudget({ trainN: 10, heldN: 5, cap: 50 }).candidates, 0)
  for (const cap of [5, 20, 40, 100]) {
    const model = makeModel({ cap, run: fakeRun() })
    const r = runRound(ctx({ model }))
    assert.ok(model.calls <= cap, `cap ${cap}: ${model.calls}`)
    assert.equal(r.calls, model.calls)
  }
  const small = runRound(ctx({ model: makeModel({ cap: 5, run: fakeRun() }) }))
  assert.match(small.stoppedAt, /cap reached/)
  assert.equal(small.kept.length, 0)
})

test('the edit parser rejects malformed optimizer output', () => {
  assert.deepEqual(parseEdits('NONE'), [])
  assert.deepEqual(parseEdits('\nADD: a rule\n'), [{ op: 'add', text: 'a rule' }])
  assert.deepEqual(parseEdits('REPLACE: old => new', ['old']), [{ op: 'replace', old: 'old', text: 'new' }])
  for (const bad of ['', 'Sure! Here are edits', 'ADD:', 'ADD: a\nADD: b\nADD: c\nADD: d', 'DELETE: missing', 'REPLACE: missing => x', 'ADD: a\nNONE', 'add: lowercase']) {
    assert.throws(() => parseEdits(bad, []), undefined, bad)
  }
  const r = runRound(ctx({ model: makeModel({ cap: 100, run: fakeRun({ proposal: 'I suggest some changes' }) }) }))
  assert.match(r.stoppedAt, /not an edit/)
  assert.equal(r.kept.length, 0)
})

test('no draft is written under the repo', () => {
  const status = () => execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' })
  const before = status()
  runRound(ctx())
  assert.equal(status(), before)
  assert.equal(SKILL, readFileSync(join(ROOT, '.claude/skills/narrate/SKILL.md'), 'utf8'))
})

test('the judge verdict is read from the judge report', () => {
  assert.equal(judgeVerdict('- Verdict: not measurable\n'), 'not measurable')
  assert.equal(judgeVerdict('- Verdict: measurable\n'), 'measurable')
  assert.equal(judgeVerdict(readFileSync(join(ROOT, 'docs/reports/skill-tune/narrate-judge.md'), 'utf8')), 'not measurable')
})

test('a rerun keeps the SkillOpt package section through to the end of the file', () => {
  const kept = 'Round one.\n\nRound two, last line.'
  const old = `# Engine trial\n\n## Node engine\n\nbody\n\n## SkillOpt package\n\n${kept}\n`
  assert.equal(skillOptBodyOf(old), kept)
  assert.equal(skillOptBodyOf('# Engine trial\n\n## Node engine\n\nbody\n'), 'Filled by 190.4.')
  assert.equal(skillOptBodyOf('## SkillOpt package\n\n\n'), 'Filled by 190.4.')
})
