// scripts/lib/map-fit.mjs
//
// Do the map's overlays fit a phone, in a real browser? Reads the boxes the
// browser drew over the map and names what is cut, what covers what, and which
// lamp stands outside the free part of the map. Driven by
// `scripts/map-fit-e2e.mjs`.

/** The two phones the design names. */
export const MAP_VIEWPORTS = [{ width: 390, height: 844 }, { width: 360, height: 740 }]

/** Rounding slack, in CSS pixels. */
const SLACK = 1

/** Whether `a` lies inside `b`. */
export const inside = (a, b) =>
    a.x >= b.x - SLACK && a.y >= b.y - SLACK && a.x + a.width <= b.x + b.width + SLACK && a.y + a.height <= b.y + b.height + SLACK

/** Whether `a` and `b` share more than a hair. */
export const overlaps = (a, b) =>
    a.x + a.width > b.x + SLACK && b.x + b.width > a.x + SLACK && a.y + a.height > b.y + SLACK && b.y + b.height > a.y + SLACK

const centre = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })

/**
 * The part of the map nothing covers: under the status card, over the foot.
 *
 * @param {{ top: DOMRect | null, foot: DOMRect }} seen the two cards' boxes.
 * @param {{ width: number, height: number }} viewport the screen.
 */
export function freePart(seen, viewport) {
    const top = seen.top ? seen.top.y + seen.top.height : 0
    return { x: 0, y: top, width: viewport.width, height: seen.foot.y - top }
}

/**
 * What is wrong with the quest card and its eye; an empty list is a fit.
 *
 * @param {object} seen the boxes read by `readErrand`.
 * @param {{ width: number, height: number }} viewport the screen.
 * @returns {string[]} one line per problem.
 */
export function errandFitProblems(seen, viewport) {
    const screen = { x: 0, y: 0, ...viewport }
    const problems = []
    for (const id of ['eye', 'recentre', 'card', 'objective', 'foot']) {
        if (!seen[id] || seen[id].width === 0 || seen[id].height === 0) problems.push(`the ${id} is not drawn`)
    }
    if (problems.length > 0) return problems
    for (const id of ['eye', 'recentre', 'card', 'objective']) if (!inside(seen[id], screen)) problems.push(`the ${id} is cut by the screen`)
    if (seen.objectiveCut) problems.push('the objective is cut short')
    if (seen.objectiveLines > 2) problems.push(`the objective runs ${seen.objectiveLines} lines`)
    if (overlaps(seen.eye, seen.recentre)) problems.push('the eye covers the recentre button')
    if (overlaps(seen.recentre, seen.card)) problems.push('the recentre button covers the quest card')
    if (overlaps(seen.eye, seen.objective)) problems.push('the eye covers the objective')
    if (seen.count && overlaps(seen.eye, seen.count)) problems.push('the eye covers the count')
    if (seen.pageScrolls) problems.push('the page scrolls')
    return problems
}

/**
 * What is wrong with the lit way; an empty list is a fit. Every lamp and the
 * goal must stand in the free part of the map.
 */
export function litWayProblems(seen, viewport) {
    if (!seen.foot) return ['the foot is not drawn']
    if (seen.lamps.length === 0) return ['no lamp burns']
    if (!seen.goal) return ['the goal is not marked']
    const free = freePart(seen, viewport)
    const out = (box) => !inside({ ...centre(box), width: 0, height: 0 }, free)
    const lost = seen.lamps.filter(out).length
    const problems = []
    if (lost > 0) problems.push(`${lost} of ${seen.lamps.length} lamps stand outside the free part of the map`)
    if (seen.description) problems.push('the map\'s description covers the lamps')
    if (out(seen.goal)) problems.push('the goal stands outside the free part of the map')
    return problems
}

/** Reads what the checks above need, in the page. */
export function readMap(page) {
    return page.evaluate(() => {
        const all = (id) => [...document.querySelectorAll(`[data-testid="${id}"]`)].filter((el) => el.getBoundingClientRect().width > 0)
        const rect = (el) => {
            if (!el) return null
            const { x, y, width, height } = el.getBoundingClientRect()
            return { x, y, width, height }
        }
        // The web stack can keep a hidden copy of a screen; take the drawn one.
        const box = (id) => rect(all(id)[0])
        const objective = all('quest-tracker-objective')[0] ?? null
        const range = document.createRange()
        if (objective) range.selectNodeContents(objective)
        const tops = objective ? new Set([...range.getClientRects()].map((r) => Math.round(r.top))) : new Set()
        return {
            eye: box('errand-eye'),
            recentre: box('map-recenter'),
            card: box('quest-tracker'),
            count: box('quest-tracker-count'),
            top: box('wilds-top-card'),
            foot: box('wilds-foot'),
            description: box('map-description'),
            objective: rect(objective),
            objectiveCut: objective ? objective.scrollHeight > objective.clientHeight + 1 || objective.scrollWidth > objective.clientWidth + 1 : false,
            objectiveLines: tops.size,
            lamps: all('way-lamp').map(rect),
            goal: box('way-goal'),
            pageScrolls: (document.scrollingElement?.scrollHeight ?? 0) > window.innerHeight + 1,
        }
    })
}
