// scripts/pr-autofix-gate.test.mjs — pins `decide` in `scripts/pr-autofix-gate.mjs`
// (phase LJ1b A2): a failed pr-review run is fixable only when its
// verify-gate job itself failed; a failed verify-* run always is.
//
//   node --test scripts/pr-autofix-gate.test.mjs

import assert from 'node:assert/strict'
import test from 'node:test'

import fs from 'node:fs'

import { WAIT_STEP, decide, main } from './pr-autofix-gate.mjs'

const job = (name, conclusion) => ({ name, conclusion })

test('a red verify-gate job on a pr-review run is fixable', () => {
  assert.deepEqual(decide({ workflow: 'pr-review', jobs: [job('judge', 'success'), job('verify-gate', 'failure'), job('review', 'skipped')] }), { fix: true, why: 'verify-gate failed' })
})

test('a pr-review run that failed elsewhere is not', () => {
  for (const gate of ['success', 'skipped', 'cancelled', null]) {
    assert.equal(decide({ workflow: 'pr-review', jobs: [job('verify-gate', gate), job('merge', 'failure')] }).fix, false, String(gate))
  }
  assert.match(decide({ workflow: 'pr-review', jobs: [] }).why, /no verify-gate job/)
})

test('a failed verify-* run is fixable without reading jobs', () => {
  assert.equal(decide({ workflow: 'verify-mechanics', jobs: [] }).fix, true)
})

const gateWith = (...steps) => [job('verify-gate', 'failure')].map((j) => ({ ...j, steps: steps.map(([n, c]) => job(n, c)) }))

test('a red wait step is a verify-* run\'s, so it is skipped; any other red step is fixable', () => {
  const wait = decide({ workflow: 'pr-review', jobs: gateWith(['Retro recorded', 'success'], ['Wait for every triggered verify-* on this head', 'failure']) })
  assert.equal(wait.fix, false)
  assert.match(wait.why, /pr-autofix runs on that run/)
  assert.equal(decide({ workflow: 'pr-review', jobs: gateWith(['Retro recorded', 'failure'], ['Wait for every triggered verify-* on this head', 'skipped']) }).fix, true)
  assert.equal(decide({ workflow: 'pr-review', jobs: gateWith(['Retro recorded', 'failure'], ['Wait for every triggered verify-* on this head', 'failure']) }).fix, true)
  assert.equal(decide({ workflow: 'pr-review', jobs: [job('verify-gate', 'failure')] }).fix, true, 'no steps info keeps fix')
})

test('main prints exactly one verdict line', () => {
  const out = []
  const api = (jobs, name = 'pr-review') => (p) => (p.endsWith('/jobs?per_page=100') ? { jobs } : { name })
  assert.equal(main(['--run', '1', '--repo', 'o/r'], { gh: api([job('verify-gate', 'failure')]), log: (l) => out.push(l) }), 0)
  main(['--run', '1', '--repo', 'o/r'], { gh: api([job('verify-gate', 'success')]), log: (l) => out.push(l) })
  assert.deepEqual(out, ['fix', 'skip: verify-gate concluded success, not failure'])
})

test('pr-review.yml still has the wait step the skip rule names', () => {
  const wf = fs.readFileSync(new URL('../.github/workflows/pr-review.yml', import.meta.url), 'utf8')
  assert.ok(wf.split('\n').some((l) => l.trim().startsWith(`- name: ${WAIT_STEP}`)), 'renaming the step breaks the skip rule')
})
