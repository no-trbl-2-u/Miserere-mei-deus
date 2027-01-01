import test from 'node:test'
import assert from 'node:assert/strict'
import { missing, run } from './check-close-spec-diff.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

test('a landing step with no spec diff fails', () => {
    assert.equal(missing('Write the close').length, 3)
})

test('a landing step with the spec diff passes', () => {
    const t = 'Before writing the close, diff the spec against main (footgun spec-replot-mid-build): git diff\n<base sha> origin/main -- plan/07-x.md'
    assert.deepEqual(missing(t), [])
})

test('the real tree is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
