// scripts/lib/levelup-fit.mjs
//
// Do the Character page and its level-up sheet fit a phone, in a real browser?
// Reads the boxes the browser drew and names what is cut, what is under the
// minimum size, what scrolls and what moved, and counts a stat icon's drawn
// pixels. Driven by `scripts/levelup-fit-e2e.mjs`.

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

/** What the Character page shows whole with a point waiting and no effect, by test id. */
export const ALTARPIECE_PLACES = [
    'self-arch', 'self-level', 'self-identity', 'self-vitae',
    ...['heart', 'body', 'mind'].map((s) => `self-base-arch-${s}`),
    'ascend-bar',
]

/** The three stat icons, by test id. */
export const STAT_GLYPHS = ['heart', 'body', 'mind'].map((s) => `self-base-arch-${s}-glyph`)

/** The least share of an icon's box that is bright when the icon is drawn. */
export const LEAST_GLYPH_SHARE = 0.03

/**
 * What is wrong with the Character page; an empty list is a fit.
 *
 * @param {{ page: DOMRect | null, places: Record<string, DOMRect | null>, scrollers: string[], glyphs: Record<string, number> }} seen
 *   the page's box, each place's, what scrolls in it, and each stat icon's bright share.
 * @returns {string[]} one line per problem.
 */
export function altarpieceProblems(seen) {
    if (!seen.page) return ['the Character page is not drawn']
    const problems = []
    for (const id of ALTARPIECE_PLACES) {
        const box = seen.places[id]
        if (!box || box.width === 0 || box.height === 0) problems.push(`${id} is not drawn`)
        else if (!inside(box, seen.page)) problems.push(`${id} is cut by the page`)
    }
    for (const id of STAT_GLYPHS) {
        const share = seen.glyphs[id] ?? 0
        if (share < LEAST_GLYPH_SHARE) problems.push(`${id} is not in the picture (${(share * 100).toFixed(1)}% bright)`)
    }
    for (const s of seen.scrollers) problems.push(`${s} scrolls`)
    return problems
}

/** The share of a picture's pixels brighter than the panel behind an icon. */
export function brightShare({ data, width, height }) {
    let bright = 0
    for (let i = 0; i < width * height; i += 1) {
        const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]
        if (0.2126 * r + 0.7152 * g + 0.0722 * b > 120) bright += 1
    }
    return bright / (width * height)
}

/** Reads the boxes `altarpieceProblems` checks, in the page. */
export function readAltarpiece(page, places = ALTARPIECE_PLACES) {
    return page.evaluate((ids) => {
        const visible = (id) => [...document.querySelectorAll(`[data-testid="${id}"]`)]
            .find((el) => el.getBoundingClientRect().width > 0) ?? null
        const rect = (el) => {
            if (!el) return null
            const { x, y, width, height } = el.getBoundingClientRect()
            return { x, y, width, height }
        }
        const root = visible('self-page')
        const scrolls = (el) => {
            const { overflowY } = getComputedStyle(el)
            return (overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1
        }
        const scrollers = root
            ? [...root.querySelectorAll('*')].filter(scrolls).map((el) => el.getAttribute('data-testid') ?? 'the Character page')
            : []
        return { page: rect(root), places: Object.fromEntries(ids.map((id) => [id, rect(visible(id))])), scrollers }
    }, places)
}
