// A slept night may bring a visitor (World/RestVisit). The browser journeys
// that rest answer it through the screen's own buttons and settle whatever it
// asks, the way a player would.
//
// Two ways out:
//   'claim'  the dawn's `rest-claim` is up, for the journey to press.
//   'over'   the night started a fight: it was finished through the dev skip
//            seam, any prize pick on the reopened visit was taken, and no
//            dawn follows.

const PRESSES = [
    'visit-answer-rest',
    /^visit-remove-card-/,
    'visit-remove-stop',
    /^visit-die-(?!.*-cube$)/,
    'visit-decline',
    'visit-continue',
    'combat-reward-skip',
    'item-reward-confirm',
]

const TIMEOUT_MS = 45000
/** How long the screen must stay clear after a night fight before the night is over. */
const SETTLED_MS = 2000

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function press(page, id) {
    const el = page.getByTestId(id).first()
    if (!(await el.count()) || !(await el.isVisible().catch(() => false))) return false
    await el.click({ timeout: 3000, force: true }).catch(() => {})
    return true
}

/** The shared upgrade screen commits on a held press, let go once its ring has closed. */
async function holdToUpgrade(page) {
    const hold = page.getByTestId('card-upgrade-hold').first()
    if (!(await hold.count()) || !(await hold.isVisible().catch(() => false))) return false
    const box = await hold.boundingBox().catch(() => null)
    if (!box) return false
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await sleep(1600)
    await page.mouse.up()
    await sleep(400)
    return true
}

export async function settleRestVisit(page, { what, log, fail }) {
    const until = Date.now() + TIMEOUT_MS
    let fought = false
    let clearSince = null
    while (Date.now() < until) {
        const path = new URL(page.url()).pathname
        const visiting = (await page.getByTestId('visit-panel').count()) > 0
        if (!visiting && !fought && (await page.getByTestId('rest-claim').count())) return 'claim'
        if (path === '/combat-encounter') {
            const skipped = await page.evaluate(() => globalThis.__AXM_SKIP_EVENT__?.().outcome ?? null)
            if (skipped) {
                log(`${what}: the night started a fight (skipped: ${skipped})`)
                fought = true
            }
            clearSince = null
            await sleep(600)
            continue
        }
        let acted = await holdToUpgrade(page)
        for (const id of PRESSES) {
            if (acted) break
            acted = await press(page, id)
            if (acted && id !== 'visit-continue') log(`${what}: visitor took ${String(id)}`)
        }
        if (acted || visiting) clearSince = null
        else if (fought) {
            clearSince ??= Date.now()
            if (Date.now() - clearSince > SETTLED_MS) return 'over'
        }
        await sleep(250)
    }
    fail(`${what}: the night never ended (at ${new URL(page.url()).pathname})`)
    return 'over'
}
