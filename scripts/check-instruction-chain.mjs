// scripts/check-instruction-chain.mjs
//
// Holds one answer on measured truth across the files agents take as rules
// (spec 209, A1 and A2). `docs/truth-sources.md` § "Measured truth" is the
// rule: a balance question reads `docs/reports/measured/latest.md`, names its
// stamp, and answers "not measured" only for what it does not cover (a
// measurement, not a gate). This lint fails when an instruction file says no
// measurement exists or none is current, and when `CLAUDE.md` or `AGENTS.md`
// drops the report's path.
//
//   node scripts/check-instruction-chain.mjs [--root <dir>]

import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const REPORT = 'docs/reports/measured/latest.md'

export const INSTRUCTION_FILES = [
    'CLAUDE.md',
    'AGENTS.md',
    'plan/bearings.md',
    'docs/game-model.md',
    'docs/card-spec.md',
]

export const MUST_NAME_REPORT = ['CLAUDE.md', 'AGENTS.md']

// Each pattern is matched against the file with every run of whitespace
// folded to one space, so a sentence wrapped across lines still matches.
export const STALE = [
    { name: 'no measured baseline', re: /\bno measured (?:balance )?baselines?\b/i },
    { name: 'no measurement exists', re: /\bno (?:measurement|measured truth) (?:exists|is current)\b/i },
    { name: 'none is current', re: /\bnone is current\b/i },
    { name: 'measured baselines retired', re: /\bmeasured baselines?\b[^.]{0,80}\bretired\b/i },
    { name: 'every balance question is "not measured"', re: /\bbalance question (?:is answered|gets) "not measured"/i },
]

function fold(text) {
    const chars = []
    const lineOf = []
    let line = 1
    let space = false
    for (const ch of text) {
        if (/\s/.test(ch)) {
            if (!space && chars.length) { chars.push(' '); lineOf.push(line) }
            space = true
        } else {
            chars.push(ch)
            lineOf.push(line)
            space = false
        }
        if (ch === '\n') line++
    }
    return { text: chars.join(''), lineOf }
}

export function findStale(text) {
    const { text: folded, lineOf } = fold(text)
    const hits = []
    for (const { name, re } of STALE) {
        const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')
        for (const m of folded.matchAll(g)) hits.push({ line: lineOf[m.index], name, text: m[0] })
    }
    return hits.sort((a, b) => a.line - b.line)
}

export function run(root) {
    const failures = []
    for (const rel of INSTRUCTION_FILES) {
        let text
        try { text = readFileSync(join(root, rel), 'utf8') } catch {
            failures.push(`${rel}: missing (an instruction file the chain reads)`)
            continue
        }
        for (const h of findStale(text)) {
            failures.push(`${rel}:${h.line}: says "${h.text}" (${h.name}); the rule is ${REPORT} with its stamp (docs/truth-sources.md § Measured truth)`)
        }
        if (MUST_NAME_REPORT.includes(rel) && !text.includes(REPORT)) {
            failures.push(`${rel}: does not name ${REPORT}`)
        }
    }
    return failures
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const i = process.argv.indexOf('--root')
    const root = i > -1 ? process.argv[i + 1] : join(dirname(fileURLToPath(import.meta.url)), '..')
    const failures = run(root)
    if (failures.length) {
        console.error('check-instruction-chain: the instruction files disagree on measured truth:')
        for (const f of failures) console.error(`  ${f}`)
        process.exit(1)
    }
    console.log(`check-instruction-chain: ${INSTRUCTION_FILES.length} files agree on ${REPORT}`)
}
