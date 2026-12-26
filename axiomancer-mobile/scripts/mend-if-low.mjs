// The potions a browser walk drinks before a fight or a hazard.
//
//   import { mendIfLow } from './mend-if-low.mjs'
//   await mendIfLow(page, 'bw-w2', { vitae, tap, waitFor, settleOnMap, sleep, fail, log })
//
// The skip seam's fights bleed (a witness toll), and the Breakwater's questline
// puts five fights before the door, so a walk that never drinks reaches the
// Charcoal Wood's first hazard at 1 VITAE and dies on its arrival damage. The
// caller hands in its own page helpers, so the drinking is tested without a
// browser (`mend-if-low.test.mjs`).

export const POTIONS = ['greater-healing-potion', 'healing-potion', 'minor-healing-potion']

/** The most of one potion a single mend drinks. */
export const MOST_OF_ONE = 5

/**
 * Drinks the satchel's healing potions when VITAE is under half, as a player
 * would, and goes back to the map. Does nothing at half or more, or when no
 * VITAE is on screen. Returns how many were drunk.
 */
export async function mendIfLow(page, what, { vitae, tap, waitFor, settleOnMap, sleep, fail, log }) {
    const before = await vitae(page)
    if (!before || before[0] * 2 >= before[1]) return 0
    await page.locator('[aria-label="Inventory tab"]:visible').first().click({ timeout: 5000 })
        .catch(() => fail(`${what}: no satchel tab to mend from`))
    // The satchel opens on the gear; the phials are listed behind their own word.
    await waitFor(page, 'tab-consumable', `${what}: the Phials tab`, 5000)
    await tap(page, 'tab-consumable')
    await sleep(200)
    let drunk = 0
    for (const id of POTIONS) {
        for (let k = 0; k < MOST_OF_ONE; k++) {
            if (!(await page.getByTestId(`item-${id}`).count())) break
            // A tap opens the panel; its button drinks the potion.
            await tap(page, `item-${id}`)
            await waitFor(page, 'panel-action', `${what}: the ${id} panel`, 5000)
            await tap(page, 'panel-action')
            drunk += 1
            await sleep(250)
        }
    }
    await page.locator('[aria-label="Exploration tab"]:visible').first().click({ timeout: 5000 })
        .catch(() => fail(`${what}: no map tab to come back to`))
    await settleOnMap(page, `${what} mend`)
    log(`${what}: VITAE ${before[0]}/${before[1]}, drank ${drunk} potion(s), now ${(await vitae(page))?.join('/') ?? '?'}`)
    return drunk
}
