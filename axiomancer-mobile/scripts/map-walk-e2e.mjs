#!/usr/bin/env node
// scripts/map-walk-e2e.mjs
//
// MAP WALK — a browser journey that plays the start map node to node, the way
// a player does, from a brand-new game (plan/AUDIT.md "[tests] No Playwright
// journey walks a map node to node", filed 2026-09-26).
//
// Every other browser journey arms its screen from a dev button
// (`debug-trigger-*`) or a fixture. Nothing proved that tapping a node,
// confirming, playing out what the node opens, and landing back on the map
// works across node types, and the only walk of the Breakwater was a
// throwaway script. This is that walk, kept:
//
//   1. NEW GAME: the windmill's arrival scene (D31), then the map (no relic);
//   2. bw-w2, the first fight (the only road from the windmill): the reveal,
//      then the dev skip seam wins it, so the walk can go on;
//   3. bw-w4, a rest: REST, claim, back on the map;
//   4. bw-m1, a fight (walked back through bw-w2, one tap): won by the seam;
//   5. bw-m2, a hazard: one of the Breakwater's seven puzzle nodes (HP6c), so
//      Face it opens the puzzle board with no route select; the walk confirms
//      it as it stands and takes the outcome back to the map. (An old-board
//      hazard lands on the route select, crossed by the dev skip seam;
//      playing that board is `hazard-e2e.mjs`'s job);
//   6. bw-m3, a loot cache: take a card, move on, back on the map;
//   7. bw-w3, a fight (walked back through bw-m2, bw-m1 and bw-w2): the
//      reveal, the board on the region's plate, played to its end by
//      ending phases. A defeat is the death rule: the full-screen return
//      moment, then the map on bw-w2 (the node walked from) at 1 VITAE,
//      dying, with bw-w3 still open.
//
// The Breakwater (T's Chapter 1 map, BW1b) has no empty waypoint and no quest
// node near the windmill; `act1-walk-e2e.mjs` plays its quest chain.
//
// Node clicks go through the DOM: nodes off a phone viewport would need the
// camera panned first, and panning is not what this journey tests.
//
// Usage:
//   node scripts/map-walk-e2e.mjs
//   AXM_FORCE_EXPORT=1 node scripts/...       # re-export (else .smoke-dist is reused on a stamp hit)
//   MAP_WALK_E2E_CHROME=/path/to/chrome node scripts/map-walk-e2e.mjs
//
// Exit codes: 0 = walk clean · 1 = assertion failed ·
// 3 = boot failure (export / server / browser).

import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, dirname, join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ensureWebExport } from './lib/web-export.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(__dirname, '..')
const EXPORT_DIR = resolve(REPO_ROOT, '.smoke-dist')
const VIEWPORT = { width: 390, height: 844 }

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
}

function log(msg) {
    console.log(`map-walk-e2e: ${msg}`)
}

function fail(msg) {
    console.error(`map-walk-e2e: FAIL — ${msg}`)
    process.exitCode = 1
    throw new Error(msg)
}

// ---------------------------------------------------------------------------
// Export + static server (mirrors scripts/exploration-combat-roundtrip-e2e.mjs)
// ---------------------------------------------------------------------------

async function runExpoExport() {
    const r = await ensureWebExport({ outDir: EXPORT_DIR, log })
    if (!r.ok) { console.error('map-walk-e2e: expo export failed'); process.exit(3) }
}

async function fileCandidate(requestedPath) {
    try {
        const info = await stat(requestedPath)
        return { requestedPath, exists: true, isDirectory: info.isDirectory() }
    } catch {
        return { requestedPath, exists: false, isDirectory: false }
    }
}

function startStaticServer(rootDir) {
    return new Promise((resolveServer, rejectServer) => {
        const server = createServer(async (req, res) => {
            try {
                const url = new URL(req.url, 'http://localhost')
                let pathname = decodeURIComponent(url.pathname)
                if (pathname.endsWith('/')) pathname += 'index.html'
                const filePath = join(rootDir, pathname)
                if (!filePath.startsWith(rootDir)) {
                    res.statusCode = 403
                    return res.end('forbidden')
                }
                const candidates = [
                    await fileCandidate(filePath),
                    await fileCandidate(join(filePath, 'index.html')),
                    await fileCandidate(join(rootDir, pathname + '.html')),
                    await fileCandidate(join(rootDir, 'index.html')),
                ]
                const chosen =
                    (candidates[0].exists && !candidates[0].isDirectory && candidates[0].requestedPath) ||
                    (candidates[1].exists && !candidates[1].isDirectory && candidates[1].requestedPath) ||
                    (candidates[2].exists && !candidates[2].isDirectory && candidates[2].requestedPath) ||
                    candidates[3].requestedPath
                const body = await readFile(chosen)
                res.setHeader('content-type', MIME[extname(chosen)] ?? 'application/octet-stream')
                res.end(body)
            } catch (err) {
                res.statusCode = 500
                res.end(String(err))
            }
        })
        server.listen(0, '127.0.0.1', () => {
            const { port } = server.address()
            resolveServer({ server, baseUrl: `http://127.0.0.1:${port}` })
        })
        server.on('error', rejectServer)
    })
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// See exploration-combat-roundtrip-e2e.mjs: the web tab bar can leave a hidden
// duplicate mounted during a lock transition, so filter to the visible one.
const CHARACTER_TAB = '[aria-label="Character tab"]:visible'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** Click a test id if it is on screen; true when it was. */
async function tap(page, testId) {
    const el = page.getByTestId(testId).first()
    if (!(await el.count())) return false
    if (!(await el.isVisible().catch(() => false))) return false
    await el.click({ timeout: 3000, force: true }).catch(() => {})
    return true
}

async function waitFor(page, testId, what, timeout = 15000) {
    await page
        .getByTestId(testId)
        .first()
        .waitFor({ state: 'visible', timeout })
        .catch(() => fail(`${what}: \`${testId}\` never appeared (at ${new URL(page.url()).pathname})`))
}

/** On the map, idle: the WILDS route, the tab bar up, no encounter reveal. */
async function onMap(page) {
    return (
        /\/exploration/.test(page.url())
        && (await page.locator(CHARACTER_TAB).count()) > 0
        && !(await page.getByTestId('combat-reveal').count())
    )
}

/** A node's accessibility label, e.g. "The Windmill, here". */
async function nodeLabel(page, nodeId) {
    return page.evaluate((id) => document.querySelector(`[data-testid="node-${id}"]`)?.getAttribute('aria-label') ?? null, nodeId)
}

/** Play out an arrival cutscene: SKIP reveals the rest, a tap on the body ends it. */
async function playOutCutscene(page) {
    await tap(page, 'cutscene-skip')
    for (let k = 0; k < 30; k++) {
        if (!(await tap(page, 'cutscene-advance'))) break
        await sleep(250)
    }
}

/**
 * Settle back on the map after a node's screen, playing only the screens a
 * node legitimately chains into (an arrival scene after a restart, the first
 * relic, a rest claim). Anything else still up after the budget is a failure.
 *
 * A defeat's run reset re-seats the player on a node that owes a fresh
 * arrival, but the app resolves that arrival a tick late (exploration's
 * screen defers it to a `setTimeout(0)` so a same-handler session-open isn't
 * mistaken for idle) — so the map can render, satisfying `onMap()`, a moment
 * before routing away to the replayed arrival cutscene. A single `onMap()`
 * read can land inside that window, so a hit is confirmed stable across one
 * more deferred-macrotask-sized wait before this returns.
 */
async function settleOnMap(page, what) {
    for (let i = 0; i < 40; i++) {
        if (await onMap(page)) {
            await sleep(250)
            if (await onMap(page)) return
            continue
        }
        await sleep(400)
        if (await tap(page, 'combat-summary-close')) continue
        // A won fight ends on the victory screen (FE1b): refusing the card or CONTINUE closes it.
        if (await tap(page, 'combat-reward-skip')) continue
        if (await tap(page, 'combat-victory-continue')) continue
        if (await tap(page, 'death-return-continue')) continue
        if (await page.getByTestId('cutscene-advance').count()) { await playOutCutscene(page); continue }
        if (await tap(page, 'item-reward-confirm')) continue
        if (await tap(page, 'rest-claim')) continue
    }
    fail(`${what}: never got back to the map (stuck at ${new URL(page.url()).pathname})`)
}

/** Tap a map node (through the DOM) and confirm travel. */
async function travelTo(page, nodeId) {
    const label = await nodeLabel(page, nodeId)
    if (!label) fail(`node-${nodeId} is not on the map`)
    if (!/open/.test(label)) fail(`node-${nodeId} is not open (label: "${label}")`)
    await page.evaluate((id) => document.querySelector(`[data-testid="node-${id}"]`).click(), nodeId)
    await waitFor(page, 'node-confirm-go', `${nodeId} confirm panel`, 5000)
    await page.evaluate(() => document.querySelector('[data-testid="node-confirm-go"]').click())
    log(`travelling to ${nodeId} (${label})`)
    // A node with a scene in its slot plays it first, once a run: tap it through, then the node's own screen follows.
    const scene = await page.getByTestId('cutscene-advance').first().waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false)
    if (scene) {
        log(`${nodeId}: scene played through`)
        // Tap panel by panel, as a player does (SKIP and a last tap racing would dismiss twice).
        for (let k = 0; k < 24 && (await page.getByTestId('cutscene-advance').count()); k++) {
            await tap(page, 'cutscene-advance')
            await sleep(900)
        }
        // The node's own screen replaces the scene: wait for the scene to go before the caller looks.
        await page.getByTestId('cutscene-advance').first().waitFor({ state: 'detached', timeout: 5000 })
            .catch(() => fail(`${nodeId}: the scene never closed`))
    }
}

async function expectHere(page, nodeId) {
    const label = await nodeLabel(page, nodeId)
    if (!label || !/here/.test(label)) fail(`expected to stand on ${nodeId}, its label reads "${label}"`)
}

/**
 * Walk back onto a walked node a road away (phase WR1a: the player walks the
 * roads, and a dead end is left the way it was entered). The node reads
 * "a road back"; one tap moves the player with no confirm panel and no event.
 */
async function walkBack(page, nodeId) {
    const label = await nodeLabel(page, nodeId)
    if (!label || !/a road back/.test(label)) fail(`node-${nodeId} is not a road back (label: "${label}")`)
    await page.evaluate((id) => document.querySelector(`[data-testid="node-${id}"]`).click(), nodeId)
    for (let i = 0; i < 20; i++) {
        if (/here/.test((await nodeLabel(page, nodeId)) ?? '')) break
        await sleep(150)
    }
    await expectHere(page, nodeId)
    log(`walked back to ${nodeId}`)
}

// ---------------------------------------------------------------------------
// The walk
// ---------------------------------------------------------------------------

async function newGame(page, baseUrl) {
    // A static web export can't surface `extra.devToolsEnabled` at runtime; this
    // is the documented opt-in (lib/buildProfile.ts) that installs the skip
    // seam the hazard step crosses its board with.
    await page.addInitScript(() => { globalThis.__AXM_FORCE_DEV_TOOLS__ = true })
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' })
    await page.getByLabel('Embark on your journey').click({ timeout: 15000 })
    await tap(page, 'main-menu-new-game') || fail('the main menu has no NEW GAME')
    await waitFor(page, 'save-slot-1-action', 'the new-game slot picker')
    await page.getByTestId('save-slot-1-action').click()
    // CH1f: every new game opens the character select first; CONFIRM starts the run as the shown character.
    await waitFor(page, 'character-select-confirm', 'the character select')
    await page.getByTestId('character-select-confirm').click()

    // D31: a new game opens on the windmill's arrival scene, not a rest.
    await waitFor(page, 'cutscene-advance', 'the windmill arrival scene')
    // S-01 is four panels, each over 240 characters, so nine pages ("1 of 9" .. "9 of 9", NV1o; the first panel splits in three): the windmill
    // is named on the sixth page (the third panel's first), Ann Greave on the eighth (the fourth panel's first).
    const PAGES = 9
    const panels = []
    for (let k = 0; k < PAGES; k++) {
        await waitFor(page, `cutscene-line-${k}`, `the windmill scene, page ${k + 1}`, 5000)
        panels.push(await page.getByTestId(`cutscene-line-${k}`).innerText())
        const count = await page.getByTestId('cutscene-count').innerText()
        if (count.trim() !== `${k + 1} of ${PAGES}`) fail(`the opening scene is not the windmill arrival (page ${k + 1} reads "${count}")`)
        if (k < PAGES - 1) {
            await tap(page, 'cutscene-advance')
            await sleep(900)
        }
    }
    if (!/windmill/i.test(panels[5]) || !/Ann Greave/.test(panels[7])) fail('the opening scene is not the windmill arrival')
    log('new game: windmill arrival scene')
    await playOutCutscene(page)

    // A run starts with no relic and is handed none: the scene opens the map.
    await settleOnMap(page, 'new game')
    await expectHere(page, 'bw-w1')
    log('new game: on the Breakwater, at the windmill')
}

async function lootCache(page) {
    await travelTo(page, 'bw-m3')
    await waitFor(page, 'cache-choice-offers', 'bw-m3 loot cache')
    await page.getByTestId('cache-choice-offer-card').click({ force: true })
    // The offer resolves to an outcome with a single way out.
    await page.getByRole('button', { name: /move on/i }).first().click({ timeout: 10000 })
        .catch(() => fail('bw-m3: the cache outcome has no "Move on"'))
    await settleOnMap(page, 'bw-m3')
    await expectHere(page, 'bw-m3')
    log('bw-m3 cache: took a card, back on the map')
}

/** Tap the first visible element matching a selector; false when none is up. */
async function tapFirst(page, selector) {
    const el = page.locator(selector).first()
    if (!(await el.count())) return false
    if (!(await el.isVisible().catch(() => false))) return false
    await el.click({ timeout: 3000, force: true }).catch(() => {})
    return true
}

/**
 * A rest night can bring a visitor (World/RestVisit, seeded by the run): then
 * the rest screen is the visit panel until it is answered and closed, and only
 * then the dawn's claim appears. Answer it the way a player would: the first
 * offered answer, a refusal of any card, a die, a decline, then CONTINUE.
 * False when the night started a fight: the dev skip seam wins it, and there
 * is no claim left to take.
 */
async function playOutVisit(page) {
    for (let k = 0; k < 30; k++) {
        // No visit panel up: an undisturbed night, the claim is the caller's to wait for.
        if (!(await page.getByTestId('visit-panel').first().isVisible().catch(() => false))) {
            // k is 0 on an undisturbed night; after a visit, give its fight time to open.
            if (k === 0) return true
            const fight = await page.getByTestId('combat-reveal').first().waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false)
            if (!fight) return true
            await page.waitForFunction(() => typeof globalThis.__AXM_SKIP_EVENT__ === 'function', null, { timeout: 15000 })
                .catch(() => fail('bw-w4 night fight: the dev skip seam is not installed'))
            await page.evaluate(() => { globalThis.__AXM_SKIP_EVENT__() })
            log('bw-w4 night fight: won by the skip seam')
            return false
        }
        if (await tapFirst(page, '[data-testid^="visit-answer-"]')) { log('bw-w4: a visitor came in the night, answered'); await sleep(400); continue }
        if (await tap(page, 'visit-remove-stop')) { await sleep(400); continue }
        if (await tapFirst(page, '[data-testid^="visit-die-"]:not([data-testid$="-cube"])')) { await sleep(400); continue }
        if (await tap(page, 'visit-decline')) { await sleep(400); continue }
        if (await tap(page, 'visit-continue')) { await sleep(400); continue }
        await sleep(400)
    }
    fail('bw-w4: a visitor\'s panel never closed to the dawn')
}

async function rest(page) {
    await travelTo(page, 'bw-w4')
    await waitFor(page, 'rest-choice-offer-rest', 'bw-w4 rest')
    await page.getByTestId('rest-choice-offer-rest').first().click({ force: true })
    // The panel takes a beat to replace the night screen.
    await page.getByTestId('rest-claim').or(page.getByTestId('visit-panel')).first()
        .waitFor({ state: 'visible', timeout: 15000 }).catch(() => {})
    if (await playOutVisit(page)) {
        await waitFor(page, 'rest-claim', 'bw-w4 rest outcome')
        await tap(page, 'rest-claim')
    }
    await settleOnMap(page, 'bw-w4')
    await expectHere(page, 'bw-w4')
    log('bw-w4 rest: rested, back on the map')
}

async function fight(page) {
    await travelTo(page, 'bw-w3')
    await waitFor(page, 'combat-reveal', 'bw-w3 encounter reveal')
    // The ink curtain (ET1a) eats taps for ~1.2 s; let it draw back first.
    await page.getByTestId('ink-curtain').waitFor({ state: 'detached', timeout: 25000 }).catch(() => {})
    await tap(page, 'combat-enter') || fail('bw-w3: the reveal has no ENTER COMBAT')
    await waitFor(page, 'combat-arena-backdrop', 'bw-w3 combat board')

    // Combat draws the region's arena plate: an image under the foe, not a flat colour.
    const backdrop = await page.getByTestId('combat-arena-backdrop').first().evaluate((el) => ({
        img: el.tagName === 'IMG' || !!el.querySelector('img'),
        bgImage: getComputedStyle(el).backgroundImage,
    }))
    if (!backdrop.img && backdrop.bgImage === 'none') fail(`bw-w3: the combat scene draws no plate (${JSON.stringify(backdrop)})`)
    log('bw-w3 fight: on the board, on the Breakwater plate')

    // Play it to its end by ending phases (no cards staged), then close out.
    // The budget covers a foe that never takes damage from ending phases
    // (the Gallows Crow's WARD and Take Wing): it wins only by the player's
    // death, about 190 phases in, so 120 gave up on a fight still under way.
    // Since 162.5 (UNBROKEN pays at your turn start) the Coralback's ending-
    // phase drain is slower (about 0.3 VITAE a phase, ~430 phases to the
    // defeat), so the budget is 1000.
    for (let k = 0; k < 1000; k++) {
        if (await page.getByTestId('combat-summary').count()) break
        // A foe that falls ends on the victory screen (FE1b), not the summary.
        if (await page.getByTestId('combat-victory').count()) break
        if (await tap(page, 'combat-mercy-spare')) continue
        await tap(page, 'combat-end-phase')
        await sleep(150)
    }
    const won = (await page.getByTestId('combat-victory').count()) > 0
    if (!won) await waitFor(page, 'combat-summary', 'bw-w3 combat summary', 10000)
    const verdict = won
        ? await page.getByTestId('combat-victory-headline').innerText()
        : (await page.getByTestId('combat-summary').innerText()).split('\n')[0]
    log(`bw-w3 fight: over (${verdict})`)
    if (/defeat/i.test(verdict)) {
        // The first death: the return moment, then the node walked from.
        await tap(page, 'combat-summary-close')
        await waitFor(page, 'death-return', 'the return moment after the bw-w3 defeat')
        await tap(page, 'death-return-continue') || fail('the return moment has no CONTINUE')
        await settleOnMap(page, 'bw-w3 return')
        await expectHere(page, 'bw-w2')
        const label = await nodeLabel(page, 'bw-w3')
        if (!label || !/open/.test(label)) fail(`bw-w3 is not open after the defeat (label: "${label}")`)
        const vitae = (await page.locator('[data-testid^="statbar-value"]').first().innerText()).trim()
        if (!/^1\//.test(vitae)) fail(`expected 1 VITAE on the return, the status card reads "${vitae}"`)
        let dying = false
        for (let k = 0; k < 20 && !dying; k++) {
            dying = await page.evaluate(() => Object.keys(localStorage).some((key) => (localStorage.getItem(key) ?? '').includes('"dying":true')))
            if (!dying) await sleep(250)
        }
        if (!dying) fail('the save does not carry dying after the defeat')
        log('bw-w3 fight: lost; back on bw-w2 at 1 VITAE, dying, bw-w3 open')
        return
    }
    await settleOnMap(page, 'bw-w3')
    await expectHere(page, 'bw-w3')
    log('bw-w3 fight: won; back on the map')
}

/** A fight crossed by the dev skip seam once its reveal is up (the board is combat-round-e2e.mjs's). */
async function skipFight(page, nodeId) {
    await travelTo(page, nodeId)
    await waitFor(page, 'combat-reveal', `${nodeId} encounter reveal`)
    await page.waitForFunction(() => typeof globalThis.__AXM_SKIP_EVENT__ === 'function', null, { timeout: 15000 })
        .catch(() => fail(`${nodeId}: the dev skip seam is not installed`))
    const r = await page.evaluate(() => {
        const out = globalThis.__AXM_SKIP_EVENT__()
        return out ? { kind: out.kind, outcome: out.outcome } : null
    })
    if (!r || r.kind !== 'encounter' || r.outcome !== 'victory') fail(`${nodeId}: the skip did not win the fight (${JSON.stringify(r)})`)
    await settleOnMap(page, nodeId)
    await expectHere(page, nodeId)
    log(`${nodeId} fight: won by the skip seam, back on the map`)
}

/**
 * A Breakwater hazard is a puzzle node (HP6c): after Face it the puzzle board
 * opens with no route select. Wait out the opening roll, CONFIRM the board as
 * it stands, read the outcome, and take its button back to the map.
 */
async function playPuzzleNode(page, nodeId) {
    if (await page.getByTestId('hazard-route-select').count()) fail(`${nodeId}: a puzzle node showed the route select`)
    await page.getByTestId('hazard-dice-roll').waitFor({ state: 'hidden', timeout: 15000 })
        .catch(() => fail(`${nodeId}: the puzzle's opening roll never settled`))
    await page.getByTestId('hazard-play-button').click()
    await waitFor(page, 'hazard-puzzle-outcome', `${nodeId} puzzle outcome`)
    const headline = (await page.getByTestId('hazard-puzzle-outcome-headline').innerText().catch(() => '')).trim()
    await page.getByTestId('hazard-puzzle-done').click()
    await settleOnMap(page, nodeId)
    await expectHere(page, nodeId)
    log(`${nodeId} hazard: the puzzle board (no route select), confirmed as it stood (${headline}), back on the map`)
}

async function hazard(page) {
    await travelTo(page, 'bw-m2')
    await waitFor(page, 'hazard-stakes', 'bw-m2 hazard stakes card')
    await page.getByTestId('hazard-stakes-face').click()
    // bw-m2 is one of the Breakwater's seven puzzle nodes (HP6c); any other
    // hazard still opens the three-round route select, crossed by the skip seam.
    const board = await page.locator('[data-testid="hazard-puzzle-node"], [data-testid="hazard-route-select"]').first()
        .waitFor({ state: 'visible', timeout: 15000 })
        .then(async () => (await page.getByTestId('hazard-puzzle-node').count()) ? 'puzzle' : 'routes')
        .catch(() => fail('bw-m2 hazard: neither the puzzle board nor the route select appeared'))
    if (board === 'puzzle') {
        await playPuzzleNode(page, 'bw-m2')
        return
    }
    log('bw-m2 hazard: landed on the route select (the board is hazard-e2e.mjs\'s)')
    await page.waitForFunction(() => typeof globalThis.__AXM_SKIP_EVENT__ === 'function', null, { timeout: 15000 })
        .catch(() => fail('bw-m2: the dev skip seam is not installed'))
    const r = await page.evaluate(() => {
        const out = globalThis.__AXM_SKIP_EVENT__()
        return out ? { kind: out.kind, nodeId: out.nodeId, outcome: out.outcome } : null
    })
    if (!r || r.kind !== 'hazard' || r.outcome === 'abandoned') fail(`bw-m2: the skip did not cross the hazard (${JSON.stringify(r)})`)
    await settleOnMap(page, 'bw-m2')
    await expectHere(page, 'bw-m2')
    log(`bw-m2 hazard: crossed by the skip seam (${r.outcome}), back on the map`)
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
    await runExpoExport()
    const { server, baseUrl } = await startStaticServer(EXPORT_DIR)
    log(`static server at ${baseUrl}`)

    const { chromium } = await import('playwright')
    const launchOptions = { headless: true }
    if (process.env.MAP_WALK_E2E_CHROME) launchOptions.executablePath = process.env.MAP_WALK_E2E_CHROME
    const browser = await chromium.launch(launchOptions)
    const pageErrors = []
    try {
        const context = await browser.newContext({ viewport: VIEWPORT, hasTouch: false })
        const page = await context.newPage()
        page.on('pageerror', (err) => {
            pageErrors.push(err.message)
            console.error('map-walk-e2e: pageerror', err.message)
        })
        await newGame(page, baseUrl)
        // The windmill's one road leads to the first fight.
        await skipFight(page, 'bw-w2')
        await rest(page)
        // The player walks the roads: back to the crossroads, down the south fork.
        await walkBack(page, 'bw-w2')
        await skipFight(page, 'bw-m1')
        await hazard(page)
        await lootCache(page)
        // Out of the dead end the way it was entered, to the field road.
        for (const id of ['bw-m2', 'bw-m1', 'bw-w2']) await walkBack(page, id)
        await fight(page)
        if (pageErrors.length) fail(`${pageErrors.length} page error(s) during the walk`)
        await context.close()
        log('ALL PASS — new game, fight, rest, fight, hazard, cache and a played fight, node to node')
    } finally {
        await browser.close()
        server.close()
    }
}

main().catch((err) => {
    console.error('map-walk-e2e: aborted —', err.message)
    process.exit(process.exitCode || 3)
})
