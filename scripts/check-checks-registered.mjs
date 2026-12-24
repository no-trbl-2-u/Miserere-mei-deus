// scripts/check-checks-registered.mjs
//
// Guards the footgun `checks-not-yet-registered`: `gh pr checks --watch` run straight after
// `gh pr create` exits 0 on "no checks reported" (and `--required --watch` exits on "no required
// checks" while only advisory rows exist). Every instruction that runs a `--watch` must sit within
// a few lines of the `verify-gate` wait (or name the lesson), so a builder copying it waits first.
//
//   node scripts/check-checks-registered.mjs

import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const WINDOW = 8
// The wait itself (`... | grep -q verify-gate`), or prose that says to wait; a comment that only names the gate is no wait.
const MARK = /grep\b.*verify-gate|once verify-gate is listed|checks-not-yet-registered/

export function findUnguarded(text) {
    const lines = text.split(/\r?\n/)
    const bad = []
    let fenced = false
    lines.forEach((line, i) => {
        if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
        if (!fenced) return
        if (!/gh pr checks\b/.test(line) || !/--watch\b/.test(line)) return
        const lo = Math.max(0, i - WINDOW)
        const near = lines.slice(lo, i + WINDOW + 1)
        if (!near.some(l => MARK.test(l))) bad.push(i + 1)
    })
    return bad
}

export function targets(root) {
    const out = ['plan/bearings.md']
    const skills = join(root, 'skills')
    const walk = (dir, rel) => {
        for (const e of readdirSync(dir, { withFileTypes: true })) {
            if (e.isDirectory()) walk(join(dir, e.name), `${rel}/${e.name}`)
            else if (e.name.endsWith('.md')) out.push(`${rel}/${e.name}`)
        }
    }
    walk(skills, 'skills')
    return out
}

export function run(root) {
    const failures = []
    for (const rel of targets(root)) {
        let text
        try { text = readFileSync(join(root, rel), 'utf8') } catch { continue }
        for (const n of findUnguarded(text)) failures.push(`${rel}:${n}`)
    }
    return failures
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const root = join(dirname(fileURLToPath(import.meta.url)), '..')
    const failures = run(root)
    if (failures.length) {
        console.error('check-checks-registered: `gh pr checks --watch` with no verify-gate wait nearby (footgun checks-not-yet-registered):')
        for (const f of failures) console.error(`  ${f}`)
        process.exit(1)
    }
    console.log('check-checks-registered: ok')
}
