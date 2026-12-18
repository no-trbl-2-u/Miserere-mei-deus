// scripts/check-instruction-chain.mjs
//
// Holds one answer on measured truth across the files agents take as rules
// (spec 209, A1 and A2). `docs/truth-sources.md` § "Measured truth" is the
// rule: a balance question reads `docs/reports/measured/latest.md`, names its
// stamp, and answers "not measured" only for what it does not cover (a
// measurement, not a gate). This lint fails when an instruction file says no
// measurement exists or none is current, and when `CLAUDE.md`, `AGENTS.md`,
// `plan/bearings.md`, `docs/game-model.md` or `docs/card-spec.md` drops the
// report's path. It also fails when a hook message (guard.mjs)
// sends an agent to a `<file>.md → "<Section>"` that has no such heading.
// Spec 209 A3: `CLAUDE.md` imports `AGENTS.md` with a bare `@AGENTS.md`
// line, and `AGENTS.md` stays under a byte budget, so the cost of the import
// (every session reads the whole file) cannot grow unseen.
//
//   node scripts/check-instruction-chain.mjs [--root <dir>]

import { readFileSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const REPORT = 'docs/reports/measured/latest.md'

export const INSTRUCTION_FILES = [
    'CLAUDE.md',
    'AGENTS.md',
    'plan/bearings.md',
    'docs/game-model.md',
    'docs/card-spec.md',
    'axiomancer-mechanics/CLAUDE.md',
    'axiomancer-mechanics/AGENTS.md',
    'axiomancer-mobile/CLAUDE.md',
    'axiomancer-mobile/AGENTS.md',
]

export const MUST_NAME_REPORT = ['CLAUDE.md', 'AGENTS.md', 'plan/bearings.md', 'docs/game-model.md', 'docs/card-spec.md']

export const IMPORT_LINE = '@AGENTS.md'
// Spec 209 A3: its size on the day plus a tenth. AGENTS.md was 34863 bytes on 2026-12-17; 34863 x 1.1 = 38349.
export const AGENTS_BUDGET = 38349

// One step of a markdown fence tracker, shared with check-skill-anchors. `fence`
// is the opener's marker run (or null outside a fence). A closing line has the
// same character, at least as many of it as the opener, and no text after it,
// so a four-backtick fence holding a three-backtick line stays open. `indent`
// is how far a fence marker may be indented (Infinity for any depth). Returns the next fence state and
// whether this line was a fence marker (opener or closer).
export function fenceStep(line, fence, indent = 3) {
    const m = new RegExp(`^ ${indent === Infinity ? '*' : `{0,${indent}}`}(\`{3,}|~{3,})(.*)$`).exec(line)
    if (!m) return { fence, marker: false }
    if (!fence) return { fence: m[1], marker: true }
    if (m[1][0] === fence[0] && m[1].length >= fence.length && m[2].trim() === '') return { fence: null, marker: true }
    return { fence, marker: true }
}

// True when `text` has the import on a line of its own outside a code fence.
// An import inside a fence or a code span is not read, so neither counts.
export function hasImport(text) {
    let fence = null
    for (const line of text.split(/\r?\n/)) {
        const step = fenceStep(line, fence)
        fence = step.fence
        if (step.marker) continue
        if (!fence && line === IMPORT_LINE) return true
    }
    return false
}

// Hook files whose messages send an agent to a section of a file. Each
// `<path>.md → "<Section>"` they name must be a heading in that file. The
// pointer is read on folded text, so a wrap (with a `//` or `*` comment
// leader on the next line) still reads.
export const POINTER_FILES = ['.claude/hooks/guard.mjs']
const POINTER = /\b((?:[\w.-]+\/)*[\w.-]+\.md) +(?:(?:\/\/|\*) +)?→ +(?:(?:\/\/|\*) +)?"([^"]+)"/g

// Each pattern is matched against the file with every run of whitespace
// folded to one space, so a sentence wrapped across lines still matches.
export const STALE = [
    { name: 'no measured baseline', re: /\bno measured (?:balance )?baselines?\b/i },
    { name: 'no measurement exists', re: /\bno (?:measurement|measured truth) (?:exists|is current)\b/i },
    { name: 'none is current', re: /\bnone is current\b/i },
    { name: 'no baseline exists', re: /\bno (?:measured )?baselines? (?:exists|is current)\b/i },
    { name: 'measured baselines retired', re: /\bmeasured baselines?\b[^.]{0,80}\bretired\b/i },
    { name: 'baselines retired', re: /\bbaselines? (?:are|is|was|were) (?:all |now )?retired\b/i },
    { name: 'every balance question is "not measured"', re: /\bbalance question (?:is answered|gets) "not measured"/i },
]

function fold(text) {
    const chars = []
    const lineOf = []
    let line = 1
    let space = false
    // By UTF-16 unit, so lineOf lines up with the folded string's indices.
    for (let i = 0; i < text.length; i++) {
        const ch = text[i]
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
        if (rel === 'CLAUDE.md' && !hasImport(text)) {
            failures.push(`CLAUDE.md: has no ${IMPORT_LINE} line of its own outside a code fence (AGENTS.md is not in a session's context without it)`)
        }
        if (rel === 'AGENTS.md') {
            const size = Buffer.byteLength(text)
            if (size > AGENTS_BUDGET) {
                failures.push(`AGENTS.md: ${size} bytes, over its budget of ${AGENTS_BUDGET} (CLAUDE.md imports it into every session; trim it or raise AGENTS_BUDGET in scripts/check-instruction-chain.mjs knowingly)`)
            }
        }
    }
    for (const rel of POINTER_FILES) {
        let text
        try { text = readFileSync(join(root, rel), 'utf8') } catch {
            failures.push(`${rel}: missing (a hook file the chain reads)`)
            continue
        }
        // Folded like STALE, so a pointer wrapped over two lines still reads; `line` is where it starts.
        const { text: folded, lineOf } = fold(text)
        for (const m of folded.matchAll(POINTER)) {
            const [, target, section] = m
            const line = lineOf[m.index]
            let doc
            try { doc = readFileSync(join(root, target), 'utf8') } catch {
                failures.push(`${rel}:${line}: points at ${target}, which does not exist`)
                continue
            }
            const esc = section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            if (!new RegExp(`^#{1,6}\\s+${esc}\\s*$`, 'm').test(doc)) {
                failures.push(`${rel}:${line}: points at ${target} → "${section}", a section that file does not have`)
            }
        }
    }
    return failures
}

export function parseRoot(argv, fallback) {
    const i = argv.indexOf('--root')
    if (i === -1) return { root: fallback }
    const root = argv[i + 1]
    if (!root || root.startsWith('--')) return { error: '--root needs a directory' }
    let dir = false
    try { dir = statSync(root).isDirectory() } catch { /* not there */ }
    if (!dir) return { error: `--root ${root}: not a directory` }
    return { root }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const parsed = parseRoot(process.argv, join(dirname(fileURLToPath(import.meta.url)), '..'))
    if (parsed.error) {
        console.error(`check-instruction-chain: ${parsed.error}\nusage: node scripts/check-instruction-chain.mjs [--root <dir>]`)
        process.exit(2)
    }
    const root = parsed.root
    const failures = run(root)
    if (failures.length) {
        console.error('check-instruction-chain: the instruction files disagree on measured truth:')
        for (const f of failures) console.error(`  ${f}`)
        process.exit(1)
    }
    console.log(`check-instruction-chain: ${INSTRUCTION_FILES.length} files agree on ${REPORT}`)
}
