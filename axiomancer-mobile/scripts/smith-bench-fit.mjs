// Whether the smith's bench, his bill and the button fit a phone, measured in a real browser.
//
//   import { smithBenchFits, benchProblem } from './smith-bench-fit.mjs'
//
// Every face of the four dice, the bill's row and the button are whole on the screen
// at once, a finger wide, with nothing to scroll: on an empty bill, and on one with a
// line for each die the purse can pay for. Every work bought here is taken back.

/** The two phone sizes the bench is checked at. */
export const BENCH_SIZES = [{ width: 360, height: 740 }, { width: 390, height: 844 }]

const COLORS = ['heart', 'body', 'mind', 'wild']
const FACES = 24
/** The least side a finger needs. */
const FINGER = 44

const off = (box, { width, height }) => box.left < -0.5 || box.top < -0.5 || box.right > width + 0.5 || box.bottom > height + 0.5

/** What is wrong with one measured bench, in words, or null. Boxes are `{ top, bottom, left, right }` in page pixels. */
export function benchProblem({ width, height, faces, row, button, scrolls }) {
    if (!row || !button) return 'the bill or its button is missing'
    if (faces.length !== FACES) return `${faces.length} faces lie on the bench, not ${FACES}`
    const small = faces.find((f) => f.right - f.left < FINGER - 0.5 || f.bottom - f.top < FINGER - 0.5)
    if (small) return `a face is ${Math.round(small.right - small.left)} by ${Math.round(small.bottom - small.top)} px`
    if (faces.some((f) => off(f, { width, height }))) return 'a face is off the screen'
    const lowest = Math.max(...faces.map((f) => f.bottom))
    if (lowest > row.top + 0.5) return `the bill covers ${Math.round(lowest - row.top)} px of the lowest dice`
    if (row.bottom > button.top + 0.5) return 'the button covers the bill'
    if (off(row, { width, height }) || off(button, { width, height })) return 'the bill or its button is off the screen'
    if (scrolls > 1) return `the bench scrolls by ${Math.round(scrolls)} px`
    return null
}

/** The bench's boxes at the page's current size. */
export async function measureBench(page) {
    return page.evaluate(() => {
        const box = (el) => {
            if (!el) return null
            const { top, bottom, left, right } = el.getBoundingClientRect()
            return { top, bottom, left, right }
        }
        const byId = (id) => document.querySelector(`[data-testid="${id}"]`)
        const scroller = byId('blacksmith-scroll')
        return {
            width: window.innerWidth,
            height: window.innerHeight,
            faces: [...document.querySelectorAll('[data-testid^="blacksmith-die-"]')]
                .filter((el) => /-face-\d$/.test(el.dataset.testid))
                .map(box),
            row: box(byId('blacksmith-bill-row')),
            button: box(byId('blacksmith-settle')),
            scrolls: scroller ? scroller.scrollHeight - scroller.clientHeight : 0,
        }
    })
}

/** Works one standing face of the die; false when none stands. */
async function workDie(page, color) {
    const stands = page.locator(`[data-testid^="blacksmith-die-${color}-face-"][data-testid$="-stands"]`)
    if (!(await stands.count())) return false
    const id = (await stands.first().getAttribute('data-testid')).replace(/-stands$/, '')
    await page.getByTestId(id).first().click({ force: true })
    return true
}

/** Checks the open bench at each phone size and fails on a bad one. Returns the most lines its bill held. */
export async function smithBenchFits(page, what, { sleep, fail, log }) {
    const own = page.viewportSize()
    const check = async (bill) => {
        for (const size of BENCH_SIZES) {
            await page.setViewportSize(size)
            await sleep(300)
            const at = `${what}: the smith's bench at ${size.width}x${size.height}, ${bill}`
            const bench = await measureBench(page)
            const problem = benchProblem(bench)
            if (problem) fail(`${at}: ${problem}`)
            log(`${at}: dice end at ${Math.round(Math.max(...bench.faces.map((f) => f.bottom)))}, bill from ${Math.round(bench.row.top)}, button ends at ${Math.round(bench.button.bottom)}`)
        }
        await page.setViewportSize(own)
        await sleep(300)
    }

    await check('an empty bill')
    const worked = []
    for (const color of COLORS) {
        if (!(await workDie(page, color))) continue
        await sleep(200)
        if (await page.getByTestId(`blacksmith-undo-${color}`).count()) worked.push(color)
    }
    if (worked.length === 0) return 0
    await check(`${worked.length} on the bill`)
    for (const color of worked) {
        await page.getByTestId(`blacksmith-undo-${color}`).first().click({ force: true })
        await sleep(200)
        if (await page.getByTestId(`blacksmith-undo-${color}`).count()) fail(`${what}: the ${color} die's work was not taken back`)
    }
    return worked.length
}
