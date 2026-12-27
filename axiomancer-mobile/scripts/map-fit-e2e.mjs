#!/usr/bin/env node
// scripts/map-fit-e2e.mjs
//
// The map's overlays in a real browser, at 390 by 844 and 360 by 740.
//
// Boots the exported web build on a state fixture and checks with
// `scripts/lib/map-fit.mjs`:
//   - with an errand taken: its text is whole on two lines at most, and the
//     errand's eye covers neither the text, the count nor the recentre button;
//   - the eye touched: every lamp and the goal stand on the free part of the
//     map; touched again: no lamp burns;
//   - a boss's door tapped below its level: the travel panel is whole, with its
//     warning and both buttons.
//
// Usage:
//   npm run e2e:map-fit                          # export + run
//   AXM_FORCE_EXPORT=1 npm run e2e:map-fit       # re-export (else .smoke-dist is reused on a stamp hit)
//   MAP_FIT_SHOTS=dir ...                        # also save a screenshot of each look
//
// Exit codes: 0 = fits at both sizes · 1 = a problem found · 3 = boot failure.

import { mkdir } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { startStaticServer } from './critique-drive.mjs'
import { injectStateFixture } from './fixture-injector.mjs'
import { MAP_VIEWPORTS, doorFitProblems, errandFitProblems, litWayProblems, readMap } from './lib/map-fit.mjs'
import { waitForReady } from './lib/page-ready.mjs'
import { ensureWebExport } from './lib/web-export.mjs'
import { launchBrowser } from './smoke-screens.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const EXPORT_DIR = resolve(__dirname, '..', '.smoke-dist')

const log = (msg) => console.log(`map-fit-e2e: ${msg}`)
const problemsFound = []

/** Opens the map on `fixture` at one size, runs `check` on it, and records what it finds. */
async function onMap(browser, baseUrl, viewport, fixture, check) {
    const at = `${viewport.width}x${viewport.height}`
    // Reduced motion lights every lamp at once and holds the camera still.
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    const errors = []
    try {
        await injectStateFixture(context, fixture)
        const page = await context.newPage()
        page.on('pageerror', (e) => errors.push(e.message))
        await page.goto(`${baseUrl}/exploration`, { waitUntil: 'networkidle', timeout: 30_000 })
        await page.getByTestId('map-recenter').filter({ visible: true }).first().waitFor({ state: 'visible', timeout: 15_000 })
        await waitForReady(page)
        const shots = process.env.MAP_FIT_SHOTS
        if (shots) await mkdir(shots, { recursive: true })
        await check(page, async (name, problems) => {
            for (const p of problems) problemsFound.push(`${at} ${name}: ${p}`)
            log(`${at} ${name}: ${problems.length === 0 ? 'fits' : `${problems.length} problem(s)`}`)
            if (shots) await page.screenshot({ path: join(shots, `map-${name}-${at}.png`) })
        })
        if (errors.length > 0) problemsFound.push(`${at}: page errors: ${errors.join(' | ')}`)
    } finally {
        await context.close()
    }
}

/** The quest card with its eye, the way lit, and the way put out. */
async function checkErrand(viewport, page, report) {
    const eye = page.getByTestId('errand-eye').filter({ visible: true }).first()
    await eye.waitFor({ state: 'visible', timeout: 10_000 })
    await report('errand', errandFitProblems(await readMap(page), viewport))
    await eye.click()
    await page.getByTestId('way-lamp').first().waitFor({ state: 'attached', timeout: 10_000 }).catch(() => {})
    await page.waitForTimeout(400)
    await report('lit', litWayProblems(await readMap(page), viewport))
    await eye.click()
    await page.waitForTimeout(400)
    const left = (await readMap(page)).lamps.length
    await report('put-out', left === 0 ? [] : [`${left} lamps still burn`])
}

/** The travel panel at a boss's door, the player under its level. */
async function checkDoor(viewport, page, report) {
    // Through the DOM: the node may lie past the edge of the opening frame.
    await page.evaluate(() => document.querySelector('[data-testid="node-bw-k2"]').click())
    await page.getByTestId('node-confirm-warning').first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {})
    await report('boss-door', doorFitProblems(await readMap(page), viewport))
}

async function main() {
    const exported = await ensureWebExport({ outDir: EXPORT_DIR, log })
    if (!exported.ok) {
        console.error('map-fit-e2e: expo export failed')
        process.exit(3)
    }
    const { server, baseUrl } = await startStaticServer(EXPORT_DIR)
    let browser = null
    try {
        const { chromium } = await import('playwright')
        browser = await launchBrowser(chromium, process.env)
        for (const viewport of MAP_VIEWPORTS) {
            await onMap(browser, baseUrl, viewport, 'apprentice-bw-errand', (page, report) => checkErrand(viewport, page, report))
            await onMap(browser, baseUrl, viewport, 'l5-bw-saint-door', (page, report) => checkDoor(viewport, page, report))
        }
    } finally {
        if (browser) await browser.close().catch(() => {})
        server.close()
    }
    if (problemsFound.length > 0) {
        for (const p of problemsFound) console.error(`map-fit-e2e: FAIL ${p}`)
        process.exitCode = 1
        return
    }
    log('the overlays fit at both sizes')
}

main().catch((err) => {
    console.error(`map-fit-e2e: boot failure: ${err?.message ?? err}`)
    process.exitCode = 3
})
