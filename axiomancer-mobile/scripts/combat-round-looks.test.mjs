// scripts/combat-round-looks.test.mjs
//
// The two looks `combat-round-e2e.mjs` takes at a live fight (the foe's cells, the boss's title card), judged
// on made-up measurements. No browser, disk or network.

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { ACT_ROW, ENDS_TO_ACT, foeCellProblem, newFoeCells, takeFoeCells, waitForFoeRow, watchFoeCells } from './foe-cells.mjs'
import { LEAST_FIGURE, bossCardFits, bossCardProblem, measureBossCard } from './boss-card-fit.mjs'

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

/** Runs a page function against stand-in globals, as the browser's `evaluate` would. */
const inPage = (globals) => ({
    async evaluate(fn, arg) {
        const before = Object.fromEntries(Object.keys(globals).map((k) => [k, globalThis[k]]))
        Object.assign(globalThis, globals)
        try { return fn(arg) } finally { Object.assign(globalThis, before) }
    },
})

test('measureBossCard reads the top and bottom of the figure, the hint and the foot rules, and the window height', async () => {
    const rects = {
        'combat-reveal-frame-boss': { top: 10, bottom: 300 },
        'combat-reveal-boss-hint': { top: 310, bottom: 350 },
        'combat-reveal-boss-rules-foot': { top: 360, bottom: 380 },
    }
    const document = {
        querySelector: (selector) => {
            const id = selector.match(/data-testid="(.*)"/)?.[1]
            return rects[id] ? { getBoundingClientRect: () => ({ ...rects[id], left: 0, right: 5 }) } : null
        },
    }
    const read = await measureBossCard(inPage({ document, window: { innerHeight: 740 } }))
    assert.deepEqual(read, { height: 740, figure: rects['combat-reveal-frame-boss'], hint: rects['combat-reveal-boss-hint'], foot: rects['combat-reveal-boss-rules-foot'] })
    assert.equal(bossCardProblem(read), null)
    const without = await measureBossCard(inPage({ document: { querySelector: () => null }, window: { innerHeight: 740 } }))
    assert.equal(without.hint, null)
    assert.match(bossCardProblem(without), /missing/)
})

/**
 * A frame set of 24 cells with the given opacities, under `ancestors` opacities (nearest first), and a frame
 * loop the test steps by hand.
 */
function frameSet(cellOpacity, ancestors = [1]) {
    const style = new Map()
    const root = { parentElement: null }
    let parent = root
    const chain = []
    for (const o of [...ancestors].reverse()) { const n = { parentElement: parent }; style.set(n, o); chain.push(n); parent = n }
    const box = { parentElement: parent, children: cellOpacity.map(() => ({})) }
    box.children.forEach((c, i) => style.set(c, cellOpacity[i]))
    style.set(box, 1)
    style.set(root, 1)
    const frames = []
    const globals = {
        document: { querySelector: (s) => (s.includes('combat-enemy-frames') ? box : null) },
        getComputedStyle: (n) => ({ opacity: String(style.get(n) ?? 1) }),
        requestAnimationFrame: (fn) => { frames.push(fn) },
    }
    // The watch lives past `evaluate`, so these stay installed until `done`.
    const keys = Object.keys(globals)
    const page = { evaluate: async (fn, arg) => fn(arg) }
    Object.assign(globalThis, globals)
    return {
        page,
        step: () => { frames.splice(0).forEach((fn) => fn()) },
        done: () => { keys.forEach((k) => delete globalThis[k]); delete globalThis.__AXM_FOE_CELLS__ },
    }
}
const cells = (...on) => Array.from({ length: 24 }, (_, i) => (on.includes(i) ? 1 : 0))

test('the foe watch keeps the cells over half opaque, takes them in order, and empties itself', async () => {
    const { page, step, done } = frameSet(cells(9, 2))
    await watchFoeCells(page)
    step()
    try {
        assert.deepEqual(await takeFoeCells(page), [2, 9])
        assert.deepEqual(await takeFoeCells(page), [])
    } finally { done() }
})

test('a cell under a faded ancestor is not counted, and a second watch call changes nothing', async () => {
    const { page, step, done } = frameSet(cells(4), [0.3])
    await watchFoeCells(page)
    await watchFoeCells(page)
    step()
    try {
        assert.deepEqual(await takeFoeCells(page), [])
    } finally { done() }
    const clear = frameSet(cells(4), [1])
    await watchFoeCells(clear.page)
    clear.step()
    try {
        assert.deepEqual(await takeFoeCells(clear.page), [4])
    } finally { clear.done() }
})

test('waitForFoeRow asks for a cell in the row it is given and answers true or false', async () => {
    const calls = []
    const holds = (seen) => ({
        waitForFunction: async (fn, arg, options) => {
            calls.push({ arg, options })
            globalThis.__AXM_FOE_CELLS__ = new Set(seen)
            try { if (!fn(arg)) throw new Error('timeout') } finally { delete globalThis.__AXM_FOE_CELLS__ }
        },
    })
    assert.equal(await waitForFoeRow(holds([17]), ACT_ROW, 3000), true)
    assert.equal(await waitForFoeRow(holds([3, 9]), ACT_ROW, 3000), false)
    assert.deepEqual(calls[0], { arg: [16, 24], options: { timeout: 3000 } })
})
