#!/usr/bin/env node
// scripts/smoke-screens.mjs
//
// Visual smoke gate: boot the web build, visit every primary route,
// capture a screenshot, diff against the committed baseline. Surfaces
// the "Character crash" / blank-screen / unintended UI change class
// of regressions that hermetic Jest can't see.
//
// Exit contract (mirrors deploy-check.mjs):
//   exit 0  →  all routes match baseline (within threshold)
//   exit 1  →  one or more routes differ; review + maybe approve
//   exit 2  →  baseline missing for one or more routes (first-run / new route)
//   exit 3  →  config / boot failure (expo export / browser / server)
//   exit 4  →  SMOKE_RUNS=<n>: a route's n captures were not byte-identical
//              (the gate cannot judge a nondeterministic screen; fix that first)
//   SMOKE_CHROME=/path/to/chrome  custom browser binary · AXM_FORCE_EXPORT=1  re-export
//   (otherwise .smoke-dist is reused when its stamp matches the tree, lib/web-export.mjs)
//   SMOKE_RUNS=5  load and shoot every route 5 times, exit 4 on any that differ
//   SMOKE_ONLY=devpuzzle-board,hazard-board  shoot and diff only these routes
//   (the shots a change moves; on a renderer unlike the baselines' every
//   route drifts, so the full run's exit code says nothing about the change)
//   With neither SMOKE_ONLY nor SMOKE_ROUTES=all, a run shoots only the routes
//   the paths changed since the merge-base with origin/main map to, failing
//   closed to all (lib/smoke-routes-for.mjs). CI passes SMOKE_ROUTES=all.
//   SMOKE_SLATE=pale-stone  shoot the routes in the slate look, in that theme
//   (or `on`), into screenshots/slate/<theme>/. Nothing is compared and no
//   baseline is touched: exit 0 unless a route fails to load (slate-injector.mjs)
//   Every run writes screenshots/visual-summary.json (routes, counts, timings)
//   and, under CI, the same table to $GITHUB_STEP_SUMMARY (visual-report.mjs).
//
// When a diff is real and expected, run:
//   npm run baseline:approve
// to copy current → baseline. Commit the baseline PNGs alongside the
// change that produced them so the next run is green.

import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir, copyFile, readdir, stat } from 'node:fs/promises'
import { appendFileSync, existsSync, writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { resolve, dirname, join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { injectMinigameSeeds } from './minigame-seed-injector.mjs'
import { forceDevTools } from './fixture-injector.mjs'
import { injectSlate, parseSlateRequest } from './slate-injector.mjs'
import { enterLiveFight } from './live-fight-entry.mjs'
import { waitForReady } from './lib/page-ready.mjs'
import { ensureWebExport } from './lib/web-export.mjs'
import { changedPaths, chooseRoutes } from './lib/smoke-routes-for.mjs'
import { FALLBACK_CHROME } from './playtest-session.mjs'
import { buildVisualSummary, renderStepSummary } from './visual-report.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(__dirname, '..')

// ---------------------------------------------------------------------------
// Config — also re-exported for the hermetic test
// ---------------------------------------------------------------------------
/**
 * The board's brass places, one testID each: S-03 the intent badge
 * (`combat-intent` is the badge's wrapper; `combat-intent-ring` is left off
 * because the seed-16 foe telegraphs and draws the disc, not the ring),
 * S-04 the conviction chip, S-05 the momentum chip, S-06 the player dock,
 * S-07 END, S-08 the player portrait (the medallion) and S-09 the player
 * VITAE bar. All seven render on a fight's opening board.
 */
export const BOARD_PLACES = [
    'combat-intent',
    'combat-conviction',
    'combat-momentum-v2',
    'combat-rail',
    'combat-end-phase',
    'combat-player-medallion',
    'combat-rail-vitae-bar',
]

/**
 * The level-up sheet's controls: COMMIT, keep deliberating, and the plus and
 * minus of each of the three arches.
 */
export const LEVELUP_PLACES = [
    'levelup-modal-commit',
    'levelup-modal-deliberate',
    ...['heart', 'body', 'mind'].flatMap((s) => [`levelup-modal-inc-${s}`, `levelup-modal-dec-${s}`]),
]

export const ROUTES = [
    { name: 'root', path: '/' },
    { name: 'character', path: '/character' },
    { name: 'inventory', path: '/inventory' },
    // The satchel at both ends: a run's first moment as a character, and a bag
    // holding every weapon, armor and relic, its sets' panes coloured.
    { name: 'satchel-run-start', path: '/inventory', fixture: 'satchel-run-start', expectTestIds: ['satchel-window'] },
    { name: 'satchel-full', path: '/inventory', fixture: 'satchel-full', expectTestIds: ['satchel-window', 'satchel-set-defender', 'satchel-set-blood-price'] },
    { name: 'deck', path: '/deck' },
    { name: 'settings', path: '/settings' },
    { name: 'exploration', path: '/exploration' },
    // The errand's eye touched (`tapTestId`): the lamps burning along the road to it.
    { name: 'exploration-errand', path: '/exploration', fixture: 'apprentice-bw-errand', tapTestId: 'errand-eye', waitForTestId: 'way-lamps', expectTestIds: ['quest-tracker'] },
    // The boss's door tapped below its level: the travel panel with its warning.
    { name: 'exploration-boss-door', path: '/exploration', fixture: 'l5-bw-saint-door', tapTestId: 'node-bw-k2', waitForTestId: 'node-confirm-warning', expectTestIds: ['node-confirm-go', 'node-confirm-cancel'] },
    // The live fight holds only a staged fight, so it is entered through
    // /dev's encounter trigger with the engine seed pinned.
    { name: 'combat-encounter', path: '/combat-encounter', liveFight: true },
    // The same fight one click further: ENTER COMBAT pressed, the board shot with
    // its dice at rest. It waits on a testID for each brass place (spec 152's
    // S-03 to S-09), so a board missing one is a load-failed route that is never
    // re-stamped, and it carries a tighter diff line (0.1%) than the other routes
    // because the places are small. See screenshots/baseline/README.md.
    { name: 'combat-board', path: '/combat-encounter', liveFight: true, intoBoard: true, maxDiffRatio: 0.001, expectTestIds: BOARD_PLACES },
    // The reveal for an elite and for the boss, entered at their Breakwater nodes
    // by a fixture whose arrival stages the fight: the elite wears its chip, the
    // boss is the held title card. Both wait out the ink curtain.
    { name: 'combat-elite', path: '/exploration', fixture: 'wanderer-bw-elite-arrive', waitForPath: '/combat-encounter', waitForTestId: 'combat-reveal-chip' },
    { name: 'combat-boss', path: '/exploration', fixture: 'wanderer-bw-boss-arrive', waitForPath: '/combat-encounter', waitForTestId: 'combat-reveal-boss-card' },
    { name: 'memoir', path: '/memoir' },
    // The Story page on a new save: no beat told, so the empty line.
    { name: 'story', path: '/story', expectTestIds: ['story-empty'] },
    // The Foes ledger on a new save (every foe unmet: the silhouettes), and one
    // foe's entry page on the same save (its locked page).
    { name: 'foes', path: '/foes', expectTestIds: ['foes-grid'] },
    { name: 'foe-entry', path: '/foes/quay-crab?region=breakwater', expectTestIds: ['foe-entry-plate', 'foe-entry-story-locked'] },
    // THE APORIA act select (no session on a fresh boot).
    { name: 'labyrinth', path: '/labyrinth' },
    // State-gated screens (2026-09-08, docs/state-fixtures.md). These
    // routes are pushed by `<EventGate>` off game state and bounce when
    // there is none, so each boots from a registry fixture whose `arrive`
    // fires the node event; `waitForPath` is the route the gate pushes.
    // (The generic `/event` shell this comment used to wait on is
    // unreachable today — every paced kind has a dedicated screen.)
    // Fixture routes run in a second browser context with dev tools
    // forced, so the plain routes above keep their unforced baselines.
    { name: 'dialogue', path: '/exploration', fixture: 'apprentice-staged-dialogue', waitForPath: '/dialogue' },
    { name: 'village', path: '/exploration', fixture: 'wanderer-staged-village', waitForPath: '/village' },
    { name: 'cutscene', path: '/exploration', fixture: 'wanderer-staged-cutscene', waitForPath: '/cutscene', layerImagesIn: 'cutscene-skip' },
    // The quest card: the gate warden's offer at the keep gate, steps 1 to 3 turned in.
    { name: 'quest', path: '/exploration', fixture: 'wanderer-bw-keep-gate-offer', waitForPath: '/quest', waitForTestId: 'quest-offer' },
    // The gate warden turning the player away, and the chain's last card marked paid.
    { name: 'quest-locked', path: '/exploration', fixture: 'wanderer-bw-keep-gate-locked', waitForPath: '/quest', waitForTestId: 'quest-locked' },
    { name: 'quest-paid', path: '/exploration', fixture: 'wanderer-bw-bridge-paid', waitForPath: '/quest', waitForTestId: 'quest-card-paid' },
    // The lighthouse after step 2 paid on arrival with step 3 on offer: the turn-in line, then the offer line.
    { name: 'quest-two-lines', path: '/exploration', fixture: 'wanderer-bw-lighthouse-paid', waitForPath: '/quest', waitForTestId: 'quest-giver-line' },
    { name: 'travel', path: '/exploration', fixture: 'wanderer-bw-door-arrive', waitForPath: '/travel' },
    // The far bank's MOVE tapped (`tapTestId`): the chapter complete screen opens in place of the toast (CE1b).
    { name: 'chapter-complete', path: '/exploration', fixture: 'wanderer-bw-door-arrive', waitForPath: '/travel', tapTestId: 'travel-move', waitForTestId: 'chapter-complete', expectTestIds: ['chapter-complete-title', 'chapter-complete-stats', 'chapter-complete-continue'] },
    // The cave shortcut: the map zoomed on the Cave Face.
    { name: 'travel-cave', path: '/exploration', fixture: 'wanderer-bw-cave-mouth-arrive', waitForPath: '/travel' },
    // The live three-round hazard on its board: the fixture's arrival starts
    // the hazard (seed pinned by the minigame-seed injector), `hazardRoute`
    // picks the route, and the shot waits out the dice roll.
    // The injector pins a hazard id, and a pinned id keeps the three-round
    // board even on a Breakwater puzzle node (HP6c), so this shot is unchanged.
    { name: 'hazard-board', path: '/exploration', fixture: 'l30-bw-hazard-arrive', waitForPath: '/hazard', hazardRoute: 'risk' },
    // A Breakwater hazard (bw-m2) plays its puzzle (HP6c): `puzzleNode` drops
    // the injector's hazard-id pin so the node's own puzzle opens. The stakes
    // card with its one goal, and the board after Face it (no route select),
    // its dice at rest and its clock held.
    { name: 'hazard-puzzle-stakes', path: '/exploration', fixture: 'l30-bw-hazard-arrive', waitForPath: '/hazard', puzzleNode: true, waitForTestId: 'hazard-stakes' },
    { name: 'hazard-puzzle-node', path: '/exploration', fixture: 'l30-bw-hazard-arrive', waitForPath: '/hazard', puzzleNode: true, hazardPuzzle: true },
    // The shared card-upgrade screen, the string of beads (spec 127, UP1j A17),
    // at the rest site: the fixture's arrival opens /rest, `tapTestId` picks
    // UPGRADE A CARD, and the shot waits for HOLD and the way back under it.
    { name: 'rest-upgrade', path: '/exploration', fixture: 'apprentice-bw-rest', waitForPath: '/rest', tapTestId: 'rest-choice-offer-upgrade', expectTestIds: ['card-upgrade-sheet', 'card-upgrade-figure', 'card-upgrade-centre', 'card-upgrade-hold', 'rest-upgrade-back'] },
    // The same screen on a rare card at two upgrades: three gold corners and the
    // foil on the new face, the old one half behind it. Reduced motion holds both still.
    { name: 'rest-upgrade-foil', path: '/exploration', fixture: 'apprentice-bw-rest-foil', waitForPath: '/rest', tapTestId: 'rest-choice-offer-upgrade', expectTestIds: ['card-upgrade-sheet', 'card-upgrade-preview', 'combat-card-face-gold-topRight', 'combat-card-face-foil-art'] },
    // The cave cache (cw-6, T's action lines), seed pinned by the injector (plan 174, A6):
    // the choice, then each TAKE tapped (`tapTestId`) to its outcome.
    { name: 'cache', path: '/exploration', fixture: 'apprentice-cw-cache', waitForPath: '/cache', expectTestIds: ['cache-choice-offer-card', 'cache-choice-offer-item'] },
    { name: 'cache-goods', path: '/exploration', fixture: 'apprentice-cw-cache', waitForPath: '/cache', tapTestId: 'cache-choice-offer-item', expectTestIds: ['cache-outcome', 'cache-claim'] },
    { name: 'cache-card', path: '/exploration', fixture: 'apprentice-cw-cache', waitForPath: '/cache', tapTestId: 'cache-choice-offer-card', expectTestIds: ['cache-outcome-card', 'cache-claim'] },
    // The boat sheds cache (bw-d2): the longest Chapter 1 cache text on the harbour quay scene,
    // the chest standing in front (337.3); the hoard, then the card moment with the scene alone.
    { name: 'cache-sheds', path: '/exploration', fixture: 'apprentice-bw-sheds-cache', waitForPath: '/cache', expectTestIds: ['cache-scene', 'cache-choice-offer-card', 'cache-choice-offer-item'] },
    { name: 'cache-sheds-goods', path: '/exploration', fixture: 'apprentice-bw-sheds-cache', waitForPath: '/cache', tapTestId: 'cache-choice-offer-item', expectTestIds: ['cache-scene', 'cache-outcome', 'cache-claim'] },
    { name: 'cache-sheds-card', path: '/exploration', fixture: 'apprentice-bw-sheds-cache', waitForPath: '/cache', tapTestId: 'cache-choice-offer-card', expectTestIds: ['cache-scene', 'cache-outcome-card', 'cache-claim'] },
    // The full-screen moment after a first death; `preview=1` shows it on a
    // dev build (a real revive arms it in memory), hence the forced context.
    { name: 'death-return', path: '/death-return?preview=1', fixture: 'fresh-start' },
    // The post-fight summary on a lost fight, with its cause line:
    // a dev route mounts the panel from a fixed summary.
    { name: 'defeat-panel', path: '/devdefeat', fixture: 'fresh-start', expectTestIds: ['defeat-screen', 'defeat-cause', 'defeat-last', 'combat-summary-close'] },
    // The victory screen, with a level-up and without one: a dev route
    // mounts it from a fixed fight, drawn at the level panel's settled end.
    { name: 'victory-levelled', path: '/devvictory?levelled=1', fixture: 'fresh-start', expectTestIds: ['combat-victory', 'victory-level-panel', 'combat-rewards', 'combat-reward-skip', 'combat-reward-confirm'] },
    { name: 'victory-plain', path: '/devvictory', fixture: 'fresh-start', expectTestIds: ['combat-victory', 'victory-level-panel', 'combat-rewards', 'combat-reward-skip', 'combat-reward-confirm'] },
    // A spared foe's end, on its longest page with a changed card for a gift: the
    // panel and CONTINUE stand under the words, which scroll. A dev route mounts
    // it from a fixed fight, the card not taken already burnt to its outline.
    { name: 'spared-end', path: '/devspare?gift=transform&line=long', fixture: 'fresh-start', expectTestIds: ['combat-summary-spare-reward', 'spared-card-gone', 'combat-summary-close'] },
    // The level-up triptych over the Character page: a dev route leaves one point
    // to spend and opens the tab, ASCEND tapped (`tapTestId`); COMMIT and all six
    // plus and minus buttons in the first shot.
    { name: 'levelup', path: '/devlevelup', fixture: 'fresh-start', waitForPath: '/character', tapTestId: 'ascend-bar', waitForTestId: 'levelup-modal', expectTestIds: LEVELUP_PLACES },
    // The full-screen moment after a run end (CH1j); `preview=1` shows it on a dev build.
    { name: 'game-over', path: '/game-over?slot=1&preview=1', fixture: 'fresh-start' },
    // Dev-menu HAZARD PUZZLES on the puzzle board the map's nodes play (a dev
    // route, so it needs the forced dev-tools context a fixture route gets):
    // the hard demo's board, and its outcome panel after an immediate confirm,
    // which waits out his walk.
    // The board opens with the live dice roll, so its shot waits it out.
    // The list: the three demos, then the candidates grouped by intended band.
    { name: 'devpuzzle-list', path: '/devpuzzle', fixture: 'fresh-start' },
    { name: 'devpuzzle-board', path: '/devpuzzle?id=demo-undercroft-hard&route=risk&paused=1', fixture: 'fresh-start', settleRoll: true },
    { name: 'devpuzzle-outcome', path: '/devpuzzle?id=demo-undercroft-hard&route=risk&confirm=1', fixture: 'fresh-start', waitForTestId: 'hazard-puzzle-outcome' },
    // The hazard road's gallery (341.3, a dev route): the seven goals and the odd
    // cases as thumbnails, then River meadow at full width with a gold half up.
    { name: 'hazard-roads', path: '/devart/roads', fixture: 'fresh-start', expectTestIds: ['devart-roads-gallery', 'devart-road-short-road'] },
    { name: 'hazard-road', path: '/devart/roads?case=bw-m2', fixture: 'fresh-start', expectTestIds: ['devart-roads-one', 'hazard-road-preview', 'hazard-road-painting'] },
]

// 0.5% of pixels may differ before a route is flagged. Bumps catch
// anti-aliasing / font-subpixel noise without masking real UI shifts.
export const DIFF_THRESHOLD_RATIO = 0.005

/**
 * The routes a run shoots: all of them, or only those `only` names (a
 * comma list, as `SMOKE_ONLY` carries it). An unknown name throws, so a
 * typo never reads as a green run of nothing.
 *
 * @param {typeof ROUTES} routes every visual route.
 * @param {string | undefined} only comma-separated route names, or unset.
 */
export function selectRoutes(routes, only) {
    const names = (only ?? '').split(',').map((n) => n.trim()).filter(Boolean)
    if (names.length === 0) return routes
    const unknown = names.filter((n) => !routes.some((r) => r.name === n))
    if (unknown.length > 0) throw new Error(`SMOKE_ONLY names unknown route(s): ${unknown.join(', ')}`)
    return routes.filter((r) => names.includes(r.name))
}

/**
 * The routes this run shoots and the line that says why: `SMOKE_ONLY`, then
 * `SMOKE_ROUTES=all`, then the routes the branch's changed paths map to.
 *
 * @param {typeof ROUTES} routes every visual route.
 * @param {Record<string, string | undefined>} env the process environment.
 * @param {() => string[] | null} changed the changed paths, or null for all.
 */
export function routesForRun(routes, env, changed) {
    const choice = chooseRoutes(routes, { only: env.SMOKE_ONLY, routesEnv: env.SMOKE_ROUTES, changed })
    const picked = choice.names ? routes.filter((r) => choice.names.includes(r.name)) : selectRoutes(routes, env.SMOKE_ONLY)
    return { routes: picked, log: choice.log }
}

// Per-pixel sensitivity passed to pixelmatch. 0 = exact, 1 = ignore.
// 0.1 matches the pixelmatch default and is the sweet spot for fonts.
export const PIXELMATCH_THRESHOLD = 0.1

// Viewport — mobile iPhone-ish so the rendered surface stays close
// to the device target.
export const VIEWPORT = { width: 390, height: 844 }

export const BASELINE_DIR = resolve(REPO_ROOT, 'screenshots/baseline')
/** Engine seed for the live-fight capture, so its baseline is stable. */
const LIVE_FIGHT_SEED = 16
export const CURRENT_DIR = resolve(REPO_ROOT, 'screenshots/current')
/** Shots of the slate look, apart from `current/`, which baseline:approve copies. */
export const SLATE_DIR = resolve(REPO_ROOT, 'screenshots/slate')
export const DIFF_DIR = resolve(REPO_ROOT, 'screenshots/diff')
export const SUMMARY_PATH = resolve(REPO_ROOT, 'screenshots/visual-summary.json')

// ---------------------------------------------------------------------------
// Exit-code mapping — also re-exported for the hermetic test
// ---------------------------------------------------------------------------

export const EXIT = {
    OK: 0,
    DIFF: 1,
    MISSING_BASELINE: 2,
    BOOT_FAILURE: 3,
    NONDETERMINISTIC: 4,
}

export function resultToExit(result) {
    if (result.bootError) return EXIT.BOOT_FAILURE
    if ((result.nondeterministic ?? []).length > 0) return EXIT.NONDETERMINISTIC
    if (result.missing.length > 0) return EXIT.MISSING_BASELINE
    if (result.differing.length > 0) return EXIT.DIFF
    return EXIT.OK
}

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

export function pixelDiffRatio(width, height, diffPixelCount) {
    const total = width * height
    if (total === 0) return 0
    return diffPixelCount / total
}

export function isOverThreshold(ratio, threshold = DIFF_THRESHOLD_RATIO) {
    return ratio > threshold
}

/**
 * The share of pixels that may differ before `route` is flagged: its own
 * `maxDiffRatio`, else the global line.
 *
 * @param {{ maxDiffRatio?: number }} route a `ROUTES` entry.
 */
export function diffRatioFor(route) {
    return route.maxDiffRatio ?? DIFF_THRESHOLD_RATIO
}

/**
 * Waits for each testID to be visible, so a board with a piece missing fails
 * the route (a `load-failed` row, never re-stamped) instead of becoming the
 * baseline.
 *
 * @param {import('playwright').Page} page the page, on the screen to shoot.
 * @param {string[] | undefined} testIds the places that must be on screen.
 */
export async function expectPlaces(page, testIds = []) {
    for (const id of testIds) await page.getByTestId(id).first().waitFor({ state: 'visible', timeout: 10_000 })
}

/**
 * How many times each route is loaded and shot, from `SMOKE_RUNS`. Unset
 * is 1; anything but a whole number from 1 to 20 throws, so a typo never
 * reads as a determinism check that did not run.
 *
 * @param {string | undefined} raw the `SMOKE_RUNS` value.
 */
export function parseSmokeRuns(raw) {
    if (raw === undefined || raw === '') return 1
    const n = Number(raw)
    if (!Number.isInteger(n) || n < 1 || n > 20) throw new Error(`SMOKE_RUNS must be a whole number from 1 to 20, got '${raw}'`)
    return n
}

/**
 * The routes whose captures are not byte-identical across runs: each
 * entry's later captures are compared with its first.
 *
 * @param {{ route: string, captures: Uint8Array[] }[]} shots every route's captures, in run order.
 * @returns {string[]} the nondeterministic route names, in input order.
 */
export function nondeterministicRoutes(shots) {
    return shots
        .filter(({ captures }) => captures.slice(1).some((c) => !Buffer.from(c).equals(Buffer.from(captures[0]))))
        .map(({ route }) => route)
}

/**
 * On the live hazard's route select: picks `hazardRoute` (`safe` or `risk`),
 * then waits for the board to show and the dice roll to settle, so the shot
 * is the board with its dice at rest.
 *
 * @param {import('playwright').Page} page the page, on `/hazard` at the route select.
 * @param {'safe' | 'risk'} hazardRoute the route to pick.
 */
export async function pickHazardRoute(page, hazardRoute) {
    await page.getByTestId('hazard-stakes-face').click()
    await page.getByTestId(`hazard-route-${hazardRoute}`).click()
    await page.getByTestId('hazard-board').waitFor({ state: 'visible', timeout: 10_000 })
    await settleDiceRoll(page)
}

/**
 * At a puzzle hazard node (HP6c): presses Face it on the stakes card, then
 * waits for the puzzle board (no route select) and its opening dice roll.
 *
 * @param {import('playwright').Page} page the page, on `/hazard` at the stakes card.
 */
export async function faceHazardPuzzle(page) {
    await page.getByTestId('hazard-stakes-face').click()
    await page.getByTestId('hazard-puzzle-node').waitFor({ state: 'visible', timeout: 10_000 })
    await settleDiceRoll(page)
}

/**
 * Waits for a hazard board's opening dice roll to finish, so the shot is
 * the board with its dice at rest (the live hazard and the puzzle board).
 *
 * @param {import('playwright').Page} page the page, on a hazard board.
 */
export async function settleDiceRoll(page) {
    await page.getByTestId('hazard-dice-roll').waitFor({ state: 'hidden', timeout: 10_000 })
}

/**
 * Full-tile raster: with partial raster Chromium re-paints only the damaged
 * part of a tile, and the board's fading hand and moving foe leave edge pixels
 * a few levels off from one load to the next (combat-board, measured 5 loads,
 * 3 to 6 distinct captures). Every other route is byte-identical with and
 * without the flag.
 */
export const BROWSER_ARGS = ['--disable-partial-raster']

/**
 * The harness browser's launch options. `SMOKE_CHROME=/path/to/chrome`
 * overrides the binary (the other scripts/*-e2e.mjs drivers expose the same
 * escape hatch).
 *
 * @param {Record<string, string | undefined>} env the process environment.
 */
export function browserLaunchOptions(env) {
    const options = { headless: true, args: [...BROWSER_ARGS] }
    if (env.SMOKE_CHROME) options.executablePath = env.SMOKE_CHROME
    return options
}

/**
 * Launches the harness browser. When Playwright's pinned build is not on disk
 * (a cloud image ships another) and no `SMOKE_CHROME` is set, retries once on
 * the image's chromium and says so: its shots may differ from the baselines.
 *
 * @param {Pick<import('playwright').BrowserType, 'launch'>} chromium the browser type.
 * @param {Record<string, string | undefined>} env the process environment.
 * @param {{ fallbackExists?: boolean, warn?: (message: string) => void }} [deps] injectable for tests.
 */
export async function launchBrowser(chromium, env, { fallbackExists = existsSync(FALLBACK_CHROME), warn = console.warn } = {}) {
    const options = browserLaunchOptions(env)
    try {
        return await chromium.launch(options)
    } catch (error) {
        if (options.executablePath || !fallbackExists || !/executable doesn't exist/i.test(String(error?.message))) throw error
        warn(`smoke-screens: the pinned chromium is missing; using ${FALLBACK_CHROME}, whose shots may differ from the baselines`)
        return chromium.launch({ ...options, executablePath: FALLBACK_CHROME })
    }
}

/**
 * Gives every image under the element with `testId` its own compositor layer,
 * then waits two frames, so the layer is rastered before the shot.
 *
 * @param {import('playwright').Page} page the page to change.
 * @param {string} testId the testID of the element whose images are pinned.
 */
export async function pinImageLayers(page, testId) {
    await page.evaluate((id) => {
        for (const img of document.querySelectorAll(`[data-testid="${id}"] img`)) img.style.willChange = 'transform'
    }, testId)
    await waitForReady(page)
}

/**
 * Drives `target` to the route's screen and waits until it is ready to shoot:
 * the live fight (into the board when `intoBoard`), the load or the fixture's
 * gate push, the route's own waits, and every `expectTestIds` place. A place
 * that never shows rejects, which the caller records as `load-failed`.
 *
 * @param {import('playwright').Page} target the page to drive.
 * @param {string} baseUrl the static server's origin.
 * @param {typeof ROUTES[number]} route the route to reach.
 * @param {{ enter?: typeof enterLiveFight }} [deps] the live-fight entry, injectable for tests.
 */
export async function loadRoute(target, baseUrl, route, { enter = enterLiveFight } = {}) {
    if (route.liveFight) await enter(target, baseUrl, { seed: LIVE_FIGHT_SEED, intoBoard: route.intoBoard === true })
    else await target.goto(`${baseUrl}${route.path}`, { waitUntil: 'networkidle', timeout: 30_000 })
    if (route.waitForPath) {
        await target.waitForURL((u) => u.pathname.endsWith(route.waitForPath), { timeout: 15_000 })
    }
    await waitForReady(target)
    // One tap that moves the screen to the state shot (e.g. an offer that opens a
    // sheet). The web stack can keep a hidden copy of the screen, so the visible one.
    if (route.tapTestId) await target.getByTestId(route.tapTestId).filter({ visible: true }).first().click()
    if (route.waitForTestId) await target.getByTestId(route.waitForTestId).waitFor({ state: 'visible', timeout: 10_000 })
    await expectPlaces(target, route.expectTestIds)
    if (route.hazardRoute) await pickHazardRoute(target, route.hazardRoute)
    if (route.hazardPuzzle) await faceHazardPuzzle(target)
    if (route.settleRoll) {
        await target.getByTestId('hazard-puzzle-board').waitFor({ state: 'visible', timeout: 10_000 })
        await settleDiceRoll(target)
    }
    // SKIP's plate centre is a 367px image drawn at 0.36 of its size at a fractional offset; left on the page layer
    // it rasterizes in one of two states (about 600 pixels, delta 12). Its own layer rasters once.
    if (route.layerImagesIn) await pinImageLayers(target, route.layerImagesIn)
    // After a hazard step the board has re-rendered; let it paint.
    if (route.hazardRoute || route.settleRoll || route.hazardPuzzle || route.waitForTestId || route.expectTestIds) await waitForReady(target)
}

/**
 * Compares a route's capture with its baseline at the route's own line.
 *
 * @param {typeof ROUTES[number]} route the route compared.
 * @param {{ width: number, height: number, data: Uint8Array }} baselinePng the decoded baseline.
 * @param {{ width: number, height: number, data: Uint8Array }} currentPng the decoded capture.
 * @param {{ PNG: new (o: { width: number, height: number }) => { data: Uint8Array }, pixelmatch: Function }} deps the PNG class and pixelmatch.
 */
export function compareCapture(route, baselinePng, currentPng, { PNG, pixelmatch }) {
    if (baselinePng.width !== currentPng.width || baselinePng.height !== currentPng.height) {
        return {
            kind: 'size-mismatch',
            message: `baseline ${baselinePng.width}x${baselinePng.height} vs current ${currentPng.width}x${currentPng.height}`,
        }
    }
    const { width, height } = baselinePng
    const diff = new PNG({ width, height })
    const diffPixels = pixelmatch(baselinePng.data, currentPng.data, diff.data, width, height, { threshold: PIXELMATCH_THRESHOLD })
    const ratio = pixelDiffRatio(width, height, diffPixels)
    return isOverThreshold(ratio, diffRatioFor(route)) ? { kind: 'pixel-diff', ratio, diff } : { kind: 'matched', ratio }
}

// ---------------------------------------------------------------------------
// Lazy imports — keep boot fast + don't crash the file from being
// required by Jest when devDeps aren't installed yet.
// ---------------------------------------------------------------------------

async function loadDeps() {
    const errors = []
    let playwright, PNG, pixelmatch
    try {
        playwright = (await import('playwright')).default ?? (await import('playwright'))
    } catch (e) {
        errors.push("'playwright' is not installed. Run: npm install -D playwright && npx playwright install chromium")
    }
    try {
        PNG = (await import('pngjs')).PNG
    } catch (e) {
        errors.push("'pngjs' is not installed. Run: npm install -D pngjs")
    }
    try {
        pixelmatch = (await import('pixelmatch')).default
    } catch (e) {
        errors.push("'pixelmatch' is not installed. Run: npm install -D pixelmatch")
    }
    if (errors.length > 0) {
        console.error('smoke-screens: missing dependencies:\n  - ' + errors.join('\n  - '))
        process.exit(EXIT.BOOT_FAILURE)
    }
    return { playwright, PNG, pixelmatch }
}

// ---------------------------------------------------------------------------
// Expo export + static server
// ---------------------------------------------------------------------------

const EXPORT_DIR = resolve(REPO_ROOT, '.smoke-dist')

async function runExpoExport() {
    const start = performance.now()
    const r = await ensureWebExport({ outDir: EXPORT_DIR, log: (m) => console.log(`smoke-screens: ${m}`) })
    if (!r.ok) { console.error('smoke-screens: expo export failed'); process.exit(EXIT.BOOT_FAILURE) }
    return { exportMs: performance.now() - start, exportReused: r.reused }
}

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

export function resolveStaticExportPath(_pathname, candidates) {
    const exact = candidates[0]
    const directoryIndex = candidates[1]
    const htmlGuess = candidates[2]
    const fallbackIndex = candidates[3]

    if (exact?.exists && !exact.isDirectory) return exact.requestedPath
    if (exact?.exists && exact.isDirectory && directoryIndex?.exists && !directoryIndex.isDirectory) {
        return directoryIndex.requestedPath
    }
    if (htmlGuess?.exists && !htmlGuess.isDirectory) return htmlGuess.requestedPath
    return fallbackIndex.requestedPath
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

                let filePath = join(rootDir, pathname)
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
                filePath = resolveStaticExportPath(pathname, candidates)

                const data = await readFile(filePath)
                const mime = MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream'
                res.statusCode = 200
                res.setHeader('Content-Type', mime)
                res.end(data)
            } catch (e) {
                res.statusCode = 500
                res.end(String(e))
            }
        })
        server.on('error', rejectServer)
        server.listen(0, '127.0.0.1', () => {
            const { port } = server.address()
            resolveServer({ server, port })
        })
    })
}

// ---------------------------------------------------------------------------
// Screenshot + diff per route
// ---------------------------------------------------------------------------

async function captureAndDiff({ playwright, PNG, pixelmatch }, baseUrl, routes) {
    const slate = parseSlateRequest(process.env.SMOKE_SLATE)
    const shotDir = slate ? join(SLATE_DIR, slate) : CURRENT_DIR
    await mkdir(shotDir, { recursive: true })
    await mkdir(DIFF_DIR, { recursive: true })

    // SMOKE_CHROME=/path/to/chrome overrides the browser binary (the other
    // scripts/*-e2e.mjs drivers expose the same escape hatch).
    const browser = await launchBrowser(playwright.chromium, process.env)
    const contextOptions = {
        viewport: VIEWPORT,
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
    }
    const newContext = async () => {
        const made = await browser.newContext(contextOptions)
        if (slate) await injectSlate(made, slate)
        return made
    }
    const context = await newContext()
    await injectMinigameSeeds(context)
    const page = await context.newPage()

    const consoleErrors = []
    const trackErrors = (p) => {
        p.on('console', (msg) => {
            if (msg.type() === 'error') consoleErrors.push({ url: p.url(), text: msg.text() })
        })
        p.on('pageerror', (err) => {
            consoleErrors.push({ url: p.url(), text: err.message })
        })
    }
    trackErrors(page)

    // Fixture routes get their own context: dev tools must be forced for
    // the fixture to be honoured (export builds have `__DEV__ === false`),
    // and forcing them on the shared context would put the dev-tools row
    // into the SELF baseline. One page per fixture route, since the id is
    // read once at boot from an init script.
    let fixtureContext = null
    async function fixturePage(fixtureId) {
        if (fixtureContext === null) {
            fixtureContext = await newContext()
            await injectMinigameSeeds(fixtureContext)
            await forceDevTools(fixtureContext)
        }
        const p = await fixtureContext.newPage()
        await p.addInitScript((id) => { globalThis.__AXM_FIXTURE__ = id }, fixtureId)
        trackErrors(p)
        return p
    }

    const matched = []
    const differing = []
    const missing = []

    // Load the route and shoot it; returns the PNG. A fixture page or a
    // live fight's own context is closed straight after its shot.
    async function shootRoute(route) {
        const liveContext = route.liveFight ? await newContext() : null
        const target = route.fixture ? await fixturePage(route.fixture)
            : liveContext ? await liveContext.newPage()
            : page
        try {
            // A puzzle node: drop the injector's hazard-id pin (it would draw the
            // three-round board), and hold the puzzle clock for a stable shot.
            if (route.puzzleNode) {
                await target.addInitScript(() => {
                    // Init scripts run in no set order, so strip the pin whenever the injector sets it.
                    const strip = (seeds) => {
                        if (!seeds?.hazard) return seeds
                        const { hazardId: _pinned, ...hazard } = seeds.hazard
                        return { ...seeds, hazard }
                    }
                    let seeds = strip(globalThis.__AXM_MINIGAME_SEEDS__)
                    Object.defineProperty(globalThis, '__AXM_MINIGAME_SEEDS__', {
                        configurable: true,
                        get: () => seeds,
                        set: (next) => { seeds = strip(next) },
                    })
                    // The injector's legacy global carries the same pin.
                    Object.defineProperty(globalThis, '__AXM_HAZARD_ID__', {
                        configurable: true,
                        get: () => undefined,
                        set: () => {},
                    })
                    globalThis.__AXM_HAZARD_CLOCK_PAUSED__ = true
                })
            }
            await loadRoute(target, baseUrl, route)
            return await target.screenshot({ fullPage: false })
        } finally {
            if (target !== page) await target.close().catch(() => {})
            if (liveContext) await liveContext.close().catch(() => {})
        }
    }

    const runs = parseSmokeRuns(process.env.SMOKE_RUNS)
    const shots = []
    // Compare time is the loop's time not spent loading and shooting.
    let captureMs = 0
    const loopStart = performance.now()

    for (const route of routes) {
        const captures = []
        const shotStart = performance.now()
        try {
            for (let run = 0; run < runs; run++) captures.push(await shootRoute(route))
        } catch (err) {
            console.error(`smoke-screens: failed to load ${route.path}: ${err.message}`)
            differing.push({ route: route.name, reason: 'load-failed', message: err.message })
            continue
        } finally {
            captureMs += performance.now() - shotStart
        }
        shots.push({ route: route.name, captures })
        // A capture that differs from the first is kept beside the diffs
        // (never in current/, which baseline:approve copies) for review.
        if (nondeterministicRoutes([{ route: route.name, captures }]).length > 0) {
            for (const [k, capture] of captures.entries()) {
                if (k > 0) await writeFile(join(DIFF_DIR, `${route.name}.run${k + 1}.png`), capture)
            }
        }

        const currentPath = join(shotDir, `${route.name}.png`)
        await writeFile(currentPath, captures[0])
        if (slate) {
            matched.push({ route: route.name, ratio: 0 })
            continue
        }

        const baselinePath = join(BASELINE_DIR, `${route.name}.png`)
        if (!existsSync(baselinePath)) {
            console.warn(`smoke-screens: no baseline for ${route.name} (current → ${currentPath})`)
            missing.push({ route: route.name, currentPath })
            continue
        }

        const baselinePng = PNG.sync.read(await readFile(baselinePath))
        const currentPng = PNG.sync.read(await readFile(currentPath))

        const cmp = compareCapture(route, baselinePng, currentPng, { PNG, pixelmatch })
        if (cmp.kind === 'size-mismatch') {
            differing.push({ route: route.name, reason: 'size-mismatch', message: cmp.message })
        } else if (cmp.kind === 'pixel-diff') {
            const diffPath = join(DIFF_DIR, `${route.name}.png`)
            await writeFile(diffPath, PNG.sync.write(cmp.diff))
            differing.push({ route: route.name, reason: 'pixel-diff', ratio: cmp.ratio, diffPath })
        } else {
            matched.push({ route: route.name, ratio: cmp.ratio })
        }
    }

    const compareMs = performance.now() - loopStart - captureMs
    await browser.close()
    return { matched, differing, missing, consoleErrors, runs, nondeterministic: nondeterministicRoutes(shots), captureMs, compareMs }
}

// ---------------------------------------------------------------------------
// Entry
// ---------------------------------------------------------------------------

async function main() {
    // A bad SMOKE_ONLY, SMOKE_ROUTES, SMOKE_RUNS or SMOKE_SLATE fails here, before the export.
    const { routes, log } = routesForRun(ROUTES, process.env, () => changedPaths(resolve(REPO_ROOT, '..')))
    console.log(`smoke-screens: ${log}`)
    parseSmokeRuns(process.env.SMOKE_RUNS)
    parseSlateRequest(process.env.SMOKE_SLATE)
    const exportTiming = await runExpoExport()
    const deps = await loadDeps()

    const { server, port } = await startStaticServer(EXPORT_DIR)
    const baseUrl = `http://127.0.0.1:${port}`
    console.log(`smoke-screens: serving ${EXPORT_DIR} on ${baseUrl}`)

    let result
    try {
        result = await captureAndDiff(deps, baseUrl, routes)
    } finally {
        server.close()
    }

    console.log('')
    console.log(`smoke-screens: matched     ${result.matched.length}`)
    console.log(`smoke-screens: differing   ${result.differing.length}`)
    console.log(`smoke-screens: missing     ${result.missing.length}`)
    console.log(`smoke-screens: console errors ${result.consoleErrors.length}`)
    if (result.runs > 1) {
        console.log(`smoke-screens: nondeterministic ${result.nondeterministic.length} (${result.runs} runs per route)`)
        for (const route of result.nondeterministic) {
            console.log(`  NONDET  ${route}  captures differ across ${result.runs} runs`)
        }
    }

    if (result.differing.length > 0) {
        console.log('')
        for (const d of result.differing) {
            const ratio = d.ratio !== undefined ? ` (${(d.ratio * 100).toFixed(3)}% px)` : ''
            console.log(`  DIFF  ${d.route}${ratio}  [${d.reason}]  ${d.message ?? d.diffPath ?? ''}`)
        }
        console.log('')
        console.log('If the diff is expected, run:  npm run baseline:approve')
    }
    if (result.missing.length > 0) {
        console.log('')
        for (const m of result.missing) {
            console.log(`  NEW   ${m.route}  →  ${m.currentPath}`)
        }
        console.log('')
        console.log('First-run / new route: review then approve with: npm run baseline:approve')
    }
    if (result.consoleErrors.length > 0) {
        console.log('')
        console.log('Console errors observed during smoke:')
        for (const e of result.consoleErrors) {
            console.log(`  ERR  ${e.url}  →  ${e.text}`)
        }
        // Console errors are surfaced but don't fail the gate today —
        // they're informational until the project has zero baseline.
        // Promote to a fail-gate by adding a non-zero return here.
    }

    const exitCode = resultToExit(result)
    writeRunRecord(buildVisualSummary(result, {
        ...exportTiming, captureMs: result.captureMs, compareMs: result.compareMs,
    }, exitCode))
    process.exit(exitCode)
}

// The JSON summary beside the captures (the CI artifact carries it to the
// re-stamp job), and the same table in the CI step summary when there is one.
function writeRunRecord(summary) {
    writeFileSync(SUMMARY_PATH, JSON.stringify(summary, null, 2) + '\n')
    console.log(`smoke-screens: summary -> ${SUMMARY_PATH}`)
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, renderStepSummary(summary))
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (invokedDirectly) {
    main().catch((err) => {
        console.error('smoke-screens: unexpected failure:', err)
        process.exit(EXIT.BOOT_FAILURE)
    })
}
