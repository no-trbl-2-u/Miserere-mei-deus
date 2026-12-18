// scripts/check-gate-latch.mjs
//
// Guards the footgun `gate-router-identity`: `useRouter()` returns a fresh object every render, so a root
// gate whose effect lists `router` in its deps re-runs on every render and re-pushes its route. Every
// `*Gate.tsx` under axiomancer-mobile/components that pushes or replaces a route must hold a latch
// (a `useRef`) so it pushes once per open.
//
//   node scripts/check-gate-latch.mjs

import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const NAV = /\brouter\.(push|replace)\(/
const LATCH = /\buseRef\b/

export function unlatched(text) {
    return NAV.test(text) && !LATCH.test(text)
}

function gates(dir, out = []) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.name === 'node_modules' || e.name === '__tests__') continue
        const p = join(dir, e.name)
        if (e.isDirectory()) gates(p, out)
        else if (e.name.endsWith('Gate.tsx')) out.push(p)
    }
    return out
}

export function run(root) {
    const base = join(root, 'axiomancer-mobile', 'components')
    return gates(base)
        .filter(p => unlatched(readFileSync(p, 'utf8')))
        .map(p => `${p.slice(root.length + 1)} pushes a route from an effect with no useRef latch (useRouter() is a fresh object each render, so the push repeats)`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const failures = run(join(dirname(fileURLToPath(import.meta.url)), '..'))
    if (failures.length) {
        console.error(failures.join('\n'))
        process.exit(1)
    }
    console.log('check-gate-latch: ok')
}
