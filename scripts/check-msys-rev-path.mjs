// scripts/check-msys-rev-path.mjs
//
// Guards the footgun `msys-rev-path`: Git Bash rewrites `git show origin/main:<path>` into a
// Windows path, so the call fails. Every fenced command that reads `<ref>:<path>` through
// `git show` or `git cat-file` must set MSYS_NO_PATHCONV=1 on its own line or name the lesson.
//
//   node scripts/check-msys-rev-path.mjs

import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const REV_PATH = /\bgit\s+(?:show|cat-file(?:\s+-p)?)\s+(?:\S+\s+)*?[\w./<>{}$-]+:[\w./<>{}$-]+/
const MARK = /MSYS_NO_PATHCONV=1|msys-rev-path/

export function findUnguarded(text) {
    const bad = []
    let fenced = false
    text.split(/\r?\n/).forEach((line, i) => {
        if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
        if (!fenced) return
        if (REV_PATH.test(line) && !MARK.test(line)) bad.push(i + 1)
    })
    return bad
}

export function targets(root) {
    const out = ['plan/bearings.md']
    const walk = (dir, rel) => {
        for (const e of readdirSync(dir, { withFileTypes: true })) {
            if (e.isDirectory()) walk(join(dir, e.name), `${rel}/${e.name}`)
            else if (e.name.endsWith('.md')) out.push(`${rel}/${e.name}`)
        }
    }
    walk(join(root, 'skills'), 'skills')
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
        console.error('check-msys-rev-path: `git show <ref>:<path>` without MSYS_NO_PATHCONV=1 (footgun msys-rev-path):')
        for (const f of failures) console.error(`  ${f}`)
        process.exit(1)
    }
    console.log('check-msys-rev-path: ok')
}
