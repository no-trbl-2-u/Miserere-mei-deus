// Whether a screen's finishing buttons stand whole at its foot, measured in a real browser.
//
//   import { FOOT_SIZES, footFits, footProblem } from './foot-fit.mjs'
//
// The page scrolls above the buttons, so they are in view before and after it scrolls, and nothing covers them.

/** The two phone sizes a foot is checked at. */
export const FOOT_SIZES = [{ width: 360, height: 740 }, { width: 390, height: 844 }]

/** What is wrong with one measured foot, in words, or null. Boxes are `{ top, bottom, left, right, open }` in page pixels; `open` says nothing lies over the button's middle. */
export function footProblem({ width, height, scroll, buttons }) {
    if (!scroll) return 'the page above the foot is missing'
    for (const [id, box] of Object.entries(buttons)) {
        if (!box) return `${id} is missing`
        if (box.bottom <= box.top || box.right <= box.left) return `${id} has no size`
        if (box.top < 0 || box.bottom > height) return `${id} runs from ${Math.round(box.top)} to ${Math.round(box.bottom)} on a screen ${height} high`
        if (box.left < 0 || box.right > width) return `${id} runs off the side of the screen`
        if (box.top < scroll.bottom) return `${id} lies ${Math.round(scroll.bottom - box.top)} px over the page above it`
        if (!box.open) return `something covers ${id}`
    }
    return null
}

/** The foot's boxes at the page's current size, with the page above it scrolled to `at` ('top' or 'end'). */
export async function measureFoot(page, scrollId, buttonIds, at) {
    return page.evaluate(({ scrollId: sid, ids, end }) => {
        const find = (id) => document.querySelector(`[data-testid="${id}"]`)
        const scroll = find(sid)
        if (scroll) scroll.scrollTop = end ? scroll.scrollHeight : 0
        const box = (el) => {
            const { top, bottom, left, right } = el.getBoundingClientRect()
            return { top, bottom, left, right }
        }
        const button = (el) => {
            const b = box(el)
            const over = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2)
            return { ...b, open: !!over && el.contains(over) }
        }
        return {
            width: window.innerWidth,
            height: window.innerHeight,
            scroll: scroll ? { ...box(scroll), hidden: scroll.scrollHeight - scroll.clientHeight } : null,
            buttons: Object.fromEntries(ids.map((id) => [id, find(id) ? button(find(id)) : null])),
        }
    }, { scrollId, ids: buttonIds, end: at === 'end' })
}

/** Checks a foot at each phone size, with the page at its top and at its end, and fails on a bad one. */
export async function footFits(page, what, scrollId, buttonIds, { sleep, fail, log }) {
    const own = page.viewportSize()
    for (const size of FOOT_SIZES) {
        await page.setViewportSize(size)
        await sleep(300)
        for (const at of ['top', 'end']) {
            const foot = await measureFoot(page, scrollId, buttonIds, at)
            const where = `${what} at ${size.width}x${size.height}, page at its ${at}`
            const problem = footProblem(foot)
            if (problem) fail(`${where}: ${problem}`)
            log(`${where}: ${buttonIds.length} button(s) whole at the foot, ${Math.round(foot.scroll.hidden)} px of page to scroll`)
        }
    }
    await page.setViewportSize(own)
    await sleep(300)
}
