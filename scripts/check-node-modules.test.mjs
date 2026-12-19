import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { symlinkSync, cpSync, writeFileSync, existsSync } from 'node:fs'
import { missing, MESSAGE, isEntry } from './check-node-modules.mjs'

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
    assert.match(MESSAGE, /node --test scripts\/check-utf8\.test\.mjs/)
    assert.ok(existsSync(join(dirname(fileURLToPath(import.meta.url)), 'check-utf8.test.mjs')))
})

test('the root test runs the check first', () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), '..')
    const pkg = JSON.parse(spawnSync('node', ['-p', 'JSON.stringify(require("./package.json").scripts.test)'], { cwd: root, encoding: 'utf8' }).stdout)
    assert.ok(pkg.startsWith('node scripts/check-node-modules.mjs && '))
    assert.ok(pkg.includes('"scripts/**/*.test.mjs"'))
})

test('the CLI exits 1 with the message when node_modules is missing, also through a symlink', () => {
    const d = mkdtempSync(join(tmpdir(), 'nm-'))
    try {
        mkdirSync(join(d, 'scripts'))
        cpSync(join(dirname(fileURLToPath(import.meta.url)), 'check-node-modules.mjs'), join(d, 'scripts', 'check-node-modules.mjs'))
        writeFileSync(join(d, 'package.json'), '{"type":"module"}')
        const direct = spawnSync('node', [join(d, 'scripts', 'check-node-modules.mjs')], { encoding: 'utf8' })
        assert.equal(direct.status, 1)
        assert.match(direct.stderr, /worktree-no-node-modules/)
        symlinkSync(join(d, 'scripts', 'check-node-modules.mjs'), join(d, 'link.mjs'))
        const linked = spawnSync('node', [join(d, 'link.mjs')], { encoding: 'utf8' })
        assert.equal(linked.status, 1)
    } finally {
        rmSync(d, { recursive: true, force: true })
    }
})

test('isEntry resolves symlinks and tolerates a missing argv1', () => {
    const me = fileURLToPath(import.meta.url)
    assert.equal(isEntry(me, import.meta.url), true)
    assert.equal(isEntry(undefined, import.meta.url), false)
    assert.equal(isEntry('/nonexistent/x.mjs', import.meta.url), false)
})
