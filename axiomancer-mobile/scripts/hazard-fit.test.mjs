// Unit tests for scripts/lib/hazard-fit.mjs (node --test; no browser).

import assert from 'node:assert/strict'
import test from 'node:test'

import { fitProblems, HAND_IDS, HAND_VIEWPORTS } from './lib/hazard-fit.mjs'

const viewport = { width: 390, height: 844 }
const box = (x, y, width, height) => ({ x, y, width, height })
const card = box(5, 487, 168, 65)
const name = { id: 'n', text: 'Iron Grip', lines: 1, clipped: false, box: box(50, 488, 80, 18), card }

test('a screen with everything apart and inside has no problem', () => {
    const blocks = [{ id: 'a', box: card, inner: [box(20, 510, 20, 20)] }, { id: 'b', box: box(217, 487, 168, 65) }]
    assert.deepEqual(fitProblems({ blocks, names: [name] }, viewport), [])
})

test('names what is cut, what overlaps, what spills and what is not drawn', () => {
    const blocks = [
        { id: 'a', box: card, inner: [box(160, 510, 40, 20)] },
        { id: 'b', box: box(100, 500, 168, 65) },
        { id: 'c', box: box(20, 800, 350, 50) },
        { id: 'd', box: box(300, 100, 0, 0) },
    ]
    assert.deepEqual(fitProblems({ blocks, names: [] }, viewport), [
        'a spills out of itself', 'c is cut by the screen', 'd is not drawn', 'a overlaps b',
    ])
})

test('a name that wraps, is clipped or leaves its card is named', () => {
    for (const bad of [{ lines: 2 }, { clipped: true }, { box: box(0, 488, 200, 18) }]) {
        assert.deepEqual(fitProblems({ blocks: [], names: [{ ...name, ...bad }] }, viewport), ['the name "Iron Grip" does not sit whole on one line'])
    }
})

test('checks the seven hazards and every card, on both phones', () => {
    assert.equal(HAND_IDS.filter((id) => id.startsWith('bw-')).length, 7)
    assert.ok(HAND_IDS.includes('every-card'))
    assert.deepEqual(HAND_VIEWPORTS.map((v) => `${v.width}x${v.height}`), ['360x740', '390x844'])
})
