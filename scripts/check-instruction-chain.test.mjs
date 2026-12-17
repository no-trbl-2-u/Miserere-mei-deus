// Tests for scripts/check-instruction-chain.mjs (spec 209, A1 and A2).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { AGENTS_BUDGET, IMPORT_LINE, INSTRUCTION_FILES, MUST_NAME_REPORT, POINTER_FILES, REPORT, STALE, findStale, hasImport, parseRoot, run } from './check-instruction-chain.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPT = join(ROOT, 'scripts', 'check-instruction-chain.mjs')

function copyTree() {
    const dir = mkdtempSync(join(tmpdir(), 'instruction-chain-'))
    for (const rel of [...INSTRUCTION_FILES, ...POINTER_FILES, 'docs/truth-sources.md']) {
        mkdirSync(dirname(join(dir, rel)), { recursive: true })
        writeFileSync(join(dir, rel), readFileSync(join(ROOT, rel)))
    }
    return dir
}

test('the repository is green', () => {
    assert.deepEqual(run(ROOT), [])
})

test('a "no measured baseline" line planted in each instruction file fails', () => {
    for (const rel of INSTRUCTION_FILES) {
        const dir = copyTree()
        try {
            const p = join(dir, rel)
            writeFileSync(p, readFileSync(p, 'utf8') + '\nThere is no measured baseline during the revamp (D57).\n')
            const failures = run(dir)
            assert.equal(failures.length, 1, `${rel}: ${failures.join('; ')}`)
            assert.match(failures[0], new RegExp(`^${rel.replace(/\./g, '\\.')}:\\d+: says "no measured baseline"`))
        } finally { rmSync(dir, { recursive: true, force: true }) }
    }
})

const SAMPLES = {
    'no measured baseline': 'There is no measured baseline during the revamp.',
    'no measurement exists': 'No measurement exists for that.',
    'none is current': 'Retired: none is current until R9 re-measures.',
    'no baseline exists': 'No baseline exists for balance.',
    'measured baselines retired': '| **Measured baselines** | Win-rate curves | **Retired** (D57) |',
    'baselines retired': 'Baselines are retired.',
    'every balance question is "not measured"': 'A balance question gets "not measured".',
}

test('every STALE pattern, planted through run(), fails in a package instruction file', () => {
    assert.deepEqual(Object.keys(SAMPLES).sort(), STALE.map(s => s.name).sort())
    for (const [name, line] of Object.entries(SAMPLES)) {
        const dir = copyTree()
        try {
            const p = join(dir, 'axiomancer-mechanics/CLAUDE.md')
            writeFileSync(p, readFileSync(p, 'utf8') + '\n' + line + '\n')
            const failures = run(dir)
            assert.ok(failures.some(f => f.startsWith('axiomancer-mechanics/CLAUDE.md:') && f.includes(`(${name})`)), `${name}: ${failures.join('; ')}`)
        } finally { rmSync(dir, { recursive: true, force: true }) }
    }
})

test('a guard message pointing at a section its file lacks fails (the merge-base pointer)', () => {
    const dir = copyTree()
    try {
        const p = join(dir, '.claude/hooks/guard.mjs')
        const text = readFileSync(p, 'utf8')
        assert.ok(text.includes('docs/truth-sources.md → "Measured truth"'))
        writeFileSync(p, text.replace('docs/truth-sources.md → "Measured truth"', 'AGENTS.md → "Measured truth"'))
        const failures = run(dir)
        assert.equal(failures.length, 1, failures.join('; '))
        assert.match(failures[0], /^\.claude\/hooks\/guard\.mjs:\d+: points at AGENTS\.md → "Measured truth", a section that file does not have$/)
        writeFileSync(p, text.replace('docs/truth-sources.md → "Measured truth"', 'docs/nowhere.md → "Measured truth"'))
        assert.match(run(dir)[0], /points at docs\/nowhere\.md, which does not exist/)
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('--root with no value or not a directory is a usage error, not five missing files', () => {
    assert.deepEqual(parseRoot(['node', 's'], '/x'), { root: '/x' })
    assert.match(parseRoot(['node', 's', '--root'], '/x').error, /needs a directory/)
    assert.match(parseRoot(['node', 's', '--root', join(ROOT, 'no-such-dir')], '/x').error, /not a directory/)
    const r = spawnSync(process.execPath, [SCRIPT, '--root'], { encoding: 'utf8' })
    assert.equal(r.status, 2)
    assert.match(r.stderr, /usage:/)
})

test('an astral character before a match does not shift the reported line', () => {
    const hits = findStale('\u{1F600}'.repeat(30) + '\nthere is no measured baseline\n' + 'x\n'.repeat(40))
    assert.equal(hits.length, 1)
    assert.equal(hits[0].line, 2)
})

test('the CLI exits 1 when plan/bearings.md says no measured baseline again', () => {
    const dir = copyTree()
    try {
        const p = join(dir, 'plan/bearings.md')
        writeFileSync(p, readFileSync(p, 'utf8') + '\n- There is no measured\n  baseline during the revamp (D57).\n')
        const r = spawnSync(process.execPath, [SCRIPT, '--root', dir], { encoding: 'utf8' })
        assert.equal(r.status, 1)
        assert.match(r.stderr, /plan\/bearings\.md:\d+: says "no measured baseline"/)
        const ok = spawnSync(process.execPath, [SCRIPT, '--root', copyTree()], { encoding: 'utf8' })
        assert.equal(ok.status, 0, ok.stderr)
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('each file the rule covers fails without the report path, one row per file', () => {
    const table = ['CLAUDE.md', 'AGENTS.md', 'plan/bearings.md', 'docs/game-model.md', 'docs/card-spec.md']
    assert.deepEqual(MUST_NAME_REPORT, table)
    for (const rel of table) {
        const dir = copyTree()
        try {
            const p = join(dir, rel)
            writeFileSync(p, readFileSync(p, 'utf8').split(REPORT).join('docs/reports/elsewhere.md'))
            assert.deepEqual(run(dir), [`${rel}: does not name ${REPORT}`], rel)
        } finally { rmSync(dir, { recursive: true, force: true }) }
    }
})

test('a plain "Baselines are retired." line fails, "No gated balance baseline (D57)." passes', () => {
    for (const s of ['Baselines are retired.', 'The baseline is retired.', 'Baselines were all retired.']) {
        assert.equal(findStale(s).length, 1, s)
        assert.equal(findStale(s)[0].name, 'baselines retired')
    }
    assert.equal(findStale('Baselines are\nretired.').length, 1)
    for (const s of ['No gated balance baseline (D57).', 'Never cite the retired deck-matrix baseline.']) assert.deepEqual(findStale(s), [], s)
})

test('a pointer wrapped over two lines to a missing heading fails, on the line it starts', () => {
    const dir = copyTree()
    try {
        const p = join(dir, '.claude/hooks/guard.mjs')
        const text = readFileSync(p, 'utf8')
        writeFileSync(p, text + '\n// see docs/truth-sources.md\n//   → "No Such Heading"\n')
        const failures = run(dir)
        assert.equal(failures.length, 1, failures.join('; '))
        const line = text.split('\n').length + 1
        assert.equal(failures[0], `.claude/hooks/guard.mjs:${line}: points at docs/truth-sources.md → "No Such Heading", a section that file does not have`)
        writeFileSync(p, text + '\n// see docs/truth-sources.md\n//   → "Measured truth"\n')
        assert.deepEqual(run(dir), [])
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('a missing instruction file fails', () => {
    const dir = copyTree()
    try {
        rmSync(join(dir, 'docs/card-spec.md'))
        assert.deepEqual(run(dir), ['docs/card-spec.md: missing (an instruction file the chain reads)'])
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('findStale: each stale phrasing, wrapped or not, and the live rule passing', () => {
    const stale = [
        'There is no measured\n  baseline during the revamp.',
        'No measured balance baseline (D57).',
        'No measurement exists for that.',
        'Retired (D57, R1): none is current until R9 re-measures.',
        '| **Measured baselines** | Win-rate curves | **Retired** (D57) |',
        'A balance question is answered "not\n  measured".',
        'A balance question gets "not measured".',
    ]
    for (const s of stale) assert.equal(findStale(s).length >= 1, true, s)
    const live = [
        `A balance question reads \`${REPORT}\` and names its stamp; what it does not cover gets "not measured".`,
        'a measurement, not a gated baseline (D57); a question it does not cover gets "not measured".',
        'Never cite the retired deck-matrix baseline.',
        'No gated balance baseline (D57).',
    ]
    for (const s of live) assert.deepEqual(findStale(s), [], s)
})

test('findStale reports the line a wrapped match starts on', () => {
    const hits = findStale('one\ntwo\nthere is no measured\nbaseline here\n')
    assert.equal(hits.length, 1)
    assert.equal(hits[0].line, 3)
})

test('CLAUDE.md without the @AGENTS.md line fails; the line in a fence or a code span does not count', () => {
    const dir = copyTree()
    try {
        const p = join(dir, 'CLAUDE.md')
        const text = readFileSync(p, 'utf8')
        assert.ok(text.split('\n').includes(IMPORT_LINE))
        writeFileSync(p, text.split('\n').filter(l => l !== IMPORT_LINE).join('\n'))
        const failures = run(dir)
        assert.equal(failures.length, 1, failures.join('; '))
        assert.match(failures[0], /^CLAUDE\.md: has no @AGENTS\.md line of its own/)
        writeFileSync(p, text.replace(IMPORT_LINE, '`@AGENTS.md`'))
        assert.equal(run(dir).length, 1)
        writeFileSync(p, text.replace(IMPORT_LINE, 'see @AGENTS.md here'))
        assert.equal(run(dir).length, 1)
        writeFileSync(p, text.replace(IMPORT_LINE, '```\n@AGENTS.md\n```'))
        assert.equal(run(dir).length, 1)
    } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('hasImport: a line of its own outside a fence, CRLF included', () => {
    assert.equal(hasImport('a\n\n@AGENTS.md\n\nb'), true)
    assert.equal(hasImport('a\r\n@AGENTS.md\r\nb'), true)
    assert.equal(hasImport('~~~\n@AGENTS.md\n~~~\n'), false)
    assert.equal(hasImport('```\n@AGENTS.md\n```\n@AGENTS.md\n'), true)
    assert.equal(hasImport('@AGENTS.md.bak\n'), false)
    assert.equal(hasImport(' @AGENTS.md\n'), false)
    assert.equal(hasImport('```\n~~~\n@AGENTS.md\n```\n'), false, 'a ~~~ line does not close a ``` fence')
    assert.equal(hasImport('````\n```\n@AGENTS.md\n````\n'), false, 'a shorter closer does not close')
    assert.equal(hasImport('```\n```js\n@AGENTS.md\n```\n'), false, 'a closer has no info string')
    assert.equal(hasImport('```\nx\n@AGENTS.md\n'), false, 'an unclosed fence runs to the end')
    assert.equal(hasImport('````\nx\n`````\n@AGENTS.md\n'), true, 'a longer closer closes')
})

test('AGENTS.md at the budget passes, one byte over fails naming file, size and budget', () => {
    const dir = copyTree()
    try {
        const p = join(dir, 'AGENTS.md')
        const text = readFileSync(p, 'utf8')
        const pad = n => text + '\n' + 'x'.repeat(n - Buffer.byteLength(text) - 1)
        writeFileSync(p, pad(AGENTS_BUDGET))
        assert.deepEqual(run(dir), [])
        writeFileSync(p, pad(AGENTS_BUDGET + 1))
        const failures = run(dir)
        assert.equal(failures.length, 1, failures.join('; '))
        assert.match(failures[0], new RegExp(`^AGENTS\\.md: ${AGENTS_BUDGET + 1} bytes, over its budget of ${AGENTS_BUDGET}`))
    } finally { rmSync(dir, { recursive: true, force: true }) }
})
