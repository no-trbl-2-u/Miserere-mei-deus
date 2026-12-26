// Where a boss's title card puts its tap hint, measured in a real browser.
//
//   import { bossCardFits, bossCardProblem } from './boss-card-fit.mjs'
//
// The hint stands below the box the boss's figure is painted in, so no foot or fin
// sits under the words, and the whole card stays on the screen.

/** The two phone sizes the card is checked at. */
export const BOSS_CARD_SIZES = [{ width: 360, height: 740 }, { width: 390, height: 844 }]

/** The least height that still shows a boss: a card that gives its figure less has lost it. */
export const LEAST_FIGURE = 160

/** What is wrong with one measured card, in words, or null. Boxes are `{ top, bottom }` in page pixels. */
export function bossCardProblem({ height, figure, hint, foot }) {
    if (!figure || !hint || !foot) return 'the card is missing its figure, its hint or its foot rules'
    if (hint.bottom <= hint.top) return 'the hint has no height'
    if (hint.top < figure.bottom) return `the hint starts ${Math.round(figure.bottom - hint.top)} px above the foot of the figure`
    if (foot.top < hint.bottom) return 'the foot rules run through the hint'
    if (foot.bottom > height) return `the card runs ${Math.round(foot.bottom - height)} px past the foot of the screen`
    if (figure.bottom - figure.top < LEAST_FIGURE) return `the figure has ${Math.round(figure.bottom - figure.top)} px left`
    return null
}

/** The card's boxes at the page's current size. */
export async function measureBossCard(page) {
    return page.evaluate(() => {
        const box = (id) => {
            const r = document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect()
            return r ? { top: r.top, bottom: r.bottom } : null
        }
        return {
            height: window.innerHeight,
            figure: box('combat-reveal-frame-boss'),
            hint: box('combat-reveal-boss-hint'),
            foot: box('combat-reveal-boss-rules-foot'),
        }
    })
}

/** Whether the page holds a boss's card. When it does, checks it at each phone size and fails on a bad one. */
export async function bossCardFits(page, what, { sleep, fail, log }) {
    if (!(await page.getByTestId('combat-reveal-boss-card').count())) return false
    const own = page.viewportSize()
    for (const size of BOSS_CARD_SIZES) {
        await page.setViewportSize(size)
        await sleep(300)
        const card = await measureBossCard(page)
        const at = `${what}: the boss's title card at ${size.width}x${size.height}`
        const problem = bossCardProblem(card)
        if (problem) fail(`${at}: ${problem}`)
        log(`${at}: figure ends at ${Math.round(card.figure.bottom)}, hint from ${Math.round(card.hint.top)} to ${Math.round(card.hint.bottom)}`)
    }
    await page.setViewportSize(own)
    await sleep(300)
    return true
}
