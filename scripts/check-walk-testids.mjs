// scripts/check-walk-testids.mjs
//
// Guards the footgun `kind-cut-strands-route`: cutting a map-event kind or putting a card before a
// screen's first testid strands the browser walks. Every static testid a script in
// axiomancer-mobile/scripts names (getByTestId('x'), [data-testid="x"]) must appear in the app's
// non-test source. A testid the app builds at runtime (a prefix plus a suffix) is listed in
// COMPOSED; a COMPOSED entry the source now spells out whole fails too.
//
//   node scripts/check-walk-testids.mjs

import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP = 'axiomancer-mobile'
const SOURCE_DIRS = ['app', 'components', 'lib', 'state', 'hooks', 'theme']

export const COMPOSED = {
    'cache-choice-offer-card': 'built at runtime',
    'rest-choice-offer-rest': 'built at runtime',
    'save-slot-1-action': 'built at runtime',
    'error-boundary-log-tail': 'built at runtime',
    'combat-enemy-action-dismiss': 'built at runtime',
    'combat-summary-spare-reward': 'built at runtime',
    'dock-slot-relic-0': 'built at runtime',
    'pane-outline-relic-0': 'built at runtime',
    'tab-consumable': 'built at runtime',
    'debug-trigger-encounter-encounter': 'built at runtime',
    'node-bw-k1': 'built at runtime',
    'node-bw-k2': 'built at runtime',
    'node-bw-w2': 'built at runtime',
    'labyrinth-poi-fountain': 'built at runtime',
    'title-scrim': 'built at runtime',
    'theme-frost-marrow': 'built at runtime',
    'theme-plague-bloom': 'built at runtime',
}

const WALK = /getByTestId\(\s*'([^'$`]+)'\s*\)|data-testid[\^$*]?="([^"$]+)"/g

export function walkTestIds(text) {
    return [...text.matchAll(WALK)].map(m => m[1] || m[2])
}

function sources(dir) {
    const out = []
    for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.name === 'node_modules' || e.name.startsWith('.') || e.name === '__tests__') continue
        const p = join(dir, e.name)
        if (e.isDirectory()) out.push(...sources(p))
        else if (/\.(tsx?|jsx?)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p)
    }
    return out
}

export function check({ source, scripts, composed = COMPOSED }) {
    const failures = []
    for (const [file, text] of Object.entries(scripts)) {
        for (const id of new Set(walkTestIds(text))) {
            const spelled = source.includes(id)
            if (!spelled && !(id in composed)) failures.push(`${file}: testid '${id}' is in no app source`)
            if (spelled && id in composed) failures.push(`${file}: '${id}' is spelled out in source; drop it from COMPOSED`)
        }
    }
    return failures
}

export function run(root) {
    const base = join(root, APP)
    let source = ''
    for (const d of SOURCE_DIRS) {
        try { for (const f of sources(join(base, d))) source += readFileSync(f, 'utf8') + '\n' } catch { /* dir absent */ }
    }
    const scripts = {}
    const dir = join(base, 'scripts')
    for (const f of readdirSync(dir)) {
        if (f.endsWith('.mjs') && !f.includes('.test.')) scripts[`${APP}/scripts/${f}`] = readFileSync(join(dir, f), 'utf8')
    }
    return check({ source, scripts })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const root = join(dirname(fileURLToPath(import.meta.url)), '..')
    const failures = run(root)
    if (failures.length) {
        console.error('check-walk-testids: a browser walk names a testid the app lost (footgun kind-cut-strands-route):')
        for (const f of failures) console.error(`  ${f}`)
        process.exit(1)
    }
    console.log('check-walk-testids: ok')
}
