// The e2e walks read "you stand here" off a map node's accessibility label.
// Boots add ", <pair> left here" and ", your boots can act here" to a label, so
// a bare /here/ match reads a node the player is not on as the live one.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = dirname(fileURLToPath(import.meta.url))
const root = join(dir, '..')
const WALKS = ['act1-walk-e2e.mjs', 'map-walk-e2e.mjs', 'feature-map-e2e.mjs', 'fixture-e2e.mjs']
const HERE = /, here(?:,|$)/

// Block and line comments out, so a pattern named only in a comment proves nothing.
const code = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

// The wording the label builder really produces, read from its source.
const copy = readFileSync(join(root, 'state/presenters/boots.copy.ts'), 'utf8')
const node = readFileSync(join(root, 'components/exploration/ExplorationNode.tsx'), 'utf8')
const bootsLeft = /return `\$\{name\} (left here)`/.exec(copy)?.[1]
const bootsActs = /BOOTS_ACTS_LABEL = '([^']+)'/.exec(copy)?.[1]

test('the live-node pattern matches the builder\'s live label and ignores the boots suffixes', () => {
    assert.ok(bootsLeft && bootsActs, 'the boots label wording was not found in boots.copy.ts')
    assert.ok(node.includes(`n.kind === 'current' ? 'here'`), 'the live node no longer reads ", here"')
    assert.ok(HERE.test('Camp, here'))
    assert.ok(HERE.test('Camp, here, wearing Quiet Boots'))
    assert.ok(!HERE.test(`Camp, walked, a road back, Quiet Boots, ${bootsLeft}`))
    assert.ok(!HERE.test(`Camp, open, rest, ${bootsActs}`))
    assert.ok(!HERE.test(`Camp, walked, a road back, ${bootsLeft}, ${bootsActs}`))
})

test('every walk script matches "here" only through the anchored live-node pattern', () => {
    for (const file of WALKS) {
        const src = code(readFileSync(join(dir, file), 'utf8'))
        const literals = src.match(/\/(?:[^/\n\\]|\\.)*here(?:[^/\n\\]|\\.)*\/[gimsuy]*/g) ?? []
        for (const lit of literals) {
            assert.equal(lit, `/${HERE.source}/`, `${file} matches "here" with ${lit}`)
        }
        assert.ok(literals.length > 0, `${file} lost the anchored live-node pattern`)
        assert.ok(!/(?:includes|startsWith|endsWith|indexOf)\(\s*['"`][^'"`]*here/.test(src), `${file} matches a bare "here" by string`)
        assert.ok(!/new RegExp\([^)]*here/.test(src), `${file} builds a "here" pattern at run time`)
    }
})
