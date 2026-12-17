import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { missing, MESSAGE } from './check-node-modules.mjs'

test('a tree with no node_modules is reported missing', () => {
    const d = mkdtempSync(join(tmpdir(), 'nm-'))
    try {
        assert.ok(missing(d))
    } finally {
        rmSync(d, { recursive: true, force: true })
    }
})

test('a tree with node_modules/typescript passes', () => {
    const d = mkdtempSync(join(tmpdir(), 'nm-'))
    try {
        mkdirSync(join(d, 'node_modules', 'typescript'), { recursive: true })
        assert.equal(missing(d), null)
    } finally {
        rmSync(d, { recursive: true, force: true })
    }
})

test('the message names the lesson and the fix', () => {
    assert.match(MESSAGE, /worktree-no-node-modules/)
    assert.match(MESSAGE, /npm ci/)
})

test('the root test runs the check first', () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), '..')
    const pkg = JSON.parse(spawnSync('node', ['-p', 'JSON.stringify(require("./package.json").scripts.test)'], { cwd: root, encoding: 'utf8' }).stdout)
    assert.ok(pkg.startsWith('node scripts/check-node-modules.mjs && '))
    assert.ok(pkg.includes('scripts/check-node-modules.test.mjs'))
})
