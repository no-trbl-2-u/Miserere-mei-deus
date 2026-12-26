// Which of a foe's painted cells a browser walk saw on screen.
//
//   import { foeCellProblem, newFoeCells, watchFoeCells, takeFoeCells, waitForFoeRow } from './foe-cells.mjs'
//
// A frame set is 24 cells in three rows of eight: at rest, struck, acting. All 24
// stay mounted and the current one is the only opaque layer, so "is it in the DOM"
// proves nothing. The watch reads each cell's opacity, multiplied up through its
// ancestors, on every animation frame, and keeps the ones over a half.

export const CELLS_PER_ROW = 8
export const REST_ROW = 0
export const STRUCK_ROW = 1
export const ACT_ROW = 2

/** Turns ended without the foe seen acting before that counts as a fault: a stunned foe may miss one. */
export const ENDS_TO_ACT = 3

/** The row a cell sits in. */
export const rowOf = (cell) => Math.floor(cell / CELLS_PER_ROW)

/** What one fight's watch has seen so far. `still` is a foe with no frame set, which has no cells to judge. */
export const newFoeCells = () => ({ still: false, rest: [], early: [], hits: 0, struck: false, ends: 0, acted: false })

/**
 * What is wrong with a fight's cells, in words, or null.
 * `rest` holds the cells seen before anything was played, `early` those seen
 * from then to the first END.
 */
export function foeCellProblem(seen) {
    const stray = seen.rest.filter((c) => rowOf(c) !== REST_ROW)
    if (stray.length) return `the foe at rest showed cells ${stray.join(', ')}, past its resting row`
    if (new Set(seen.rest).size < 2) return `the foe at rest held still (cells seen: ${seen.rest.join(', ') || 'none'})`
    const early = [...new Set(seen.early)].filter((c) => rowOf(c) === ACT_ROW)
    if (early.length) return `the foe showed its acting cells ${early.join(', ')} before the first turn ended`
    if (seen.hits > 0 && !seen.struck) return `the foe lost VITAE to ${seen.hits} card(s) and never showed a struck cell`
    if (seen.ends >= ENDS_TO_ACT && !seen.acted) return `${seen.ends} turns ended and the foe never showed an acting cell`
    return null
}

/** Starts the watch in the page. Safe to call again. */
export async function watchFoeCells(page) {
    await page.evaluate((count) => {
        if (globalThis.__AXM_FOE_CELLS__) return
        const seen = new Set()
        globalThis.__AXM_FOE_CELLS__ = seen
        const look = () => {
            const box = document.querySelector('[data-testid="combat-enemy-frames"]')
            if (box) {
                let above = 1
                for (let n = box; n && above > 0.5; n = n.parentElement) above *= Number(getComputedStyle(n).opacity)
                if (above > 0.5) {
                    [...box.children].slice(0, count).forEach((cell, i) => {
                        if (above * Number(getComputedStyle(cell).opacity) > 0.5) seen.add(i)
                    })
                }
            }
            requestAnimationFrame(look)
        }
        requestAnimationFrame(look)
    }, CELLS_PER_ROW * 3)
}

/** The cells seen since the last take, in order; empties the watch. */
export async function takeFoeCells(page) {
    return page.evaluate(() => {
        const seen = globalThis.__AXM_FOE_CELLS__
        const cells = [...(seen ?? [])].sort((a, b) => a - b)
        seen?.clear()
        return cells
    })
}

/** Whether a cell of `row` shows within `timeout` ms. Leaves the watch as it is. */
export async function waitForFoeRow(page, row, timeout) {
    return page.waitForFunction(
        ([from, to]) => [...(globalThis.__AXM_FOE_CELLS__ ?? [])].some((c) => c >= from && c < to),
        [row * CELLS_PER_ROW, (row + 1) * CELLS_PER_ROW],
        { timeout },
    ).then(() => true, () => false)
}
