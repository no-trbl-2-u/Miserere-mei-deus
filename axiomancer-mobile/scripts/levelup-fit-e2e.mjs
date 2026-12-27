#!/usr/bin/env node
// scripts/levelup-fit-e2e.mjs
//
// The Character page and its level-up sheet in a real browser, at 390 by 844
// and 360 by 740.
//
// Boots the exported web build on `/devlevelup?points=2` (a dev route that
// leaves two points to spend and opens the Character tab) and checks the page
// with `scripts/lib/levelup-fit.mjs`: the arch, the level, the name, VITAE, the
// three stats and the Ascend bar are whole and nothing scrolls, and each stat
// icon has bright pixels in the picture. Then it taps ASCEND, lets the three
// small arches finish growing, and checks the sheet:
//   - COMMIT, keep deliberating and all six plus and minus buttons are whole
//     on screen, the plus and minus at least 44 by 38;
//   - the sheet covers the whole Character page;
//   - nothing in the sheet, nor the document, scrolls;
// the moment the sheet opens, after one point is spent and after both are
// (each control where it was at the opening), then that COMMIT is live.
//
// Usage:
//   npm run e2e:levelup                          # export + run
//   AXM_FORCE_EXPORT=1 npm run e2e:levelup       # re-export (else .smoke-dist is reused on a stamp hit)
//   LEVELUP_E2E_CHROME=/path/to/chrome ...       # custom browser binary
//   LEVELUP_E2E_SHOTS=dir ...                    # also save a screenshot of each look
//
// Exit codes: 0 = fits at both sizes · 1 = a problem found · 3 = boot failure.

import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { mkdir, readFile, stat } from 'node:fs/promises'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { PNG } from 'pngjs'

import { forceDevTools } from './fixture-injector.mjs'
import {
    LEVELUP_VIEWPORTS, STAT_GLYPHS, altarpieceProblems, brightShare, levelUpFitProblems, readAltarpiece, readLevelUp,
} from './lib/levelup-fit.mjs'
import { waitForReady } from './lib/page-ready.mjs'
import { ensureWebExport } from './lib/web-export.mjs'
import { FALLBACK_CHROME } from './playtest-session.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const EXPORT_DIR = resolve(__dirname, '..', '.smoke-dist')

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

const log = (msg) => console.log(`levelup-fit-e2e: ${msg}`)
const problemsFound = []

async function isFile(path) {
    try {
        return (await stat(path)).isFile()
    } catch {
        return false
    }
}

/** Serves the export, falling back to index.html for app routes. */
function startStaticServer(rootDir) {
    return new Promise((resolveServer, rejectServer) => {
        const server = createServer(async (req, res) => {
            try {
                let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
                if (pathname.endsWith('/')) pathname += 'index.html'
                const filePath = join(rootDir, pathname)
                if (!filePath.startsWith(rootDir)) {
                    res.statusCode = 403
                    return res.end('forbidden')
                }
                const candidates = [filePath, join(filePath, 'index.html'), join(rootDir, `${pathname}.html`)]
                let chosen = join(rootDir, 'index.html')
                for (const c of candidates) {
                    if (await isFile(c)) {
                        chosen = c
                        break
                    }
                }
                res.setHeader('content-type', MIME[extname(chosen)] ?? 'application/octet-stream')
                res.end(await readFile(chosen))
            } catch (err) {
                res.statusCode = 500
                res.end(String(err))
            }
        })
        server.listen(0, '127.0.0.1', () => resolveServer({ server, baseUrl: `http://127.0.0.1:${server.address().port}` }))
        server.on('error', rejectServer)
    })
}

async function launch(chromium) {
    const executablePath = process.env.LEVELUP_E2E_CHROME || undefined
    try {
        return await chromium.launch({ executablePath })
    } catch (error) {
        if (executablePath || !existsSync(FALLBACK_CHROME)) throw error
        return chromium.launch({ executablePath: FALLBACK_CHROME })
    }
}

/** Opens the sheet at one size and checks it at each look. */
async function checkAt(browser, baseUrl, viewport) {
    const at = `${viewport.width}x${viewport.height}`
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 })
    const errors = []
    try {
        await forceDevTools(context)
        await context.addInitScript(() => { globalThis.__AXM_FIXTURE__ = 'fresh-start' })
        const page = await context.newPage()
        page.on('pageerror', (e) => errors.push(e.message))
        await page.goto(`${baseUrl}/devlevelup?points=2`, { waitUntil: 'networkidle', timeout: 30_000 })
        await page.waitForURL((u) => u.pathname.endsWith('/character'), { timeout: 15_000 })
        await waitForReady(page)
        const shots = process.env.LEVELUP_E2E_SHOTS
        if (shots) await mkdir(shots, { recursive: true })
        const glyphs = {}
        for (const id of STAT_GLYPHS) {
            const icon = page.getByTestId(id).filter({ visible: true }).first()
            glyphs[id] = (await icon.count()) > 0 ? brightShare(PNG.sync.read(await icon.screenshot())) : 0
        }
        const altarpiece = altarpieceProblems({ ...(await readAltarpiece(page)), glyphs })
        for (const p of altarpiece) problemsFound.push(`${at} altarpiece: ${p}`)
        log(`${at} altarpiece: ${altarpiece.length === 0 ? 'fits' : `${altarpiece.length} problem(s)`}`
            + `, icons ${STAT_GLYPHS.map((id) => `${Math.round(glyphs[id] * 100)}%`).join(' ')} bright`)
        if (shots) await page.screenshot({ path: join(shots, `levelup-${at}-altarpiece.png`) })

        await page.getByTestId('ascend-bar').filter({ visible: true }).first().click()
        await page.getByTestId('levelup-modal').filter({ visible: true }).first().waitFor({ state: 'visible', timeout: 10_000 })
        // The panels grow for half a second before they stand still.
        await page.waitForTimeout(900)

        const look = async (name, before) => {
            const seen = await readLevelUp(page)
            const problems = levelUpFitProblems(seen, viewport, before)
            for (const p of problems) problemsFound.push(`${at} ${name}: ${p}`)
            const commit = seen.controls['levelup-modal-commit']
            log(`${at} ${name}: ${problems.length === 0 ? 'fits' : `${problems.length} problem(s)`}`
                + (commit ? `, COMMIT ${Math.round(commit.y)} to ${Math.round(commit.y + commit.height)} of ${viewport.height}` : ''))
            if (shots) await page.screenshot({ path: join(shots, `levelup-${at}-${name}.png`) })
            return seen.controls
        }
        const press = async (id) => {
            await page.locator(`[data-testid="levelup-modal"] [data-testid="${id}"]`).filter({ visible: true }).first().click()
            await page.waitForTimeout(150)
        }

        const opened = await look('opened', null)
        await press('levelup-modal-inc-body')
        await look('one-spent', opened)
        await press('levelup-modal-inc-heart')
        await look('all-spent', opened)
        const live = await page.locator('[data-testid="levelup-modal"] [data-testid="levelup-modal-commit"]').first().getAttribute('aria-disabled')
        if (live === 'true') problemsFound.push(`${at}: COMMIT is still dark with every point spent`)
        if (errors.length > 0) problemsFound.push(`${at}: page errors: ${errors.join(' | ')}`)
    } finally {
        await context.close()
    }
}

async function main() {
    const exported = await ensureWebExport({ outDir: EXPORT_DIR, log })
    if (!exported.ok) {
        console.error('levelup-fit-e2e: expo export failed')
        process.exit(3)
    }
    const { server, baseUrl } = await startStaticServer(EXPORT_DIR)
    let browser = null
    try {
        const { chromium } = await import('playwright')
        browser = await launch(chromium)
        for (const viewport of LEVELUP_VIEWPORTS) await checkAt(browser, baseUrl, viewport)
    } finally {
        if (browser) await browser.close().catch(() => {})
        server.close()
    }
    if (problemsFound.length > 0) {
        for (const p of problemsFound) console.error(`levelup-fit-e2e: FAIL ${p}`)
        process.exitCode = 1
        return
    }
    log('the page and the sheet fit at both sizes, before and after spending, and nothing scrolls')
}

main().catch((err) => {
    console.error(`levelup-fit-e2e: boot failure: ${err?.message ?? err}`)
    process.exitCode = 3
})
