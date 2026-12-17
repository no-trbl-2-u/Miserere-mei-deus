import test from 'node:test'
import assert from 'node:assert/strict'
import { check, walkTestIds, run } from './check-walk-testids.mjs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

test('reads static ids from getByTestId and data-testid selectors', () => {
    const t = `page.getByTestId('a-b'); q('[data-testid="c-d"]'); page.getByTestId(\`x-\${i}\`); getByTestId(id)`
    assert.deepEqual(walkTestIds(t), ['a-b', 'c-d'])
})

test('a testid cut from the app fails', () => {
    const f = check({ source: 'testID="map-root"', scripts: { 'w.mjs': "getByTestId('hazard-route-select')" }, composed: {} })
    assert.equal(f.length, 1)
    assert.match(f[0], /hazard-route-select/)
})

test('a present testid passes; a composed one passes while source lacks it', () => {
    assert.deepEqual(check({ source: 'testID="a"', scripts: { 'w.mjs': "getByTestId('a'); getByTestId('p-1')" }, composed: { 'p-1': 'x' } }), [])
})

test('a stale composed entry fails', () => {
    assert.equal(check({ source: 'testID="p-1"', scripts: { 'w.mjs': "getByTestId('p-1')" }, composed: { 'p-1': 'x' } }).length, 1)
})

test('the real tree is clean', () => {
    assert.deepEqual(run(join(dirname(fileURLToPath(import.meta.url)), '..')), [])
})
