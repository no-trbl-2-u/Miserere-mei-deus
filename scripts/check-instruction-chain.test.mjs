// Tests for scripts/check-instruction-chain.mjs (spec 209, A1 and A2).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { INSTRUCTION_FILES, MUST_NAME_REPORT, REPORT, findStale, run } from './check-instruction-chain.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPT = join(ROOT, 'scripts', 'check-instruction-chain.mjs')

function copyTree() {
    const dir = mkdtempSync(join(tmpdir(), 'instruction-chain-'))
    for (const rel of INSTRUCTION_FILES) {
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

test('CLAUDE.md or AGENTS.md without the report path fails', () => {
    assert.deepEqual(MUST_NAME_REPORT, ['CLAUDE.md', 'AGENTS.md'])
    for (const rel of MUST_NAME_REPORT) {
        const dir = copyTree()
        try {
            const p = join(dir, rel)
            writeFileSync(p, readFileSync(p, 'utf8').split(REPORT).join('docs/reports/elsewhere.md'))
            assert.deepEqual(run(dir), [`${rel}: does not name ${REPORT}`])
        } finally { rmSync(dir, { recursive: true, force: true }) }
    }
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
