// scripts/every-test-runs.test.mjs
//
// Guards the footgun `green-is-not-ran`: a test file the root `npm test` never
// names cannot go red, so it reads green. Every `scripts/**/*.test.mjs` must be
// named in the root `test` script, and the script must name no file that is gone.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

function walk(dir) {
    return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
        const rel = `${dir}/${e.name}`
        if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(rel)
        return e.name.endsWith('.test.mjs') ? [rel] : []
    })
}

export function unlisted(script, files) {
    return files.filter((f) => !script.split(/\s+/).includes(f))
}

export function listedButMissing(script, exists) {
    return (script.match(/\S+\.test\.mjs/g) ?? []).filter((f) => !exists(f))
}

test('the matchers catch an unlisted file and a listed ghost, and pass a clean script', () => {
    assert.deepEqual(unlisted('node --test scripts/a.test.mjs', ['scripts/a.test.mjs', 'scripts/b.test.mjs']), ['scripts/b.test.mjs'])
    assert.deepEqual(unlisted('node --test scripts/a.test.mjs', ['scripts/a.test.mjs']), [])
    assert.deepEqual(listedButMissing('node --test scripts/a.test.mjs scripts/gone.test.mjs', (f) => f === 'scripts/a.test.mjs'), ['scripts/gone.test.mjs'])
    assert.deepEqual(listedButMissing('node --test scripts/a.test.mjs', () => true), [])
})

test('every scripts/**/*.test.mjs is named in the root test script', () => {
    const script = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts.test
    assert.deepEqual(unlisted(script, walk('scripts')), [], 'add each file to the root package.json "test" script')
})

test('the root test script names no test file that is gone', () => {
    const script = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts.test
    assert.deepEqual(listedButMissing(script, (f) => existsSync(join(ROOT, f))), [])
})
