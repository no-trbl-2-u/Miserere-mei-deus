// Unit tests for scripts/lib/hazard-fit.mjs (node --test; no browser).

import assert from 'node:assert/strict'
import test from 'node:test'

import { fitProblems, HAND_IDS, HAND_VIEWPORTS, readBoard, scrollRule } from './lib/hazard-fit.mjs'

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

test('cards that scroll out of their list are out of the picture, but only where they may', () => {
    const list = box(0, 480, 390, 290)
    const blocks = [
        { id: 'a', box: box(5, 700, 168, 65), inList: true },
        { id: 'b', box: box(5, 768, 168, 65), inList: true },
        { id: 'c', box: box(20, 772, 350, 50) },
    ]
    const hidden = { id: 'd', box: box(217, 780, 168, 65), inList: true }
    assert.deepEqual(fitProblems({ blocks: [...blocks, hidden], names: [], list }, viewport, 'may'), [])
    assert.deepEqual(fitProblems({ blocks, names: [], list }, viewport), ['the cards scroll'])
    assert.deepEqual(fitProblems({ blocks, names: [] }, viewport, 'must'), ['the cards do not scroll', 'b overlaps c'])
})

test('no written hazard may scroll, and thirteen cards must', () => {
    const [short, tall] = HAND_VIEWPORTS
    assert.deepEqual([short, tall].map((v) => scrollRule('bw-h4', v)), ['never', 'never'])
    assert.deepEqual(['every-card', 'crowd', 'crowd-13'].map((id) => scrollRule(id, tall)), ['never', 'never', 'must'])
    assert.equal(scrollRule('crowd', short), 'may')
})

test('checks the seven hazards, every card and a crowd, on three phones and a short window', () => {
    assert.equal(HAND_IDS.filter((id) => id.startsWith('bw-')).length, 7)
    for (const id of ['every-card', 'crowd', 'crowd-13']) assert.ok(HAND_IDS.includes(id))
    assert.deepEqual(HAND_VIEWPORTS.map((v) => `${v.width}x${v.height}`), ['360x740', '390x844', '375x667', '1280x720'])
})

// A page whose `evaluate` runs the reader against a small stand-in for the document.
function boardPage(elements, topAt) {
    const el = (id, rect) => ({
        id,
        getAttribute: () => id,
        getBoundingClientRect: () => rect,
        contains(other) { return other === this },
    })
    const made = elements.map(([id, rect]) => el(id, rect))
    const fake = {
        querySelectorAll(selector) {
            const wanted = selector.split(',').map((s) => s.trim())
            return made.filter((m) => wanted.some((w) => {
                const prefix = w.match(/^\[data-testid\^="(.*)"\]$/)
                const exact = w.match(/^\[data-testid="(.*)"\]$/)
                return prefix ? m.id.startsWith(prefix[1]) : exact ? m.id === exact[1] : false
            }))
        },
        elementFromPoint: (x, y) => topAt(made, x, y),
    }
    return {
        async evaluate(fn) {
            const before = globalThis.document
            globalThis.document = fake
            try { return fn() } finally { globalThis.document = before }
        },
    }
}

test('readBoard reads each APPLY, the PLAY disc and the bin, and names an APPLY the PLAY disc covers', async () => {
    const apply = box(20, 600, 100, 40)
    const play = box(60, 610, 100, 40)
    const bin = box(300, 600, 40, 40)
    const elements = [['hazard-apply-hand-1', apply], ['hazard-play-button', play], ['hazard-trash', bin], ['hazard-hand-c1', box(0, 0, 10, 10)]]
    // Whatever stands at the APPLY's middle (70, 620) is the PLAY disc, which overlaps it.
    const page = boardPage(elements, (made, x, y) => made.find((m) => m.id === 'hazard-play-button'))
    const read = await readBoard(page)
    assert.equal(read.applies, 1)
    assert.deepEqual(read.blocks.map((b) => b.id), ['hazard-apply-hand-1', 'hazard-play-button', 'hazard-trash'])
    assert.deepEqual(read.blocks[0].box, apply)
    assert.deepEqual(read.covered, ['hazard-apply-hand-1'])
    assert.ok(fitProblems(read, viewport).some((p) => p.includes('hazard-apply-hand-1 overlaps hazard-play-button')))
})

test('readBoard reports no covered APPLY when the APPLY itself is what a finger would hit', async () => {
    const elements = [['hazard-apply-hand-1', box(20, 600, 100, 40)], ['hazard-play-button', box(200, 600, 100, 40)]]
    const page = boardPage(elements, (made) => made[0])
    const read = await readBoard(page)
    assert.deepEqual(read.covered, [])
    assert.equal(read.applies, 1)
})
