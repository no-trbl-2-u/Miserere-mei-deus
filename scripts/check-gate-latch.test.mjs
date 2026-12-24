import test from 'node:test'
import assert from 'node:assert/strict'
import { unlatched, run } from './check-gate-latch.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

test('a gate that pushes with no latch fails', () => {
    assert.equal(unlatched("useEffect(() => { if (x) router.push('/a') }, [x, router])"), true)
})

test('a latched gate passes', () => {
    assert.equal(unlatched("const pushed = useRef(false)\nuseEffect(() => {\nif (pushed.current) return\npushed.current = true\nrouter.push('/a') })"), false)
})

test('a ref that is no latch does not pass for one', () => {
    assert.equal(unlatched("const routerRef = useRef(router)\nrouterRef.current = router\nuseEffect(() => { if (x) router.push('/a') }, [x, router])"), true)
})

test('every way of reaching the router counts as a push', () => {
    for (const nav of ["routerRef.current.push('/a')", "router?.push('/a')", "router.replace('/a')", "const { push } = useRouter(); push('/a')"]) {
        assert.equal(unlatched(`useEffect(() => { if (x) ${nav} })`), true, nav)
    }
})

test('a file that never navigates passes', () => {
    assert.equal(unlatched('export function G() { return null }'), false)
})

test('the real tree is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
