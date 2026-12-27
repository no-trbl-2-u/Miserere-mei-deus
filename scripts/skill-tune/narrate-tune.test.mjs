import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { makeModel } from './model.mjs'
import { fakeRun, roundContext } from './narrate-round.mjs'
import { PROPOSAL, REPORT, SKILL, TUNING_DIR, checkChangeSet, judgeFigures, rejectedAfter, rejectedOf, renderProposal, renderReport, writeRound } from './narrate-tune.mjs'
import { LEARNED_HEADING, composeSkill, learnedLines, runRound } from './round.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

const OLD = '# Skill\n\nT rule.\n'
const SEEDED = `${OLD}\n${LEARNED_HEADING}\n`
const ADOPTED = `${SEEDED}\nName the place.\n`

test('A8: a round that edits the skill outside an adoption is refused', () => {
  assert.equal(checkChangeSet([SKILL], { skillBefore: SEEDED, skillAfter: ADOPTED }).length, 1)
  assert.equal(checkChangeSet([SKILL], { skillBefore: OLD, skillAfter: ADOPTED }).length, 1)
  assert.equal(checkChangeSet([SKILL], { skillBefore: OLD, skillAfter: SEEDED.replace('T rule.', 'Other.') }).length, 1)
})

test('A8: the empty learned section may be seeded, and an adoption may fill it but nothing above it', () => {
  assert.deepEqual(checkChangeSet([SKILL], { skillBefore: OLD, skillAfter: SEEDED }), [])
  assert.deepEqual(checkChangeSet([SKILL], { adoption: true, skillBefore: SEEDED, skillAfter: ADOPTED }), [])
  assert.equal(checkChangeSet([SKILL], { adoption: true, skillBefore: SEEDED, skillAfter: ADOPTED.replace('T rule.', 'Other.') }).length, 1)
})

test('A8: any file under either game package is refused, adoption or not', () => {
  const paths = ['axiomancer-mechanics/src/index.ts', './axiomancer-mobile/app/index.tsx', 'plan/ballots/tuning/narrate-2026-01-01.md']
  assert.equal(checkChangeSet(paths).length, 2)
  assert.equal(checkChangeSet(paths, { adoption: true }).length, 2)
})

// The gate on the real branch: a change set holding a narrate proposal is a round's (or its adoption's).
test("A8: this branch's change set, when it carries a narrate proposal, is clean", (t) => {
  let base
  try {
    base = git('merge-base', 'origin/main', 'HEAD').trim()
  } catch {
    return t.skip('no origin/main to compare against')
  }
  const paths = [...git('diff', '--name-only', base).split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')].filter(Boolean)
  const proposals = paths.filter((p) => PROPOSAL.test(p) && existsSync(join(ROOT, p)))
  if (!proposals.length) return
  const adoption = proposals.some((p) => /^## Ruling\b/m.test(readFileSync(join(ROOT, p), 'utf8')))
  const skillBefore = git('show', `${base}:${SKILL}`)
  const skillAfter = readFileSync(join(ROOT, SKILL), 'utf8')
  assert.deepEqual(checkChangeSet(paths, { adoption, skillBefore, skillAfter }), [])
})

test('the skill carries one learned section, last, and the round edits it in place', () => {
  const skill = readFileSync(join(ROOT, SKILL), 'utf8')
  assert.equal(skill.split(`\n${LEARNED_HEADING}\n`).length, 2)
  assert.ok(skill.slice(skill.indexOf(LEARNED_HEADING)).split('\n').slice(1).every((l) => !l.startsWith('## ')))
  const composed = composeSkill(skill, ['rule one'])
  assert.equal(composed.split(LEARNED_HEADING).length, 2)
  assert.deepEqual(learnedLines(composed), ['rule one'])
})

const judge = judgeFigures(readFileSync(join(ROOT, 'docs/reports/skill-tune/narrate-judge.md'), 'utf8'))
const round = (over = {}) => runRound({ ...roundContext(ROOT), model: makeModel({ cap: 100, run: fakeRun }), measurable: false, ...over })

test('A7: the proposal holds the diff, scores, agreement and three drafts, and proposes nothing when not measurable', () => {
  const res = round()
  assert.equal(res.samples.length, 3)
  const text = renderProposal({ date: '2026-01-01', sha: 'abc', res, judge, heldPairs: 6 })
  for (const part of ['No change proposed.', 'Current skill, held-out:', 'Verdict: not measurable', 'which is NOT proposed', '3. ']) assert.ok(text.includes(part), part)
  assert.ok(!text.includes('```diff'))
})

test('A7: a measurable round with a strictly better candidate stages the diff', () => {
  const run = (p) => {
    if (p.includes('Which line would the editor keep')) return /^A: GOOD/m.test(p) ? 'A' : /^B: GOOD/m.test(p) ? 'B' : /^A: (.*)$/m.exec(p)[1].startsWith('plain') ? 'B' : 'A'
    if (p.includes('Reply with only edit lines')) return 'ADD: rule alpha'
    return p.includes('rule alpha') ? 'GOOD line here.' : 'plain line here.'
  }
  const res = round({ measurable: true, model: makeModel({ cap: 100, run }) })
  assert.ok(res.after > res.before)
  assert.ok(renderProposal({ date: '2026-01-01', sha: 'abc', res, judge, heldPairs: 6 }).includes('+rule alpha'))
})

test('rejected edits are carried into the next report and told to the optimizer', () => {
  const res = round()
  const rejected = rejectedAfter(['ADD: an old one'], res)
  assert.deepEqual(rejected, ['ADD: an old one', 'ADD: Name the place, not the feeling.'])
  const report = renderReport({ date: '2026-01-01', sha: 'abc', res, rejected, proposal: 'p.md' })
  assert.deepEqual(rejectedOf(report), rejected)
  const prompts = []
  round({ rejected, model: makeModel({ cap: 100, run: (p) => (prompts.push(p), fakeRun(p)) }) })
  assert.ok(prompts.some((p) => p.includes('do not propose them again') && p.includes('ADD: an old one')))
})

test('A7: every committed proposal is whole, and the round report names one that exists', () => {
  const proposals = readdirSync(join(ROOT, TUNING_DIR)).map((f) => `${TUNING_DIR}/${f}`).filter((p) => PROPOSAL.test(p))
  assert.ok(proposals.length > 0)
  for (const p of proposals) {
    const text = readFileSync(join(ROOT, p), 'utf8')
    for (const heading of ['Diff to the learned section', 'Scores', "The judge's agreement with T", 'Three before-and-after drafts']) assert.match(text, new RegExp(`^## ${heading}$`, 'm'), `${p}: ${heading}`)
    assert.match(text, /^- Result: \S/m, `${p}: Result`)
    const drafts = text.match(/^\d\. .+\n   - Before: .+\n   - After: .+$/gm) ?? []
    if (!text.includes('None: no candidate was scored')) assert.equal(drafts.length, 3, `${p}: three drafts`)
  }
  const named = /^- Proposal: `(.+)`$/m.exec(readFileSync(join(ROOT, REPORT), 'utf8'))?.[1]
  assert.ok(proposals.includes(named), `${REPORT} names ${named}`)
})

test('writeRound writes the proposal and the report only, and nothing when the skill moved', () => {
  const root = mkdtempSync(join(tmpdir(), 'narrate-tune-'))
  try {
    mkdirSync(join(root, dirname(SKILL)), { recursive: true })
    writeFileSync(join(root, SKILL), SEEDED)
    const files = () => readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(root.length + 1).replace(/\\/g, '/')).sort()
    const input = { date: '2026-01-01', sha: 'abc', res: round(), prior: ['ADD: an old one'], text: 'the proposal\n', skillText: SEEDED }
    assert.throws(() => writeRound(root, { ...input, skillText: ADOPTED }), /changed during the round/)
    assert.deepEqual(files(), [SKILL])
    const proposal = writeRound(root, input)
    assert.equal(proposal, `${TUNING_DIR}/narrate-2026-01-01.md`)
    assert.deepEqual(files(), [SKILL, REPORT, proposal].sort())
    assert.equal(readFileSync(join(root, proposal), 'utf8'), 'the proposal\n')
    assert.ok(rejectedOf(readFileSync(join(root, REPORT), 'utf8')).includes('ADD: an old one'))
    assert.equal(readFileSync(join(root, SKILL), 'utf8'), SEEDED)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
