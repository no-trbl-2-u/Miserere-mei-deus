import test from 'node:test'
import assert from 'node:assert/strict'
import { findStrayCalls, run } from './check-e2e-script-paths.mjs'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const fs = { rootHas: f => f === 'root-e2e.mjs', appHas: f => f === 'hazard-e2e.mjs' || f === 'root-e2e.mjs' }

test('a root call to an app journey fails', () => {
    assert.deepEqual(findStrayCalls('gate: node scripts/hazard-e2e.mjs', fs), [{ line: 1, file: 'hazard-e2e.mjs' }])
})

test('a root script, an app-named line and an unknown file pass', () => {
    const t = ['node scripts/root-e2e.mjs', 'cd axiomancer-mobile && node scripts/hazard-e2e.mjs', 'node scripts/nope-e2e.mjs'].join('\n')
    assert.deepEqual(findStrayCalls(t, fs), [])
})

test('a path that merely ends in the name passes', () => {
    assert.deepEqual(findStrayCalls('node axiomancer-mobile/scripts/hazard-e2e.mjs', fs), [])
})

test('run walks nested markdown, names the file and line, and skips the app and telemetry', () => {
    const scratch = mkdtempSync(join(tmpdir(), 'e2e-paths-'))
    const put = (rel, text) => {
        mkdirSync(join(scratch, dirname(rel)), { recursive: true })
        writeFileSync(join(scratch, rel), text)
    }
    try {
        put('axiomancer-mobile/scripts/hazard-e2e.mjs', '')
        const call = 'gate:\nnode scripts/hazard-e2e.mjs\n'
        put('plan/deep/brief.md', call)
        put('axiomancer-mobile/README.md', call)
        put('telemetry/log.md', call)
        put('plan/notes.txt', call)
        const failures = run(scratch)
        assert.equal(failures.length, 1)
        assert.match(failures[0], /^plan[\\/]deep[\\/]brief\.md:2 runs `node scripts\/hazard-e2e\.mjs`/)
    } finally {
        rmSync(scratch, { recursive: true, force: true })
    }
})

test('the real tree is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
