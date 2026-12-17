import test from 'node:test'
import assert from 'node:assert/strict'
import { unlatched, run } from './check-gate-latch.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

test('a gate that pushes with no latch fails', () => {
    assert.equal(unlatched("useEffect(() => { if (x) router.push('/a') }, [x, router])"), true)
})

test('a latched gate passes', () => {
    assert.equal(unlatched("const pushed = useRef(false); useEffect(() => { router.push('/a') })"), false)
})

test('a file that never navigates passes', () => {
    assert.equal(unlatched('export function G() { return null }'), false)
})

test('the real tree is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
