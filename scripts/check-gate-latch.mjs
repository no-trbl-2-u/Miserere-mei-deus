// scripts/check-gate-latch.mjs
//
// Guards the footgun `gate-router-identity`: `useRouter()` returns a fresh object every render, so a root
// gate whose effect lists `router` in its deps re-runs on every render and re-pushes its route. Every
// `*Gate.tsx` under axiomancer-mobile/components that pushes or replaces a route must hold a latch
// so it pushes once per open: a `useRef` it both reads in an `if` and sets. A ref that only holds the
// router or the actions is no latch.
//
//   node scripts/check-gate-latch.mjs

import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const NAV = /\brouter\w*(?:\.current)?\??\.(?:push|replace)\(|\{[^{}]*\b(?:push|replace)\b[^{}]*\}\s*=\s*useRouter\(/i
const REF = /\b(\w+)\s*=\s*useRef\b/g

function hasLatch(text) {
    return [...text.matchAll(REF)].some(([, name]) =>
        new RegExp(`\\bif\\s*\\([^\\n]*\\b${name}\\.current\\b`).test(text) && new RegExp(`\\b${name}\\.current\\s*=[^=]`).test(text))
}

export function unlatched(text) {
    return NAV.test(text) && !hasLatch(text)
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
        .map(p => `${p.slice(root.length + 1)} pushes a route from an effect with no latch, a useRef it reads in an if and sets (useRouter() is a fresh object each render, so the push repeats)`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const failures = run(join(dirname(fileURLToPath(import.meta.url)), '..'))
    if (failures.length) {
        console.error(failures.join('\n'))
        process.exit(1)
    }
    console.log('check-gate-latch: ok')
}
