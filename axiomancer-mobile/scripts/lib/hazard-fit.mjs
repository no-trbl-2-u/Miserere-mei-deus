// scripts/lib/hazard-fit.mjs
//
// Does the two-column hazard screen fit a phone, in a real browser? Reads the
// boxes the browser drew for `/devart/roads?hand=<id>` and names what is cut,
// what overlaps and which card name does not sit whole on one line. Driven by
// `scripts/hazard-e2e.mjs`.

/** The gallery's openings: the seven Breakwater hazards, then every card a puzzle can deal. */
export const HAND_IDS = ['bw-h4', 'bw-m2', 'bw-p1', 'bw-m4', 'bw-t5', 'bw-l2', 'bw-d4', 'every-card']

/** The two phones the design names. */
export const HAND_VIEWPORTS = [{ width: 360, height: 740 }, { width: 390, height: 844 }]

/** Rounding slack, in CSS pixels. */
const SLACK = 1

const inside = (a, b) =>
    a.x >= b.x - SLACK && a.y >= b.y - SLACK && a.x + a.width <= b.x + b.width + SLACK && a.y + a.height <= b.y + b.height + SLACK
const apart = (a, b) =>
    a.x + a.width <= b.x + SLACK || b.x + b.width <= a.x + SLACK || a.y + a.height <= b.y + SLACK || b.y + b.height <= a.y + SLACK

/**
 * What is wrong with one screen; an empty list is a fit.
 *
 * @param {{ blocks: { id: string, box: DOMRect, inner?: DOMRect[], group?: string }[], names: { id: string, text: string, lines: number, clipped: boolean, box: DOMRect, card: DOMRect }[] }} seen the boxes read off the page.
 * @param {{ width: number, height: number }} viewport the screen.
 * @returns {string[]} one line per problem.
 */
export function fitProblems({ blocks, names }, viewport) {
    const screen = { x: 0, y: 0, ...viewport }
    const problems = []
    for (const b of blocks) {
        if (b.box.width === 0 || b.box.height === 0) problems.push(`${b.id} is not drawn`)
        if (!inside(b.box, screen)) problems.push(`${b.id} is cut by the screen`)
        if ((b.inner ?? []).some((i) => !inside(i, b.box))) problems.push(`${b.id} spills out of itself`)
    }
    blocks.forEach((a, i) => blocks.slice(i + 1).forEach((b) => {
        if (!apart(a.box, b.box)) problems.push(`${a.id} overlaps ${b.id}`)
    }))
    for (const n of names) {
        if (n.clipped || n.lines !== 1 || !inside(n.box, n.card)) problems.push(`the name "${n.text}" does not sit whole on one line`)
    }
    return problems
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
        const cards = all('[data-testid^="hazard-hand-c"]')
        const drawn = (card) => [...card.querySelectorAll('svg, [dir="auto"]')].map(rect).filter((r) => r.width > 0)
        const alone = ['hazard-play-button', 'hazard-puzzle-clock', 'hazard-hand-place', 'hazard-hand-pile', 'hazard-road-figure']
        return {
            blocks: [
                ...cards.map((c) => ({ id: id(c), box: rect(c), inner: drawn(c) })),
                ...all('[data-testid^="hazard-die-d"], [data-testid^="hazard-road-count-"]').map((el) => ({ id: id(el), box: rect(el) })),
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
