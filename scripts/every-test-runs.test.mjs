// scripts/every-test-runs.test.mjs
//
// Guards the footgun `green-is-not-ran`: a test file the root `npm test` never
// runs cannot go red, so it reads green. The root `test` script ends in one
// `node --test` with quoted globs, so adding a test file touches no shared line.
// Every `*.test.mjs` under `scripts/` and `.claude/hooks/` must match one of
// those globs, and every glob must match at least one file.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const TREES = ['scripts', '.claude/hooks']

function walk(dir) {
    return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
        const rel = `${dir}/${e.name}`
        if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(rel)
        return e.name.endsWith('.test.mjs') ? [rel] : []
    })
}

export function testGlobs(script) {
    const run = script.split(/\s+&&\s+/).find((s) => s.startsWith('node --test'))
    if (!run) return []
    return [...run.slice('node --test'.length).matchAll(/"([^"]+)"|(\S+)/g)].map((m) => m[1] ?? m[2])
}

export function globToRegExp(glob) {
    let out = ''
    for (let i = 0; i < glob.length; i++) {
        const c = glob[i]
        if (c === '*' && glob[i + 1] === '*' && glob[i + 2] === '/') {
            out += '(?:.*/)?'
            i += 2
        } else if (c === '*') out += '[^/]*'
        else out += c.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    }
    return new RegExp(`^${out}$`)
}

export function unlisted(globs, files) {
    const res = globs.map(globToRegExp)
    return files.filter((f) => !res.some((r) => r.test(f)))
}

export function globsMatchingNothing(globs, files) {
    return globs.filter((g) => !files.some((f) => globToRegExp(g).test(f)))
}

const rootScript = () => JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts.test

test('the matchers catch an unrun file and a dead glob, and pass a clean script', () => {
    const script = 'node a.mjs && node --test "scripts/**/*.test.mjs" ".claude/hooks/*.test.mjs"'
    assert.deepEqual(testGlobs(script), ['scripts/**/*.test.mjs', '.claude/hooks/*.test.mjs'])
    assert.deepEqual(testGlobs('node a.mjs'), [])
    const globs = testGlobs(script)
    const files = ['scripts/a.test.mjs', 'scripts/x/y/b.test.mjs', '.claude/hooks/c.test.mjs']
    assert.deepEqual(unlisted(globs, files), [])
    assert.deepEqual(unlisted(globs, [...files, 'tools/d.test.mjs', '.claude/hooks/sub/e.test.mjs']), ['tools/d.test.mjs', '.claude/hooks/sub/e.test.mjs'])
    assert.deepEqual(globsMatchingNothing(globs, files), [])
    assert.deepEqual(globsMatchingNothing(globs, ['scripts/a.test.mjs']), ['.claude/hooks/*.test.mjs'])
})

test('every *.test.mjs under scripts/ and .claude/hooks/ is run by the root test script', () => {
    const files = TREES.flatMap(walk)
    assert.ok(files.length > 0)
    assert.deepEqual(unlisted(testGlobs(rootScript()), files), [], 'a test file the root "test" script globs do not reach is never run')
})

test('every glob in the root test script matches a test file', () => {
    const globs = testGlobs(rootScript())
    assert.ok(globs.length > 0, 'the root "test" script has no `node --test` run')
    assert.deepEqual(globsMatchingNothing(globs, TREES.flatMap(walk)), [])
})

test('the root test script stays short enough that two branches rarely touch it', () => {
    assert.ok(rootScript().length < 800)
})
