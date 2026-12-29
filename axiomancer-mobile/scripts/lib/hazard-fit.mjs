// scripts/lib/hazard-fit.mjs
//
// Does the two-column hazard screen fit a phone, in a real browser? Reads the
// boxes the browser drew for `/devart/roads?hand=<id>` and names what is cut,
// what overlaps and which card name does not sit whole on one line. Driven by
// `scripts/hazard-e2e.mjs`.

/** The gallery's openings: the seven Breakwater hazards, then every card a puzzle can deal, then a dozen cards and one more with ten dice. */
export const HAND_IDS = ['bw-h4', 'bw-m2', 'bw-p1', 'bw-m4', 'bw-t5', 'bw-l2', 'bw-d4', 'every-card', 'crowd', 'crowd-13']

/** Whether an opening's cards may, or must, scroll: never a written hazard, and at 390 by 844 not twelve cards but thirteen. */
export function scrollRule(id, viewport) {
    if (id.startsWith('bw-')) return 'never'
    if (viewport.height < 844) return 'may'
    return id === 'crowd-13' ? 'must' : 'never'
}

/** The two phones the design names, a short phone, and a short desktop window. */
export const HAND_VIEWPORTS = [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 375, height: 667 }, { width: 1280, height: 720 }]

/** The dealt board's phones: the same two, and the small one less its status bar and home bar. */
export const BOARD_VIEWPORTS = [...HAND_VIEWPORTS, { width: 360, height: 692 }]

/** Rounding slack, in CSS pixels. */
const SLACK = 1

const inside = (a, b) =>
    a.x >= b.x - SLACK && a.y >= b.y - SLACK && a.x + a.width <= b.x + b.width + SLACK && a.y + a.height <= b.y + b.height + SLACK
const apart = (a, b) =>
    a.x + a.width <= b.x + SLACK || b.x + b.width <= a.x + SLACK || a.y + a.height <= b.y + SLACK || b.y + b.height <= a.y + SLACK

/** What of `a` shows through `b`; none of it showing leaves a flat box on b's near edge. */
const clip = (a, b) => {
    const within = (y) => Math.min(b.y + b.height, Math.max(b.y, y))
    const y = within(a.y)
    return { ...a, y, height: within(a.y + a.height) - y }
}

/**
 * What is wrong with one screen; an empty list is a fit.
 *
 * @param {{ blocks: { id: string, box: DOMRect, inner?: DOMRect[], inList?: boolean }[], list?: DOMRect | null, names: { id: string, text: string, lines: number, clipped: boolean, box: DOMRect, card: DOMRect }[] }} seen the boxes read off the page.
 *   `list` is the box the cards scroll in, when they do; a card out of it is out of the picture.
 * @param {{ width: number, height: number }} viewport the screen.
 * @param {'never' | 'may' | 'must'} scroll whether the cards may scroll.
 * @returns {string[]} one line per problem.
 */
export function fitProblems({ blocks, names, list = null }, viewport, scroll = 'never') {
    const screen = { x: 0, y: 0, ...viewport }
    const problems = []
    if (list && scroll === 'never') problems.push('the cards scroll')
    if (!list && scroll === 'must') problems.push('the cards do not scroll')
    const shown = (b) => (b.inList && list ? clip(b.box, list) : b.box)
    for (const b of blocks) {
        if (b.box.width === 0 || b.box.height === 0) problems.push(`${b.id} is not drawn`)
        if (!inside(shown(b), screen)) problems.push(`${b.id} is cut by the screen`)
        if ((b.inner ?? []).some((i) => !inside(i, b.box))) problems.push(`${b.id} spills out of itself`)
    }
    blocks.forEach((a, i) => blocks.slice(i + 1).forEach((b) => {
        if (!apart(a.inList && b.inList ? a.box : shown(a), a.inList && b.inList ? b.box : shown(b))) problems.push(`${a.id} overlaps ${b.id}`)
    }))
    for (const n of names) {
        if (n.clipped || n.lines !== 1 || !inside(n.box, n.card)) problems.push(`the name "${n.text}" does not sit whole on one line`)
    }
    return problems
}

/**
 * Reads the dealt board (`HazardBoard`) for `fitProblems`: each staged card's
 * APPLY, the play area's hint, the PLAY disc and the bin. `covered` names an
 * APPLY that a finger on its middle would miss. With `scrolled`, for more
 * cards than the play area holds, each APPLY is scrolled to before the touch
 * and only the PLAY disc and the bin are boxed.
 */
export function readBoard(page, { scrolled = false } = {}) {
    return page.evaluate((scrolled) => {
        const rect = (el) => {
            const { x, y, width, height } = el.getBoundingClientRect()
            return { x, y, width, height }
        }
        const all = (selector) => [...document.querySelectorAll(selector)]
        const id = (el) => el.getAttribute('data-testid')
        const applies = all('[data-testid^="hazard-apply-"]')
        const hit = (el) => {
            if (scrolled) el.scrollIntoView({ block: 'nearest' })
            const { x, y, width, height } = rect(el)
            return el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
        }
        const inPlay = scrolled ? [] : [...applies, ...all('[data-testid="hazard-play-hint"]')]
        const boxed = [...inPlay, ...all('[data-testid="hazard-play-button"], [data-testid="hazard-trash"]')]
        const blocks = boxed.map((el) => ({ id: id(el), box: rect(el) }))
        const covered = applies.filter((el) => !hit(el)).map(id)
        if (scrolled) all('[data-testid="hazard-play-scroll"]').forEach((el) => { el.scrollTop = 0 })
        return { blocks, names: [], applies: applies.length, covered }
    }, scrolled)
}

/** Reads the boxes `fitProblems` checks, in the page. */
export function readHand(page) {
    return page.evaluate(() => {
        const rect = (el) => {
            const { x, y, width, height } = el.getBoundingClientRect()
            return { x, y, width, height }
        }
        const all = (selector) => [...document.querySelectorAll(selector)]
        const id = (el) => el.getAttribute('data-testid')
        const cards = all('[data-testid^="hazard-hand-c"]:not([data-testid="hazard-hand-cards"])')
        const list = document.querySelector('[data-testid="hazard-hand-cards"]')
        const drawn = (card) => [...card.querySelectorAll('svg, [dir="auto"]')].map(rect).filter((r) => r.width > 0)
        const alone = ['hazard-play-button', 'hazard-puzzle-clock', 'hazard-hand-place', 'hazard-road-figure']
        return {
            list: list.scrollHeight > list.clientHeight + 1 ? rect(list) : null,
            blocks: [
                ...cards.map((c) => ({ id: id(c), box: rect(c), inner: drawn(c), inList: true })),
                ...all('[data-testid^="hazard-die-d"], [data-testid^="hazard-post-count-"], [data-testid^="hazard-road-count-"]').map((el) => ({ id: id(el), box: rect(el) })),
                ...all('[data-testid="hazard-hand-pile"]').map((el) => ({ id: id(el), box: rect(el), inList: true })),
                ...alone.flatMap((t) => all(`[data-testid="${t}"]`)).map((el) => ({ id: id(el), box: rect(el) })),
            ],
            names: all('[data-testid^="hazard-hand-name-"]').map((el) => {
                const range = document.createRange()
                range.selectNodeContents(el)
                const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.y))).size
                return { id: id(el), text: el.textContent, lines, clipped: el.scrollWidth > el.clientWidth + 1, box: rect(el), card: rect(el.closest('[data-testid^="hazard-hand-c"]')) }
            }),
        }
    })
}
