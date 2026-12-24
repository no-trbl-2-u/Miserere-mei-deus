import test from 'node:test'
import assert from 'node:assert/strict'
import { findUnguarded, run } from './check-checks-registered.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

test('a bare --watch with no verify-gate wait is flagged', () => {
    assert.deepEqual(findUnguarded('```bash\ngh pr create\ngh pr checks 5 --required --watch\n```\n'), [3])
})

test('a --watch next to the verify-gate wait passes', () => {
    const t = '```\nuntil gh pr checks 5 | grep -q verify-gate; do sleep 10; done\ngh pr checks 5 --required --watch\n```\n'
    assert.deepEqual(findUnguarded(t), [])
})

test('a comment that only names the gate is no wait', () => {
    const t = '```\nnode scripts/pr-retro.mjs   # exits 1 on a body the verify-gate would fail\ngh pr checks 5 --required --watch\n```\n'
    assert.deepEqual(findUnguarded(t), [3])
})

test('naming the lesson nearby passes; a far-away mention does not', () => {
    assert.deepEqual(findUnguarded('```\ngh pr checks 5 --watch\n# lesson checks-not-yet-registered\n```\n'), [])
    const far = '```\ngrep -q verify-gate\n' + '\n'.repeat(12) + 'gh pr checks 5 --watch\n```\n'
    assert.deepEqual(findUnguarded(far), [15])
})

test('a gh pr checks without --watch is not flagged', () => {
    assert.deepEqual(findUnguarded('```\ngh pr checks 5 --required\n```\n'), [])
})

test('prose outside a code fence is not flagged', () => {
    assert.deepEqual(findUnguarded('run `gh pr checks 5 --watch` now\n'), [])
})

test('the repo is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
