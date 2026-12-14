// scripts/pr-autofix-gate.test.mjs — pins `decide` in `scripts/pr-autofix-gate.mjs`
// (phase LJ1b A2): a failed pr-review run is fixable only when its
// verify-gate job itself failed; a failed verify-* run always is.
//
//   node --test scripts/pr-autofix-gate.test.mjs

import assert from 'node:assert/strict'
import test from 'node:test'

import { decide } from './pr-autofix-gate.mjs'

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
