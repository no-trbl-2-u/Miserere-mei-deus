import test from 'node:test'
import assert from 'node:assert/strict'
import { missing, run } from './check-brief-claims.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

test('a brief step with no claim check fails', () => {
    assert.equal(missing('4. Limits: never push').length, 3)
})

test('a brief step with the claim check passes', () => {
    const t = "Check the brief's claims against the code (footgun brief-claim-unverified)"
    assert.deepEqual(missing(t), [])
})

test('the real tree is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
