// Tests for scripts/check-plan-size.mjs (spec 209, chunk 209.4): the size
// lint holds the BUDGETS map of scripts/plan-prune.mjs, green at exactly the
// budget, red one line over, and green on the live tree.

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { BUDGETS } from './plan-prune.mjs'
import { checkSize, lineCount, EXEMPT } from './check-plan-size.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPT = path.join(ROOT, 'scripts', 'check-plan-size.mjs')

function fixture(sizes = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-size-'))
  fs.mkdirSync(path.join(root, 'plan'))
  for (const [file, budget] of Object.entries(BUDGETS)) {
    const n = sizes[file] ?? budget
    fs.writeFileSync(path.join(root, file), 'line\n'.repeat(n))
  }
  return root
}

test('lineCount counts as wc -l does', () => {
  assert.equal(lineCount(''), 0)
  assert.equal(lineCount('a\n'), 1)
  assert.equal(lineCount('a\nb'), 2)
  assert.equal(lineCount('a\n\n'), 2)
})

test('green at exactly the budget', () => {
  const root = fixture()
  const { findings, counts } = checkSize(root)
  assert.deepEqual(findings, [])
  assert.equal(counts.length, Object.keys(BUDGETS).length)
  const run = spawnSync(process.execPath, [SCRIPT, '--root', root], { encoding: 'utf8' })
  assert.equal(run.status, 0)
})

test('red one line over, naming the file, count, budget and /consolidate', () => {
  for (const [file, budget] of Object.entries(BUDGETS)) {
    const root = fixture({ [file]: budget + 1 })
    const { findings } = checkSize(root)
    assert.equal(findings.length, 1)
    assert.ok(findings[0].includes(file))
    assert.ok(findings[0].includes(`${budget + 1} lines`))
    assert.ok(findings[0].includes(`budget of ${budget}`))
    assert.ok(findings[0].includes('run /consolidate'))
    const run = spawnSync(process.execPath, [SCRIPT, '--root', root], { encoding: 'utf8' })
    assert.equal(run.status, 1)
    assert.ok(run.stderr.includes('run /consolidate'))
  }
})

test('the budgets are the prune script map, never restated', () => {
  const src = fs.readFileSync(SCRIPT, 'utf8')
  assert.ok(/import \{ BUDGETS \} from '\.\/plan-prune\.mjs'/.test(src))
  const code = src.replace(/\/\/.*$/gm, '')
  for (const n of Object.values(BUDGETS)) assert.ok(!new RegExp(`\\b${n}\\b`).test(code), `budget ${n} restated`)
})

test('the archives are exempt by name and never carry a budget', () => {
  assert.deepEqual(EXEMPT, ['plan/ARCHIVE.md', 'plan/ARCHIVE-queues.md'])
  for (const f of EXEMPT) assert.equal(BUDGETS[f], undefined)
  const root = fixture()
  for (const f of EXEMPT) fs.writeFileSync(path.join(root, f), 'line\n'.repeat(50000))
  assert.deepEqual(checkSize(root).findings, [])
})

test('plan/notes.md is not linted here (the prune holds its cap)', () => {
  assert.equal(BUDGETS['plan/notes.md'], undefined)
})

test('the live queue files are within budget', () => {
  const out = execFileSync(process.execPath, [SCRIPT], { encoding: 'utf8' })
  assert.ok(out.includes('within budget'))
})
