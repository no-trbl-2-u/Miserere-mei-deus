import test from 'node:test'
import assert from 'node:assert/strict'
import { missing, run } from './check-pr-shots-cloud.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

test('an upload step with no cloud fallback fails', () => {
    assert.equal(missing('gh release upload pr-shots a.png --clobber').length, 3)
})

test('an upload step with the 415 fallback passes', () => {
    const t = 'gh release upload pr-shots a.png\nHTTP 415: do not retry; write "Screenshots not attached: why"'
    assert.deepEqual(missing(t), [])
})

test('a skill that never uploads passes', () => {
    assert.deepEqual(missing('nothing here'), [])
})

test('the real tree is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
