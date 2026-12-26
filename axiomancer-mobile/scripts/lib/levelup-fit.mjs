// scripts/lib/levelup-fit.mjs
//
// Does the level-up sheet fit a phone, in a real browser? Reads the boxes the
// browser drew for the sheet over the Character page and names what is cut,
// what is under the minimum size, what scrolls and what moved. Driven by
// `scripts/levelup-fit-e2e.mjs`.

/** The two phones the design names. */
export const LEVELUP_VIEWPORTS = [{ width: 390, height: 844 }, { width: 360, height: 740 }]

/** The controls that must be whole on screen, by test id. */
export const LEVELUP_CONTROLS = [
    'levelup-modal-commit',
    'levelup-modal-deliberate',
    ...['heart', 'body', 'mind'].flatMap((s) => [`levelup-modal-inc-${s}`, `levelup-modal-dec-${s}`]),
]

/** The least size of a plus or a minus, in CSS pixels. */
export const LEAST_CONTROL = { width: 44, height: 38 }

/** Rounding slack, in CSS pixels. */
const SLACK = 1

const inside = (a, b) =>
    a.x >= b.x - SLACK && a.y >= b.y - SLACK && a.x + a.width <= b.x + b.width + SLACK && a.y + a.height <= b.y + b.height + SLACK

/**
 * What is wrong with one look at the sheet; an empty list is a fit.
 *
 * @param {{ sheet: DOMRect | null, page: DOMRect | null, controls: Record<string, DOMRect | null>, scrollers: string[] }} seen
 *   the boxes read off the page: the sheet, the Character page under it, each
 *   control, and a label for every element in the sheet (or the document) that
 *   scrolls.
 * @param {{ width: number, height: number }} viewport the screen.
 * @param {Record<string, DOMRect | null> | null} [before] the controls at an earlier look; any that moved is named.
 * @returns {string[]} one line per problem.
 */
export function levelUpFitProblems(seen, viewport, before = null) {
    const screen = { x: 0, y: 0, ...viewport }
    const problems = []
    if (!seen.sheet) return ['the sheet is not drawn']
    if (seen.page && !inside(seen.page, seen.sheet)) problems.push('the sheet does not cover the whole page')
    for (const id of LEVELUP_CONTROLS) {
        const box = seen.controls[id]
        if (!box || box.width === 0 || box.height === 0) {
            problems.push(`${id} is not drawn`)
            continue
        }
        if (!inside(box, screen)) problems.push(`${id} is cut by the screen`)
        if (!inside(box, seen.sheet)) problems.push(`${id} is cut by the sheet`)
        if (/-(inc|dec)-/.test(id) && (box.width < LEAST_CONTROL.width - SLACK || box.height < LEAST_CONTROL.height - SLACK)) {
            problems.push(`${id} is ${Math.round(box.width)} by ${Math.round(box.height)}, under ${LEAST_CONTROL.width} by ${LEAST_CONTROL.height}`)
        }
        const was = before?.[id]
        if (was && (Math.abs(was.x - box.x) > SLACK || Math.abs(was.y - box.y) > SLACK)) problems.push(`${id} moved`)
    }
    for (const s of seen.scrollers) problems.push(`${s} scrolls`)
    return problems
}

/** Reads the boxes `levelUpFitProblems` checks, in the page. */
export function readLevelUp(page, controls = LEVELUP_CONTROLS) {
    return page.evaluate((ids) => {
        const rect = (el) => {
            if (!el) return null
            const { x, y, width, height } = el.getBoundingClientRect()
            return { x, y, width, height }
        }
        // The web stack can keep a hidden copy of a screen; take the drawn one.
        const visible = (id) => [...document.querySelectorAll(`[data-testid="${id}"]`)]
            .find((el) => el.getBoundingClientRect().width > 0) ?? null
        const sheet = visible('levelup-modal')
        const scrolls = (el) => {
            const { overflowY } = getComputedStyle(el)
            return (overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1
        }
        const scrollers = sheet
            ? [...sheet.querySelectorAll('*')].filter(scrolls).map((el) => el.getAttribute('data-testid') ?? el.tagName.toLowerCase())
            : []
        if (document.scrollingElement && document.scrollingElement.scrollHeight > window.innerHeight + 1) scrollers.push('the document')
        return {
            sheet: rect(sheet),
            page: rect(visible('self-page')),
            controls: Object.fromEntries(ids.map((id) => [id, rect(sheet?.querySelector(`[data-testid="${id}"]`) ?? null)])),
            scrollers,
        }
    }, controls)
}
