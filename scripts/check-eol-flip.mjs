// scripts/check-eol-flip.mjs
//
// Guards the footgun `sed-flattens-crlf`: `sed -i` or a text-mode Python `open()` rewrites every
// line ending of a CRLF file, so a one-line edit shows as hundreds of changed lines. This fails when
// a file changed since the base ref went from one line-ending style to the other.
//
//   node scripts/check-eol-flip.mjs [--base origin/main]

import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export function eolStyle(text) {
    const crlf = (text.match(/\r\n/g) ?? []).length
    const lf = (text.match(/\n/g) ?? []).length - crlf
    if (crlf === 0 && lf === 0) return 'none'
    if (crlf === 0) return 'lf'
    if (lf === 0) return 'crlf'
    return 'mixed'
}

export function flipped(before, after) {
    const a = eolStyle(before)
    const b = eolStyle(after)
    return (a === 'lf' && b === 'crlf') || (a === 'crlf' && b === 'lf')
}

function git(args) {
    return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] })
}

export function flippedFiles(base) {
    const mergeBase = git(['merge-base', base, 'HEAD']).trim()
    const names = git(['diff', '--name-only', '--diff-filter=M', '-z', mergeBase, 'HEAD']).split('\0').filter(Boolean)
    return names.filter((f) => {
        try {
            return flipped(git(['show', `${mergeBase}:${f}`]), git(['show', `HEAD:${f}`]))
        } catch {
            return false
        }
    })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const i = process.argv.indexOf('--base')
    const base = i > 0 ? process.argv[i + 1] : 'origin/main'
    let bad
    try {
        bad = flippedFiles(base)
    } catch {
        console.log(`check-eol-flip: no ${base} to compare with, skipped`)
        process.exit(0)
    }
    if (bad.length) {
        console.error(`check-eol-flip: line endings flipped (a sed -i or text-mode rewrite?): ${bad.join(', ')}`)
        process.exit(1)
    }
    console.log('check-eol-flip: no file changed line-ending style')
}
