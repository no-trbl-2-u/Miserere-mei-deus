// The e2e walks read "you stand here" off a map node's accessibility label.
// Boots add ", <pair> left here" and ", your boots can act here" to a label, so
// a bare /here/ match reads a node the player is not on as the live one.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = dirname(fileURLToPath(import.meta.url))
const WALKS = ['act1-walk-e2e.mjs', 'map-walk-e2e.mjs', 'feature-map-e2e.mjs', 'fixture-e2e.mjs']
const HERE = /, here(?:,|$)/

test('the live-node pattern ignores the boots suffixes', () => {
    assert.ok(HERE.test('Camp, here'))
    assert.ok(HERE.test('Camp, here, wearing Quiet Boots'))
    assert.ok(!HERE.test('Camp, walked, a road back, Quiet Boots left here'))
    assert.ok(!HERE.test('Camp, open, rest, your boots can act here'))
})

test('no walk script matches a bare "here" against a node label', () => {
    for (const file of WALKS) {
        const src = readFileSync(join(dir, file), 'utf8')
        assert.ok(!/\/here\/\.test|includes\('here'\)/.test(src), `${file} matches a bare "here"`)
        assert.ok(src.includes(HERE.source), `${file} lost the anchored live-node pattern`)
    }
})
