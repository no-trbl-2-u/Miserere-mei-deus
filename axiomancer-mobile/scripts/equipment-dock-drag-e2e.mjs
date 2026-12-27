#!/usr/bin/env node
// scripts/equipment-dock-drag-e2e.mjs
//
// The satchel window's drag and drop, walked in a real browser on the web
// export, with the app store reading each result:
//
//   1. Two relics worn (Suppliant's Ring in RELIC I, Elementalist's Brooch in
//      RELIC II) and the Elementalist's Belt carried unworn.
//   2. Drag the Brooch from RELIC II onto RELIC I: the two swap.
//   3. Drag it from RELIC I back onto RELIC II: the loadout is as it began.
//   4. Drag the Belt from the satchel onto RELIC III: it is worn there.
//   5. Drag the Belt from RELIC III onto WEAPON: refused, the reason line
//      shows and nothing changes.
//   6. Drag the Belt from RELIC III onto the satchel list: taken off, only
//      RELIC III empties.
//   7. A tap on RELIC I still picks the pane (it is outlined), and a second
//      tap clears it.
//   8. At 360 and at 390 wide, with the longest names worn, no name in a pane
//      is clipped or broken inside a word.
//   9. At 360x740 with 36 pieces carried, the first three rows of six stand
//      whole inside the list, and the list scrolls to the last piece.
//
// The store is read from the React context value `{ store, actions }` by
// walking the fiber tree; staging writes `player` straight into it.
//
// Usage:
//   node scripts/equipment-dock-drag-e2e.mjs            # export (or reuse) + walk
//   DOCK_DRAG_SHOTS=<dir> node scripts/...               # also write screenshots there
//   DOCK_DRAG_SHOTS_ONLY=1                               # stage and shoot, no drags or asserts
//   AXM_FORCE_EXPORT=1                                   # re-export
//   DOCK_DRAG_CHROME=/path/to/chrome                     # custom browser binary
//
// The viewport is 360x800: at 360x640 the satchel list sits below the fold,
// so a drag from it needs the taller window.
//
// Exit codes: 0 = walk passed · 1 = assertion failed · 3 = boot failure.

import { createServer } from 'node:http'
import { mkdir, readFile, stat } from 'node:fs/promises'
import { resolve, dirname, join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ensureWebExport } from './lib/web-export.mjs'
import { waitForReady } from './lib/page-ready.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(__dirname, '..')
const EXPORT_DIR = resolve(process.env.DOCK_DRAG_EXPORT_DIR ?? resolve(REPO_ROOT, '.smoke-dist'))
const VIEWPORT = { width: 360, height: 800 }
const SHOTS_DIR = process.env.DOCK_DRAG_SHOTS ? resolve(process.env.DOCK_DRAG_SHOTS) : null
const SHOTS_ONLY = process.env.DOCK_DRAG_SHOTS_ONLY === '1'

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
}

const log = (msg) => console.log(`dock-drag-e2e: ${msg}`)
class WalkFailure extends Error {}
function check(cond, msg) {
    if (!cond) throw new WalkFailure(msg)
    log(`ok  ${msg}`)
}

// The three relics the walk uses, as the engine's relic library defines them.
const RING = {
    id: 'relic-disarming-plea', name: "Suppliant's Ring", category: 'equipment', slot: 'relic',
    description: 'Grants The Open Hand: MERCY on the foe. It heals that much, and its MERCY grows by that much. When the clock runs out, MERCY bursts for twice its total.',
    statModifiers: [], grantsSignature: 'sig-disarming-plea', laneId: 'merciful', relicSource: 'elite',
}
const BROOCH = {
    id: 'relic-elementalist-brooch', name: "Elementalist's Brooch", category: 'equipment', slot: 'relic',
    description: "+5 Mind while worn. Turn the foe's own INFERNO into STORM; INFERNO that burns you too stays.",
    statModifiers: [{ stat: 'mind', value: 5 }], grantsSignature: 'sig-elementalist-brooch',
    laneId: 'elementalist', relicSource: 'elite',
}
const BELT = {
    id: 'relic-elementalist-belt', name: "Elementalist's Belt", category: 'equipment', slot: 'relic',
    description: '+5 Body while worn.', statModifiers: [{ stat: 'body', value: 5 }],
    grantsSignature: 'sig-elementalist-belt', laneId: 'elementalist', relicSource: 'elite',
}

// Names with the longest words the libraries carry, worn for the A5 check.
const piece = (id, name, slot) => ({ id, name, slot, category: 'equipment', description: '', statModifiers: [] })
const LONG_NAMES = [
    {
        weapon: piece('n-w1', "Boat-Breaker's Hook", 'weapon'),
        armor: piece('n-a1', "Wreck-Salvor's Harness", 'armor'),
        relics: [piece('n-r1', "Elementalist's Signet", 'relic'), piece('n-r2', "Penitent's Brooch", 'relic'), piece('n-r3', "Suppliant's Ring", 'relic')],
    },
    {
        weapon: piece('n-w2', 'Stormcaller Staff', 'weapon'),
        armor: piece('n-a2', 'The Dark-Rule Habit', 'armor'),
        relics: [piece('n-r4', 'Thornback Signet', 'relic'), piece('n-r5', 'Mending Vestments', 'relic'), piece('n-r6', 'Brimming Locket', 'relic')],
    },
]

async function fileCandidate(p) {
    try { const s = await stat(p); return { p, file: !s.isDirectory() } } catch { return { p, file: false } }
}

function startStaticServer(rootDir) {
    return new Promise((done, fail) => {
        const server = createServer(async (req, res) => {
            try {
                const url = new URL(req.url, 'http://localhost')
                let pathname = decodeURIComponent(url.pathname)
                if (pathname.endsWith('/')) pathname += 'index.html'
                const direct = join(rootDir, pathname)
                if (!direct.startsWith(rootDir)) { res.statusCode = 403; return res.end('forbidden') }
                const tries = [direct, join(direct, 'index.html'), join(rootDir, pathname + '.html'), join(rootDir, 'index.html')]
                let filePath = tries[3]
                for (const t of tries) { if ((await fileCandidate(t)).file) { filePath = t; break } }
                const data = await readFile(filePath)
                res.statusCode = 200
                res.setHeader('Content-Type', MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream')
                res.end(data)
            } catch (e) { res.statusCode = 500; res.end(String(e)) }
        })
        server.on('error', fail)
        server.listen(0, '127.0.0.1', () => done({ server, port: server.address().port }))
    })
}

/** Finds `{ store, actions }` on the React tree and parks it on `globalThis.__DOCK_WALK__`. */
async function grabStore(page) {
    const found = await page.evaluate(() => {
        const rootEl = document.getElementById('root') ?? document.body
        const key = Object.keys(rootEl).find((k) => k.startsWith('__reactContainer$'))
        const start = key ? rootEl[key] : null
        const stack = start ? [start] : []
        let seen = 0
        while (stack.length > 0 && seen < 200000) {
            const fiber = stack.pop()
            seen++
            const v = fiber?.memoizedProps?.value
            if (v && typeof v === 'object' && v.store && typeof v.store.getState === 'function' && v.actions) {
                globalThis.__DOCK_WALK__ = v
                return true
            }
            if (fiber?.sibling) stack.push(fiber.sibling)
            if (fiber?.child) stack.push(fiber.child)
        }
        return false
    })
    if (!found) throw new WalkFailure('the store context was not found on the React tree')
}

/** Puts `relics` (three positions, null for empty) and any `gear` on the player and carries `carried`. */
async function stage(page, relics, carried, gear = {}) {
    await page.evaluate(({ relics: r, carried: c, gear: g }) => {
        const { store } = globalThis.__DOCK_WALK__
        const player = store.getState().player
        const others = player.inventory.filter((i) => !c.some((x) => x.id === i.id))
        store.setState({
            player: {
                ...player,
                inventory: [...others, ...c],
                equipment: { ...player.equipment, weapon: g.weapon ?? null, armor: g.armor ?? null, relics: r },
            },
        })
    }, { relics, carried, gear })
    await page.waitForTimeout(250)
}

async function relicIds(page) {
    return page.evaluate(() => {
        const rel = globalThis.__DOCK_WALK__.store.getState().player.equipment.relics ?? []
        return [0, 1, 2].map((i) => rel[i]?.id ?? null)
    })
}

async function centre(page, testId) {
    const box = await page.getByTestId(testId).first().boundingBox()
    if (!box) throw new WalkFailure(`no box for ${testId}`)
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

/** Presses on `fromId`, moves in steps onto `toId`, optionally shoots mid-drag, releases. */
async function drag(page, fromId, toId, shotName) {
    const a = await centre(page, fromId)
    const b = await centre(page, toId)
    await page.mouse.move(a.x, a.y)
    await page.mouse.down()
    await page.mouse.move(a.x + 6, a.y + 6, { steps: 3 })
    await page.mouse.move(a.x + 16, a.y + 16, { steps: 3 })
    await page.mouse.move(b.x, b.y, { steps: 12 })
    await page.waitForTimeout(150)
    if (shotName) await shoot(page, shotName)
    await page.mouse.up()
    await page.waitForTimeout(300)
}

async function shoot(page, name) {
    if (!SHOTS_DIR) return
    await mkdir(SHOTS_DIR, { recursive: true })
    const file = join(SHOTS_DIR, `${name}.png`)
    await page.screenshot({ path: file })
    log(`shot ${file}`)
}

/** The panes' names that are clipped, or have a word split over two lines. */
async function cutNames(page) {
    return page.evaluate(() => [...document.querySelectorAll('[data-testid^="pane-name-"]')]
        .filter((el) => !el.dataset.testid.endsWith('-probe'))
        .filter((el) => {
            if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 4) return true
            const node = el.firstChild
            if (!node) return false
            // A line may break at a space or after a hyphen, nowhere else.
            return [...node.textContent.matchAll(/[^\s-]+-?/g)].some((m) => {
                const range = document.createRange()
                range.setStart(node, m.index)
                range.setEnd(node, m.index + m[0].length)
                return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1
            })
        })
        .map((el) => `${el.textContent} at ${getComputedStyle(el).fontSize} (${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight})`))
}

/** A5: the longest names in the panes, at both phone widths. */
async function checkNames(page) {
    for (const width of [360, 390]) {
        await page.setViewportSize({ width, height: VIEWPORT.height })
        for (const [i, set] of LONG_NAMES.entries()) {
            await stage(page, set.relics, [...set.relics, set.weapon, set.armor], set)
            await page.waitForTimeout(500)
            await shoot(page, `names-${width}-${i}`)
            const cut = await cutNames(page)
            check(cut.length === 0, `${width} wide, set ${i + 1}: no pane name is cut${cut.length ? `: ${cut.join(' | ')}` : ''}`)
        }
    }
}

/** Three full rows of the satchel's grid on a small phone, and a list that scrolls past them. */
async function checkRows(page) {
    await page.setViewportSize({ width: 360, height: 740 })
    // The Ring and the Brooch are of two sets, so the row of sets takes its place above the list.
    const pieces = Array.from({ length: 34 }, (_, i) => piece(`rows-${String(i).padStart(2, '0')}`, `Piece ${i + 1}`, 'armor'))
    await stage(page, [null, null, null], [RING, BROOCH, ...pieces])
    await page.waitForTimeout(500)
    await shoot(page, 'rows-360x740')
    const seen = await page.evaluate(() => {
        const box = document.querySelector('[data-testid="inventory-grid-box"]')?.getBoundingClientRect()
        const cells = [...document.querySelectorAll('[data-testid="inventory-grid"] [data-testid^="item-card-"]')].map((el) => el.getBoundingClientRect())
        const scroll = document.querySelector('[data-testid="inventory-scroll"]')
        if (!box || !scroll) return null
        const whole = cells.filter((c) => c.width > 0 && c.top >= box.top - 1 && c.bottom <= box.bottom + 1)
        const rows = [...new Set(whole.map((c) => Math.round(c.top)))].map((top) => whole.filter((c) => Math.round(c.top) === top).length)
        scroll.scrollTop = scroll.scrollHeight
        const last = [...document.querySelectorAll('[data-testid="inventory-grid"] [data-testid^="item-card-"]')].at(-1)?.getBoundingClientRect()
        return { cells: cells.length, rows, list: [Math.round(box.width), Math.round(box.height)], lastWhole: Boolean(last) && last.bottom <= box.bottom + 1 }
    })
    if (!seen) throw new WalkFailure('360x740: the satchel grid is not on screen')
    check(seen.cells >= 36, `360x740: every carried piece has a cell (${seen.cells})`)
    check(seen.rows.length >= 3 && seen.rows.slice(0, 3).every((n) => n === 6), `360x740: three full rows of six stand whole in the list (rows ${seen.rows.join(', ')}; list ${seen.list.join('x')})`)
    check(seen.lastWhole, '360x740: the list scrolls to its last piece')
}

async function dismissCrashBanner(page) {
    const dismiss = page.getByText(/dismiss/i).first()
    if (await dismiss.isVisible().catch(() => false)) await dismiss.click().catch(() => undefined)
}

async function walk(page) {
    await grabStore(page)
    await stage(page, [RING, BROOCH, null], [RING, BROOCH, BELT])
    await shoot(page, 'dock-two-worn')
    check(JSON.stringify(await relicIds(page)) === JSON.stringify([RING.id, BROOCH.id, null]), 'staged: Ring in RELIC I, Brooch in RELIC II')
    if (SHOTS_ONLY) {
        await drag(page, 'dock-slot-relic-1', 'dock-slot-relic-0', 'dock-dragging-relic')
        return
    }

    await drag(page, 'dock-slot-relic-1', 'dock-slot-relic-0', 'dock-dragging-relic')
    check(JSON.stringify(await relicIds(page)) === JSON.stringify([BROOCH.id, RING.id, null]), 'Brooch dragged RELIC II -> RELIC I swaps with the Ring')

    await drag(page, 'dock-slot-relic-0', 'dock-slot-relic-1')
    check(JSON.stringify(await relicIds(page)) === JSON.stringify([RING.id, BROOCH.id, null]), 'Brooch dragged back RELIC I -> RELIC II')

    await page.getByTestId('inventory-scroll').first().evaluate((el) => { el.scrollTop = 0 })
    await drag(page, `item-card-${BELT.id}`, 'dock-slot-relic-2', 'satchel-dragging-belt')
    check(JSON.stringify(await relicIds(page)) === JSON.stringify([RING.id, BROOCH.id, BELT.id]), 'satchel Belt dragged onto RELIC III is worn there')

    await drag(page, 'dock-slot-relic-2', 'dock-slot-weapon')
    await shoot(page, 'dock-refused-weapon')
    const refusal = await page.getByTestId('dock-drop-refusal').first().textContent().catch(() => null)
    check(typeof refusal === 'string' && refusal.length > 0, `relic onto WEAPON is refused: "${refusal}"`)
    check(JSON.stringify(await relicIds(page)) === JSON.stringify([RING.id, BROOCH.id, BELT.id]), 'the refused drop changes nothing')

    // Everything is worn now, so there is no grid to aim at: aim at the list's whole area.
    await drag(page, 'dock-slot-relic-2', 'satchel-drop-zone')
    check(JSON.stringify(await relicIds(page)) === JSON.stringify([RING.id, BROOCH.id, null]), 'Belt dragged onto the satchel is taken off; only RELIC III empties')

    // A refused pane stays outlined for a moment; wait it out before counting.
    await page.waitForTimeout(2600)
    const outlines = page.locator('[data-testid^="pane-outline-"]')
    check(await outlines.count() === 0, 'no drag fired a tap: no pane is picked')

    await page.getByTestId('dock-slot-relic-0').first().click()
    await page.waitForTimeout(300)
    check(await page.getByTestId('pane-outline-relic-0').count() === 1 && await outlines.count() === 1, 'a tap on RELIC I picks that pane')
    await page.getByTestId('dock-slot-relic-0').first().click()
    await page.waitForTimeout(300)
    check(await outlines.count() === 0, 'a second tap clears the pick')

    await checkNames(page)
    await checkRows(page)
}

async function main() {
    let playwright
    try { playwright = await import('playwright') } catch {
        console.error('dock-drag-e2e: playwright is not installed'); process.exit(3)
    }
    const exp = await ensureWebExport({ outDir: EXPORT_DIR, log })
    if (!exp.ok) { console.error('dock-drag-e2e: expo export failed'); process.exit(3) }
    const { server, port } = await startStaticServer(EXPORT_DIR)
    let browser
    try {
        browser = await playwright.chromium.launch({ executablePath: process.env.DOCK_DRAG_CHROME || undefined })
        const context = await browser.newContext({ viewport: VIEWPORT })
        await context.addInitScript(() => { globalThis.__AXM_FORCE_DEV_TOOLS__ = true })
        const page = await context.newPage()
        const errors = []
        page.on('pageerror', (e) => errors.push(String(e)))
        await page.goto(`http://127.0.0.1:${port}/inventory`, { waitUntil: 'load' })
        await waitForReady(page, { timeout: 60_000 }).catch(() => undefined)
        await page.getByTestId('satchel-window').first().waitFor({ timeout: 60_000 })
        await dismissCrashBanner(page)
        await walk(page)
        check(errors.length === 0, `no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`)
        log('PASS')
    } catch (e) {
        if (e instanceof WalkFailure) { console.error(`dock-drag-e2e: FAIL: ${e.message}`); process.exitCode = 1 }
        else { console.error(`dock-drag-e2e: boot failure: ${e?.stack ?? e}`); process.exitCode = 3 }
    } finally {
        await browser?.close()
        server.close()
    }
}

main()
