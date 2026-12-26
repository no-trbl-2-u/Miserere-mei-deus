// scripts/combat-round-looks.test.mjs
//
// The two looks `combat-round-e2e.mjs` takes at a live fight (the foe's cells, the boss's title card), judged
// on made-up measurements. No browser, disk or network.

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { ENDS_TO_ACT, foeCellProblem, newFoeCells } from './foe-cells.mjs'
import { LEAST_FIGURE, bossCardFits, bossCardProblem } from './boss-card-fit.mjs'

const fight = (over) => ({ ...newFoeCells(), rest: [0, 1, 2, 3], ...over })

test('a foe that rests on its first row, flinches when hit and acts when the turn ends is sound', () => {
    assert.equal(foeCellProblem(fight({ early: [4, 5, 8, 9], hits: 1, struck: true, ends: 5, acted: true })), null)
    assert.equal(foeCellProblem(fight({})), null)
})

test('a resting foe that shows a struck or acting cell, or holds one cell, is named', () => {
    assert.match(foeCellProblem(fight({ rest: [0, 7, 8] })), /at rest showed cells 8,/)
    assert.match(foeCellProblem(fight({ rest: [6, 7, 23] })), /at rest showed cells 23,/)
    assert.match(foeCellProblem(fight({ rest: [3] })), /held still \(cells seen: 3\)/)
    assert.match(foeCellProblem(fight({ rest: [] })), /held still \(cells seen: none\)/)
})

test('an acting cell before the first turn ends is named, a struck one is not', () => {
    assert.match(foeCellProblem(fight({ early: [2, 16] })), /acting cells 16 before/)
    assert.equal(foeCellProblem(fight({ early: [2, 15] })), null)
})

test('a hit with no struck cell, and turns with no acting cell, are named', () => {
    assert.match(foeCellProblem(fight({ hits: 2 })), /lost VITAE to 2 card\(s\)/)
    assert.equal(foeCellProblem(fight({ ends: ENDS_TO_ACT - 1 })), null)
    assert.match(foeCellProblem(fight({ ends: ENDS_TO_ACT })), /never showed an acting cell/)
})

const card = (over) => ({
    height: 740, figure: { top: 260, bottom: 640 }, hint: { top: 650, bottom: 694 }, foot: { top: 704, bottom: 710 }, ...over,
})

test('a hint below the figure, on the screen, is sound', () => {
    assert.equal(bossCardProblem(card({})), null)
    assert.equal(bossCardProblem(card({ hint: { top: 640, bottom: 690 } })), null)
})

test('a hint over the figure, a card off the screen, a lost figure and a missing part are named', () => {
    assert.match(bossCardProblem(card({ hint: { top: 628, bottom: 680 } })), /12 px above the foot of the figure/)
    assert.match(bossCardProblem(card({ foot: { top: 738, bottom: 744 } })), /4 px past the foot of the screen/)
    assert.match(bossCardProblem(card({ foot: { top: 690, bottom: 696 } })), /through the hint/)
    assert.match(bossCardProblem(card({ figure: { top: 640 - LEAST_FIGURE + 1, bottom: 640 } })), /159 px left/)
    assert.match(bossCardProblem(card({ hint: { top: 650, bottom: 650 } })), /no height/)
    assert.match(bossCardProblem(card({ hint: null })), /missing/)
})

/** A page that holds one card, a set of boxes per width. */
function cardPage(boxes) {
    const sizes = []
    let size = { width: 390, height: 844 }
    return {
        sizes,
        viewportSize: () => size,
        setViewportSize: async (next) => { size = next; sizes.push(`${next.width}x${next.height}`) },
        getByTestId: () => ({ count: async () => (boxes ? 1 : 0) }),
        evaluate: async () => ({ height: size.height, ...boxes[size.width] }),
    }
}
const tools = () => {
    const lines = []
    return { lines, sleep: async () => {}, log: (l) => lines.push(l), fail: (m) => { throw new Error(m) } }
}

test('a boss card is measured at both phone sizes, and the page goes back to its own', async () => {
    const { height: _360, ...small } = card({})
    const page = cardPage({ 360: small, 390: { ...small, foot: { top: 800, bottom: 824 } } })
    const t = tools()
    assert.equal(await bossCardFits(page, 'bw-k2', t), true)
    assert.deepEqual(page.sizes, ['360x740', '390x844', '390x844'])
    assert.equal(t.lines.length, 2)
})

test('a hint over the figure at one size alone fails, naming the size', async () => {
    const { height: _360, ...small } = card({})
    const page = cardPage({ 360: small, 390: { ...small, hint: { top: 600, bottom: 650 } } })
    await assert.rejects(bossCardFits(page, 'bw-k2', tools()), /bw-k2: the boss's title card at 390x844: the hint starts 40 px above/)
})

test('a fight with no boss card is passed over', async () => {
    const page = cardPage(null)
    assert.equal(await bossCardFits(page, 'bw-3', tools()), false)
    assert.deepEqual(page.sizes, [])
})
