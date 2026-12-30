#!/usr/bin/env node
// scripts/fixture-e2e.mjs
//
// State-fixture boot — browser-driven end-to-end proof (2026-09-07).
//
// Boots the exported web build five ways and asserts what the player
// sees, so the UI half of `docs/state-fixtures.md` is evidenced by the
// same registry the CLI's `--fixture` flag boots from:
//
//   A. URL deep link  `/exploration?fixture=sage-bw-door-gate` (dev tools
//      forced) → the exploration map opens with bw-k1 as the live node.
//   B. Init-script global with an INLINE fixture carrying `arrive: true`
//      → `<FixtureBoot>` fires the node event and `<EventGate>` lands on
//      `/cutscene` cold.
//   C. Fallback: an unknown id (`?fixture=no-such-fixture`) is ignored →
//      the fresh-game map opens with bw-k1 NOT live and no runtime error.
//   D. Three screens a player finishes at the foot of (`foot-fit.mjs`): the
//      longest victory page (`/devvictory`), the owed card pick and the
//      Shop's removal list. Their buttons are whole and in view at 360x740
//      and 390x844, with the page at its top and at its end.
//   E. `/deck?fixture=deck-full`, 390 and 360 wide → every card's two lines
//      are on the Deck tab whole: no word broken, nothing past its column
//      or its row (jest lays no text out, so this is where that is seen).
//
// The production gate (`isDevToolsEnabled()` false → any request ignored)
// is pinned by the Jest suite `state/e2e/state-fixture.engine.test.ts`; a
// `BUILD_PROFILE=preview` export bakes `devToolsEnabled: true`, so the
// gate cannot be exercised against this bundle.
//
// Usage:
//   node scripts/fixture-e2e.mjs                 # export + run
//   AXM_FORCE_EXPORT=1 node scripts/...       # re-export (else .smoke-dist is reused on a stamp hit)
//   FIXTURE_E2E_CHROME=/path/to/chrome ...       # custom browser binary
//
// Exit codes: 0 = all five cases pass · 1 = assertion failed ·
// 3 = boot failure (export / server / browser).

import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, dirname, join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { forceDevTools, injectStateFixture } from './fixture-injector.mjs'
import { footFits } from './foot-fit.mjs'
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
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
}

const log = (msg) => console.log(`fixture-e2e: ${msg}`)
function fail(msg) {
    console.error(`fixture-e2e: FAIL — ${msg}`)
    process.exitCode = 1
    throw new Error(msg)
}

// ---------------------------------------------------------------------------
// Export + static server (mirrors scripts/hazard-e2e.mjs)
// ---------------------------------------------------------------------------

async function runExpoExport() {
    const r = await ensureWebExport({ outDir: EXPORT_DIR, log })
    if (!r.ok) { console.error('fixture-e2e: expo export failed'); process.exit(3) }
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
// Assertions
// ---------------------------------------------------------------------------

/** The exploration map marks the live node's accessibility label with "here". */
async function expectLiveNode(page, nodeId, label) {
    const node = page.getByTestId(`node-${nodeId}`)
    await node.waitFor({ state: 'visible', timeout: 20000 }).catch(() => fail(`${label}: node-${nodeId} never rendered`))
    const aria = await node.getAttribute('aria-label')
    if (!aria || !/, here(?:,|$)/.test(aria)) fail(`${label}: node-${nodeId} is not the live node (aria-label: ${aria})`)
    log(`${label}: node-${nodeId} is the live node ✔`)
}

function trackErrors(page, bucket) {
    page.on('pageerror', (e) => bucket.push(`pageerror: ${e.message}`))
    page.on('console', (m) => { if (m.type() === 'error') bucket.push(`console: ${m.text()}`) })
}

async function caseUrlDeepLink(browser, baseUrl) {
    const context = await browser.newContext({ viewport: VIEWPORT })
    const errors = []
    try {
        await forceDevTools(context)
        const page = await context.newPage()
        trackErrors(page, errors)
        await page.goto(`${baseUrl}/exploration?fixture=sage-bw-door-gate`, { waitUntil: 'networkidle', timeout: 30000 })
        await expectLiveNode(page, 'bw-k1', 'A (url deep link)')
        // The settled keep gate opens its road on: the chapter boss is a road away.
        const boss = await page.getByTestId('node-bw-k2').getAttribute('aria-label')
        if (!boss || !boss.includes('open')) fail(`A: bw-k2 should be open after placement (aria-label: ${boss})`)
    } finally {
        await context.close()
    }
    if (errors.length) fail(`A: runtime errors\n  ${errors.join('\n  ')}`)
}

async function caseInlineArrive(browser, baseUrl) {
    const context = await browser.newContext({ viewport: VIEWPORT })
    const errors = []
    try {
        await injectStateFixture(context, {
            id: 'e2e-inline-arrive',
            seed: 'fixture-e2e-inline',
            preset: 'apprentice',
            world: { continent: 'coastal-continent', map: 'breakwater', node: 'bw-w2' },
            arrive: true,
            stagedEvent: { kind: 'cutscene', lines: ['A placeholder line.'] },
        })
        const page = await context.newPage()
        trackErrors(page, errors)
        await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle', timeout: 30000 })
        await page.waitForURL((url) => url.pathname.endsWith('/cutscene'), { timeout: 20000 })
            .catch(() => fail(`B (inline + arrive): expected /cutscene, got ${page.url()}`))
        log('B (inline + arrive): landed on /cutscene cold ✔')
    } finally {
        await context.close()
    }
    if (errors.length) fail(`B: runtime errors\n  ${errors.join('\n  ')}`)
}

async function caseUnknownIdFallback(browser, baseUrl) {
    const context = await browser.newContext({ viewport: VIEWPORT })
    const errors = []
    try {
        await forceDevTools(context)
        const page = await context.newPage()
        trackErrors(page, errors)
        await page.goto(`${baseUrl}/exploration?fixture=no-such-fixture`, { waitUntil: 'networkidle', timeout: 30000 })
        // A fresh game boots (title / arrival flow — whatever the new-player
        // path renders); the boss-gate fixture's node must NOT be live and
        // the app must have painted something.
        await page.waitForTimeout(1500)
        const text = await page.evaluate(() => document.body?.innerText?.trim() ?? '')
        if (text.length === 0) fail('C (unknown id): the app rendered nothing')
        const bwK1 = page.getByTestId('node-bw-k1')
        const aria = (await bwK1.count()) > 0 ? await bwK1.first().getAttribute('aria-label') : null
        if (aria && /, here(?:,|$)/.test(aria)) fail(`C (unknown id): a fixture was applied (bw-k1 aria-label: ${aria})`)
        log('C (unknown id → fresh game): request ignored, app painted, no crash ✔')
    } finally {
        await context.close()
    }
    // The fallback is LOGGED as an error on purpose (`persistence/fixture-boot-failed`)
    // so a harness can see why its request was dropped; that one line is the
    // expected evidence, anything else is a real runtime error.
    const expected = errors.filter((e) => e.includes('fixture-boot-failed'))
    const unexpected = errors.filter((e) => !e.includes('fixture-boot-failed'))
    if (expected.length === 0) fail('C: the fallback did not log persistence/fixture-boot-failed')
    if (unexpected.length) fail(`C: runtime errors\n  ${unexpected.join('\n  ')}`)
}

/** The screens whose finishing buttons stand at the foot, and how a cold boot reaches each. */
const FOOTS = [
    {
        what: 'D (victory, an elite\'s, the longest page)', url: '/devvictory?elite=1&line=long&levelled=1&fixture=fresh-start',
        scroll: 'combat-rewards-scroll', buttons: ['combat-reward-skip', 'combat-reward-confirm', 'combat-reward-upgrade-open'],
    },
    {
        what: 'D (owed card pick)', url: '/exploration?fixture=apprentice-owed-cards',
        scroll: 'combat-rewards-scroll', buttons: ['combat-reward-skip', 'combat-reward-confirm'],
    },
    {
        what: 'D (shop removal list)', url: '/exploration?fixture=wanderer-bw-blacksmith', press: ['village-open-shop', 'village-remove'],
        scroll: 'village-shop-scroll', buttons: ['village-remove-cancel'],
    },
]

async function caseButtonsInView(browser, baseUrl) {
    for (const { what, url, press = [], scroll, buttons } of FOOTS) {
        const context = await browser.newContext({ viewport: VIEWPORT })
        const errors = []
        try {
            await forceDevTools(context)
            const page = await context.newPage()
            trackErrors(page, errors)
            await page.goto(`${baseUrl}${url}`, { waitUntil: 'networkidle', timeout: 30000 })
            for (const id of press) {
                await page.getByTestId(id).waitFor({ state: 'visible', timeout: 20000 }).catch(() => fail(`${what}: ${id} never rendered`))
                await page.getByTestId(id).click({ force: true, timeout: 5000 })
            }
            await page.getByTestId(buttons[0]).waitFor({ state: 'visible', timeout: 20000 }).catch(() => fail(`${what}: ${buttons[0]} never rendered`))
            await footFits(page, what, scroll, buttons, { sleep: (ms) => page.waitForTimeout(ms), fail, log })
        } finally {
            await context.close()
        }
        if (errors.length) fail(`${what}: runtime errors\n  ${errors.join('\n  ')}`)
    }
}

/**
 * Every deck row's lines, as the browser laid them out: a word that sits on two
 * rows was broken, and a word outside its column or its row is cut or covered.
 */
function readDeckRows() {
    const faults = []
    const lines = [...document.querySelectorAll('[data-testid^="deck-no-die-"], [data-testid^="deck-with-die-"]')]
    for (const line of lines) {
        const id = line.getAttribute('data-testid')
        const style = getComputedStyle(line)
        if (style.textOverflow === 'ellipsis' || !['none', ''].includes(style.webkitLineClamp)) faults.push(`${id}: the line can be cut short`)
        const column = line.parentElement.getBoundingClientRect()
        const row = line.closest('[data-testid^="deck-card-"]').getBoundingClientRect()
        const node = line.firstChild
        for (const word of node.data.matchAll(/\S+/g)) {
            const range = document.createRange()
            range.setStart(node, word.index)
            range.setEnd(node, word.index + word[0].length)
            const box = range.getBoundingClientRect()
            if (new Set([...range.getClientRects()].map((r) => Math.round(r.bottom))).size > 1) faults.push(`${id}: "${word[0]}" is broken over two rows`)
            if (box.left < column.left - 1 || box.right > column.right + 1 || box.right > window.innerWidth) faults.push(`${id}: "${word[0]}" runs out of its column`)
            if (box.top < row.top || box.bottom > row.bottom) faults.push(`${id}: "${word[0]}" runs out of its row`)
        }
    }
    const rows = document.querySelectorAll('[data-testid^="deck-row-"]').length
    return { faults, rows, noDie: lines.filter((l) => l.getAttribute('data-testid').startsWith('deck-no-die-')).length, lines: lines.length }
}

async function caseDeckLinesUncut(browser, baseUrl, width) {
    const label = `E (deck lines, ${width} wide)`
    const context = await browser.newContext({ viewport: { ...VIEWPORT, width } })
    const errors = []
    try {
        await forceDevTools(context)
        const page = await context.newPage()
        trackErrors(page, errors)
        await page.goto(`${baseUrl}/deck?fixture=deck-full`, { waitUntil: 'networkidle', timeout: 30000 })
        await page.getByTestId('deck-ledger').waitFor({ state: 'visible', timeout: 20000 }).catch(() => fail(`${label}: the deck never rendered`))
        await page.evaluate(() => document.fonts.ready)
        const face = await page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Rosarivo_400Regular') && f.status === 'loaded'))
        if (!face) fail(`${label}: the rules face is not loaded, so nothing here is measured`)
        const summary = await page.getByTestId('deck-summary').innerText()
        const different = Number(summary.match(/(\d+) different/)?.[1])
        const { faults, rows, noDie, lines } = await page.evaluate(readDeckRows)
        if (!(different > 100) || rows !== different) fail(`${label}: ${rows} rows for ${different} different cards`)
        if (noDie !== rows) fail(`${label}: ${rows - noDie} rows have no "No die" line`)
        if (faults.length) fail(`${label}: ${faults.length} faults\n  ${faults.slice(0, 20).join('\n  ')}`)
        log(`${label}: ${lines} lines of ${rows} cards, no word cut ✔`)
    } finally {
        await context.close()
    }
    if (errors.length) fail(`${label}: runtime errors\n  ${errors.join('\n  ')}`)
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
    await runExpoExport()
    const { server, baseUrl } = await startStaticServer(EXPORT_DIR)
    let browser = null
    try {
        const { chromium } = await import('playwright')
        browser = await chromium.launch({ executablePath: process.env.FIXTURE_E2E_CHROME || undefined })
        await caseUrlDeepLink(browser, baseUrl)
        await caseInlineArrive(browser, baseUrl)
        await caseUnknownIdFallback(browser, baseUrl)
        await caseButtonsInView(browser, baseUrl)
        for (const width of [390, 360]) await caseDeckLinesUncut(browser, baseUrl, width)
        log('all five cases passed')
    } finally {
        if (browser) await browser.close().catch(() => {})
        server.close()
    }
}

main().catch((err) => {
    if (process.exitCode !== 1) {
        console.error(`fixture-e2e: boot failure — ${err?.message ?? err}`)
        process.exitCode = 3
    }
})
