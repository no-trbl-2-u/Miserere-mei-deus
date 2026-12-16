// scripts/pr-autofix-gate.test.mjs — pins `decide` and `main` in `scripts/pr-autofix-gate.mjs`
// (phase LJ1b A2): a failed pr-review run is fixable only when its
// verify-gate job failed on a step fix-ci can fix (Retro line, guard-test); a
// failed verify-* run always is.
//
//   node --test scripts/pr-autofix-gate.test.mjs

import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

import { FIXABLE_STEPS, decide, main } from './pr-autofix-gate.mjs'

const job = (name, conclusion, steps) => ({ name, conclusion, ...(steps ? { steps: steps.map(([n, c]) => ({ name: n, conclusion: c })) } : {}) })
const gateWith = (...steps) => [job('verify-gate', 'failure', steps)]
const review = (jobs) => decide({ workflow: 'pr-review', jobs })

test('a verify-gate failure on a fixable step is fixable', () => {
  assert.deepEqual(review(gateWith(['Plan shape (plan-check)', 'success'], ['Retro recorded', 'failure'], ['Wait for every triggered verify-* on this head', 'skipped'])), { fix: true, why: 'verify-gate failed on Retro recorded' })
  assert.equal(review(gateWith(['Retro recorded', 'failure'], ['Fail-on-parent for added tests', 'failure'])).fix, true)
})

test('any other failed step, or no step info, is not', () => {
  const wait = review(gateWith(['Retro recorded', 'success'], ['Wait for every triggered verify-* on this head', 'failure']))
  assert.equal(wait.fix, false)
  assert.match(wait.why, /Wait for every triggered verify-\* on this head; not a red fix-ci can fix/)
  assert.equal(review(gateWith(['Retro recorded', 'failure'], ['Plan-queue lint', 'failure'])).fix, false, 'one fixable red does not excuse another')
  assert.equal(review([job('verify-gate', 'failure')]).fix, false, 'no steps')
  assert.equal(review(gateWith(['Retro recorded', 'success'])).fix, false, 'no failed step shown')
})

test('a pr-review run whose gate did not fail is not', () => {
  for (const gate of ['success', 'skipped', 'cancelled', null]) {
    assert.equal(review([job('verify-gate', gate), job('merge', 'failure')]).fix, false, String(gate))
  }
  assert.match(review([]).why, /no verify-gate job/)
})

test('a failed verify-* run is fixable without reading jobs', () => {
  assert.equal(decide({ workflow: 'verify-mechanics', jobs: [] }).fix, true)
})

test('main prints exactly one verdict line', () => {
  const out = []
  const api = (jobs, name = 'pr-review') => (p) => (p.endsWith('/jobs?per_page=100') ? { jobs } : { name })
  assert.equal(main(['--run', '1', '--repo', 'o/r'], { gh: api(gateWith(['Retro recorded', 'failure'])), log: (l) => out.push(l) }), 0)
  main(['--run', '1', '--repo', 'o/r'], { gh: api([job('verify-gate', 'success')]), log: (l) => out.push(l) })
  assert.deepEqual(out, ['fix', 'skip: verify-gate concluded success, not failure'])
})

test('main exits 2 on missing arguments and falls back to GH_REPO', () => {
  const was = { GH_REPO: process.env.GH_REPO, GITHUB_REPOSITORY: process.env.GITHUB_REPOSITORY }
  const err = console.error
  try {
    delete process.env.GH_REPO
    delete process.env.GITHUB_REPOSITORY
    console.error = () => {}
    assert.equal(main(['--run', '1'], { gh: () => assert.fail('no call') }), 2)
    assert.equal(main(['--repo', 'o/r'], { gh: () => assert.fail('no call') }), 2)
    console.error = err
    process.env.GH_REPO = 'env/repo'
    const paths = []
    const out = []
    main(['--run', '7'], { gh: (p) => { paths.push(p); return { name: 'verify-mobile', jobs: [] } }, log: (l) => out.push(l) })
    assert.ok(paths.every((p) => p.startsWith('repos/env/repo/actions/runs/7')), paths.join())
    assert.deepEqual(out, ['fix'])
  } finally {
    console.error = err
    for (const [k, v] of Object.entries(was)) { if (v === undefined) delete process.env[k]; else process.env[k] = v }
  }
})

test('every fixable step is still a step name in pr-review.yml', () => {
  const wf = fs.readFileSync(new URL('../.github/workflows/pr-review.yml', import.meta.url), 'utf8')
  for (const n of FIXABLE_STEPS) assert.ok(wf.split('\n').some((l) => l.trim() === `- name: ${n}`), `${n}: renaming the step breaks the fix rule`)
})
