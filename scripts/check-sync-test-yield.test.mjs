import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { starves, longTimeout, run, EXEMPT } from './check-sync-test-yield.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

test('a long-timeout test with no yield fails', () => {
    assert.equal(starves("it('x', async () => { sim() }, 120_000);"), true)
    assert.equal(starves("it('x', async () => { sim() }, { timeout: 150000 });"), true)
})

test('a long-timeout test that yields passes', () => {
    assert.equal(starves("it('x', async () => { sim(); await new Promise(r => setImmediate(r)) }, 120_000);"), false)
})

test('a short timeout is not long', () => {
    assert.equal(longTimeout("it('x', () => {}, 60_000);"), false)
    assert.equal(starves("it('x', () => {}, 30_000);"), false)
})

test('the exempt files exist', () => {
    for (const rel of EXEMPT) assert.equal(existsSync(join(root, rel)), true, rel)
})

test('the real tree is clean', () => {
    assert.deepEqual(run(root), [])
})
