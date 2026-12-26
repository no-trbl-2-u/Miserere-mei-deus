// scripts/foot-fit.test.mjs
//
// The look `fixture-e2e.mjs` takes at a screen's finishing buttons, judged on
// made-up measurements. No browser, disk or network.

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { footFits, footProblem } from './foot-fit.mjs'

const button = (over) => ({ top: 664, bottom: 720, left: 12, right: 175, open: true, ...over })
const foot = (over, box) => ({
    width: 360, height: 740, scroll: { top: 0, bottom: 652, hidden: 300 }, buttons: { take: button(box) }, ...over,
})

test('a button below the page, whole on the screen and uncovered, is sound', () => {
    assert.equal(footProblem(foot({})), null)
    assert.equal(footProblem(foot({}, { top: 652, bottom: 740 })), null)
})

test('a button off the screen, over the page, covered, empty or missing is named', () => {
    assert.match(footProblem(foot({}, { top: 700, bottom: 756 })), /take runs from 700 to 756 on a screen 740 high/)
    assert.match(footProblem(foot({}, { right: 372 })), /off the side/)
    assert.match(footProblem(foot({}, { top: 640, bottom: 696 })), /take lies 12 px over the page/)
    assert.match(footProblem(foot({}, { open: false })), /something covers take/)
    assert.match(footProblem(foot({}, { bottom: 664 })), /no size/)
    assert.match(footProblem(foot({ buttons: { take: null } })), /take is missing/)
    assert.match(footProblem(foot({ scroll: null })), /page above the foot is missing/)
})

/** A page whose foot is `boxes[width]`. */
function footPage(boxes) {
    let size = { width: 390, height: 844 }
    return {
        viewportSize: () => size,
        setViewportSize: async (next) => { size = next },
        evaluate: async (_fn, arg) => ({ ...foot({}, boxes[size.width]), ...size, asked: arg }),
    }
}
const tools = () => {
    const lines = []
    return { lines, sleep: async () => {}, log: (l) => lines.push(l), fail: (m) => { throw new Error(m) } }
}

test('both phone sizes are measured, at the page top and end, and the page gets its own size back', async () => {
    const t = tools()
    const page = footPage({ 360: {}, 390: { top: 768, bottom: 824 } })
    await footFits(page, 'the card pick', 'scroll', ['take'], t)
    assert.deepEqual(t.lines.map((l) => l.split(':')[0]), [
        'the card pick at 360x740, page at its top', 'the card pick at 360x740, page at its end',
        'the card pick at 390x844, page at its top', 'the card pick at 390x844, page at its end',
    ])
    assert.deepEqual(page.viewportSize(), { width: 390, height: 844 })
})

test('a bad foot at one size fails with the screen and the size', async () => {
    const page = footPage({ 360: { top: 720, bottom: 776 }, 390: {} })
    await assert.rejects(footFits(page, 'the card pick', 'scroll', ['take'], tools()), /the card pick at 360x740, page at its top: take runs from 720 to 776/)
})
