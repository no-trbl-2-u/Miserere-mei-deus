import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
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

test('the exempt list only shrinks: at most three files, each there and still in need of its exemption', () => {
    assert.ok(EXEMPT.length <= 3, 'a new long test yields instead of joining EXEMPT')
    for (const rel of EXEMPT) {
        assert.equal(existsSync(join(root, rel)), true, rel)
        assert.equal(starves(readFileSync(join(root, rel), 'utf8')), true, `${rel} no longer needs its exemption: drop it`)
    }
})

test('run names a starving file by its forward-slash path, and skips it once exempt', () => {
    const scratch = mkdtempSync(join(tmpdir(), 'sync-yield-'))
    try {
        const rel = 'axiomancer-mechanics/src/Combat/e2e/slow.sim.test.ts'
        mkdirSync(join(scratch, dirname(rel)), { recursive: true })
        writeFileSync(join(scratch, rel), "it('x', () => { sim() }, 120_000);\n")
        const failures = run(scratch, [])
        assert.equal(failures.length, 1)
        assert.ok(failures[0].startsWith(`${rel} sets a test timeout`), failures[0])
        assert.deepEqual(run(scratch, [rel]), [])
    } finally {
        rmSync(scratch, { recursive: true, force: true })
    }
})

test('the real tree is clean', () => {
    assert.deepEqual(run(root), [])
})
