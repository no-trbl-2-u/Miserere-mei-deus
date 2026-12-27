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

/**
 * What is wrong with the travel panel at a boss's door; an empty list is a
 * fit. The place, the warning and both buttons must be whole on screen, none
 * over another.
 */
export function doorFitProblems(seen, viewport) {
    const screen = { x: 0, y: 0, ...viewport }
    const parts = Object.entries(seen.door)
    const missing = parts.filter(([, box]) => !box || box.width === 0 || box.height === 0).map(([id]) => `the ${id} is not drawn`)
    if (missing.length > 0) return missing
    const problems = parts.filter(([, box]) => !inside(box, screen)).map(([id]) => `the ${id} is cut by the screen`)
    for (const id of ['warning', 'back', 'travel']) if (!inside(seen.door[id], seen.door.panel)) problems.push(`the ${id} runs out of the panel`)
    for (const id of ['back', 'travel']) if (overlaps(seen.door.warning, seen.door[id])) problems.push(`the warning runs under ${id}`)
    if (overlaps(seen.door.back, seen.door.travel)) problems.push('the buttons overlap')
    if (seen.top && overlaps(seen.door.panel, seen.top)) problems.push('the panel covers the status card')
    if (seen.pageScrolls) problems.push('the page scrolls')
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
        const warning = all('node-confirm-warning')[0] ?? null
        // The written lines' own extent: nothing clips the warning, so what it could do is run over a neighbour.
        const written = (el) => {
            if (!el) return null
            const r = document.createRange()
            r.selectNodeContents(el)
            return rect(r)
        }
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
            door: {
                panel: box('node-confirm-panel'),
                warning: written(warning),
                back: box('node-confirm-cancel'),
                travel: box('node-confirm-go'),
            },
            lamps: all('way-lamp').map(rect),
            goal: box('way-goal'),
            pageScrolls: (document.scrollingElement?.scrollHeight ?? 0) > window.innerHeight + 1,
        }
    })
}
