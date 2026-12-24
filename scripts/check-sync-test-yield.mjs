// scripts/check-sync-test-yield.mjs
//
// Guards the footgun `sync-test-starves-vitest`: a mechanics test that simulates for over a minute without
// yielding starves vitest's own worker messages, and the run fails with "Timeout calling onTaskUpdate"
// though every test passed. A test file that raises a test timeout to 100 seconds or more is such a test,
// so it must yield between chunks of work (`await new Promise(resolve => setImmediate(resolve))`).
// The files in EXEMPT predate the guard and have run green (their long work is a cached synchronous call
// or short runs); it is a ratchet, so a new file never joins the list: it yields instead.
//
//   node scripts/check-sync-test-yield.mjs

import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const LONG_MS = 100_000
const TIMEOUT = /\}\s*,\s*([0-9_]{5,})\s*\)|timeout:\s*([0-9_]{5,})/g
const YIELD = /\bsetImmediate\b/

export const EXEMPT = [
    'axiomancer-mechanics/src/Combat/e2e/combat-playtest.balance-bands.sim.test.ts',
    'axiomancer-mechanics/src/Combat/e2e/combat-objective.sim.test.ts',
    'axiomancer-mechanics/src/World/e2e/breakwater-full-run.engine.test.ts',
]

export function longTimeout(text) {
    for (const m of text.matchAll(TIMEOUT)) {
        if (Number((m[1] ?? m[2]).replaceAll('_', '')) >= LONG_MS) return true
    }
    return false
}

export function starves(text) {
    return longTimeout(text) && !YIELD.test(text)
}

function tests(dir, out = []) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.name === 'node_modules' || e.name === 'dist') continue
        const p = join(dir, e.name)
        if (e.isDirectory()) tests(p, out)
        else if (e.name.endsWith('.test.ts')) out.push(p)
    }
    return out
}

/** The test files under `root` that starve vitest; `exempt` paths use forward slashes on every platform. */
export function run(root, exempt = EXEMPT) {
    return tests(join(root, 'axiomancer-mechanics', 'src'))
        .map(p => relative(root, p).split(sep).join('/'))
        .filter(rel => !exempt.includes(rel) && starves(readFileSync(join(root, rel), 'utf8')))
        .map(rel => `${rel} sets a test timeout of 100s or more with no setImmediate yield (a long synchronous run starves vitest's onTaskUpdate; await new Promise(resolve => setImmediate(resolve)) between chunks)`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const failures = run(join(dirname(fileURLToPath(import.meta.url)), '..'))
    if (failures.length) {
        console.error(failures.join('\n'))
        process.exit(1)
    }
    console.log('check-sync-test-yield: ok')
}
