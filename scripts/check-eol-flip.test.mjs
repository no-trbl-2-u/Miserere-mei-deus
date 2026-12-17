// scripts/check-eol-flip.test.mjs
//
// Guards the footgun `sed-flattens-crlf`: a whole-file line-ending rewrite must be refused, and an
// honest edit (a CRLF file edited with CRLF kept) must pass.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { eolStyle, flipped } from './check-eol-flip.mjs'

const SCRIPT = fileURLToPath(new URL('./check-eol-flip.mjs', import.meta.url))

test('eolStyle names lf, crlf, mixed and none', () => {
    assert.equal(eolStyle('a\nb\n'), 'lf')
    assert.equal(eolStyle('a\r\nb\r\n'), 'crlf')
    assert.equal(eolStyle('a\r\nb\n'), 'mixed')
    assert.equal(eolStyle('ab'), 'none')
})

test('a CRLF file flattened to LF (sed -i, text-mode open) is a flip, and so is the reverse', () => {
    assert.equal(flipped('a\r\nb\r\n', 'a\nb\n'), true)
    assert.equal(flipped('a\nb\n', 'a\r\nb\r\n'), true)
})

test('an edit that keeps the style is not a flip', () => {
    assert.equal(flipped('a\r\nb\r\n', 'a\r\nc\r\n'), false)
    assert.equal(flipped('a\nb\n', 'a\nc\n'), false)
    assert.equal(flipped('ab', 'a\nb\n'), false)
})

test('the CLI exits 1 on a committed flip and 0 on an honest edit', () => {
    const dir = mkdtempSync(join(tmpdir(), 'eol-'))
    const g = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { stdio: 'pipe' })
    const run = () => {
        try {
            execFileSync('node', [SCRIPT, '--base', 'base'], { cwd: dir, stdio: 'pipe' })
            return 0
        } catch (e) {
            return e.status
        }
    }
    try {
        g('init', '-q')
        g('config', 'core.autocrlf', 'false')
        writeFileSync(join(dir, 'f.ts'), 'one\r\ntwo\r\nthree\r\n')
        g('add', '.')
        g('commit', '-qm', 'base')
        g('branch', 'base')
        writeFileSync(join(dir, 'f.ts'), 'one\r\n2\r\nthree\r\n')
        g('commit', '-qam', 'honest')
        assert.equal(run(), 0)
        writeFileSync(join(dir, 'f.ts'), 'one\n2\nthree\n')
        g('commit', '-qam', 'flattened')
        assert.equal(run(), 1)
    } finally {
        rmSync(dir, { recursive: true, force: true })
    }
})
