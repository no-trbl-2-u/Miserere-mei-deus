import test from 'node:test'
import assert from 'node:assert/strict'
import { findStrayCalls, run } from './check-e2e-script-paths.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const fs = { rootHas: f => f === 'plan-check.mjs', appHas: f => f === 'hazard-e2e.mjs' }

test('a root call to an app journey fails', () => {
    assert.deepEqual(findStrayCalls('gate: node scripts/hazard-e2e.mjs', fs), [{ line: 1, file: 'hazard-e2e.mjs' }])
})

test('a root script, an app-named line and an unknown file pass', () => {
    const t = ['node scripts/plan-check.mjs', 'cd axiomancer-mobile && node scripts/hazard-e2e.mjs', 'node scripts/nope.mjs'].join('\n')
    assert.deepEqual(findStrayCalls(t, fs), [])
})

test('a path that merely ends in the name passes', () => {
    assert.deepEqual(findStrayCalls('node axiomancer-mobile/scripts/hazard-e2e.mjs', fs), [])
})

test('the real tree is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
