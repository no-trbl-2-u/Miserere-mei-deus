import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import { bakedIsOwner } from './check-baked-token.mjs'

const workflow = readFileSync(new URL('../.github/workflows/preview-build.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n')

test('equal non-empty tokens are refused', () => {
    assert.equal(bakedIsOwner('abc', 'abc'), true)
    assert.equal(bakedIsOwner(' abc\n', 'abc'), true)
})

test('different or unset tokens pass quietly', () => {
    assert.equal(bakedIsOwner('abc', 'xyz'), false)
    assert.equal(bakedIsOwner('', ''), false)
    assert.equal(bakedIsOwner(undefined, 'abc'), false)
    assert.equal(bakedIsOwner('abc', undefined), false)
})

test('the CLI exits 1 on equal tokens without echoing them', () => {
    const script = new URL('./check-baked-token.mjs', import.meta.url).pathname
    const run = (baked, owner) => spawnSync('node', [script], {
        env: { ...process.env, BAKED_TOKEN: baked, OWNER_TOKEN: owner }, encoding: 'utf8',
    })
    const bad = run('s3cret-value', 's3cret-value')
    assert.equal(bad.status, 1)
    assert.match(bad.stderr, /::error::/)
    assert.doesNotMatch(bad.stdout + bad.stderr, /s3cret-value/)
    assert.equal(run('a', 'b').status, 0)
})

test('the workflow runs the check right after checkout and before setup, with both tokens from secrets', () => {
    const at = workflow.indexOf('scripts/check-baked-token.mjs')
    assert.ok(at > 0, 'workflow calls the check')
    assert.ok(at > workflow.indexOf('- name: Checkout'), 'the script needs the checkout')
    assert.ok(at < workflow.indexOf('- name: Setup Node 22'), 'before setup, verify and the EAS build')
    assert.ok(at < workflow.indexOf('eas-cli'), 'before the EAS build')
    assert.match(workflow, /BAKED_TOKEN: \$\{\{ secrets\.EXPO_PUBLIC_PUZZLE_API_TOKEN \}\}/)
    assert.match(workflow, /OWNER_TOKEN: \$\{\{ secrets\.PUZZLE_API_TOKEN \}\}/)
})
