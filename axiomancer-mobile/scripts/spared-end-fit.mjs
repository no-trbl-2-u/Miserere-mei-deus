// Does a spared foe's end fit a phone, measured in a real browser?
//
//   import { sparedEndProblems } from './spared-end-fit.mjs'
//
// The gift's panel and CONTINUE stand whole on the screen, one under the other, whatever the length of
// the words above them, which scroll. The gift has a picture, and neither name is cut.

/** The two phone sizes the screen is checked at. */
export const SPARED_END_SIZES = [{ width: 360, height: 740 }, { width: 390, height: 844 }]

/** The gifts `/devspare` can stand up: every result of the Spare table. */
export const SPARED_GIFTS = ['shillings', 'consumable', 'gear', 'relic', 'upgrade', 'transform']

/** The least height left to the words above the panel. */
export const LEAST_WORDS = 200

/** What is wrong with one measured end, in words, or null. Boxes are `{ top, bottom, left, right }` in page pixels. */
export function sparedEndProblem({ width, height, words, panel, picture, names, button }) {
    if (!words || !panel || !picture || !button) return 'the screen is missing its words, its panel, the gift\'s picture or CONTINUE'
    if (picture.bottom - picture.top < 40) return 'the gift has no picture'
    if (picture.top < panel.top || picture.bottom > panel.bottom) return 'the gift\'s picture spills out of the panel'
    if (names.length !== 2 || names.some((n) => !n.text)) return 'the panel does not name both its sides'
    const cut = names.find((n) => n.clipped || n.bottom > panel.bottom || n.left < panel.left || n.right > panel.right)
    if (cut) return `"${cut.text}" is cut`
    if (panel.left < 0 || panel.right > width) return 'the panel runs off the side of the screen'
    if (button.top < panel.bottom) return 'the panel runs under CONTINUE'
    if (button.bottom > height) return `CONTINUE runs ${Math.round(button.bottom - height)} px past the foot of the screen`
    if (words.bottom > panel.top + 1) return 'the words run under the panel'
    if (words.bottom - words.top < LEAST_WORDS) return `the words have ${Math.round(words.bottom - words.top)} px left`
    return null
}

/** The screen's boxes at the page's current size. */
export async function measureSparedEnd(page) {
    return page.evaluate(() => {
        const box = (el) => {
            if (!el) return null
            const { top, bottom, left, right } = el.getBoundingClientRect()
            return { top, bottom, left, right }
        }
        const find = (id) => document.querySelector(`[data-testid="${id}"]`)
        const drawn = document.querySelector('[data-testid^="spared-gift-"]')?.firstElementChild
        return {
            width: window.innerWidth,
            height: window.innerHeight,
            words: box(find('combat-summary-scroll')),
            panel: box(find('combat-summary-spared-panel')),
            picture: box(drawn),
            names: ['spared-gift-name', 'spared-left-name'].map(find).filter(Boolean).map((el) => ({
                ...box(el), text: el.textContent, clipped: el.scrollWidth > el.clientWidth + 1,
            })),
            button: box(find('combat-summary-close')),
        }
    })
}

/** Opens each gift's longest preview at each phone size, pictures it, and returns one line per problem. */
export async function sparedEndProblems(page, baseUrl, { shot }) {
    const wrong = []
    for (const gift of SPARED_GIFTS) {
        await page.goto(`${baseUrl}/devspare?gift=${gift}&line=long`, { waitUntil: 'networkidle' })
        await page.getByTestId('spared-card-gone').waitFor({ state: 'visible', timeout: 15000 })
        await page.evaluate(() => document.fonts.ready)
        for (const size of SPARED_END_SIZES) {
            await page.setViewportSize(size)
            await page.waitForTimeout(300)
            const problem = sparedEndProblem(await measureSparedEnd(page))
            await shot(page, `spared-end-${gift}-${size.width}`)
            if (problem) wrong.push(`${gift} at ${size.width}x${size.height}: ${problem}`)
        }
    }
    return wrong
}
