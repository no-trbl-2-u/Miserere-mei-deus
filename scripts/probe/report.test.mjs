// scripts/probe/report.test.mjs — the probe run's report, on canned results
// (spec 210.17). Nothing here starts a session.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { REPORT_PATH, finishRun, reportText, writeReport } from './report.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const routes = JSON.parse(fs.readFileSync(path.join(HERE, 'routes.json'), 'utf8'))
const canned = routes.map((r, i) => (i === 3 ? { id: r.id, pass: false, reason: 'none of /messy, /plot offered or run' } : { id: r.id, pass: true, reason: '' }))
const routeLines = (text) => text.split('\n').filter((l) => /^- (PASS|FAIL) /.test(l))

test('the report holds its date, the commit and one line per route', () => {
  const text = reportText({ date: '2026-12-17', commit: 'abc1234', results: canned })
  assert.match(text, /run 2026-12-17 at abc1234, 9\/10 passed/)
  const lines = routeLines(text)
  assert.equal(lines.length, 10)
  assert.equal(lines.length, routes.length)
  assert.match(lines[3], /^- FAIL `loose-dump`: none of/)
  assert.match(lines[0], /^- PASS `add-feature`$/)
})

test('writeReport leaves docs/reports/probe/latest.md under the root it is given', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-report-'))
  try {
    const file = writeReport(root, { date: '2026-12-17', commit: 'abc1234', results: canned })
    assert.equal(file, path.join(root, REPORT_PATH))
    assert.equal(REPORT_PATH, 'docs/reports/probe/latest.md')
    assert.equal(routeLines(fs.readFileSync(file, 'utf8')).length, 10)
    writeReport(root, { date: '2026-12-18', commit: 'def5678', results: canned.slice(0, 2) })
    assert.equal(routeLines(fs.readFileSync(file, 'utf8')).length, 2, 'a second run replaces the first')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('only a run of every sentence writes the report, and run.mjs writes through that guard', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-report-'))
  const input = { date: '2026-12-17', commit: 'abc1234', results: canned }
  try {
    assert.equal(finishRun(root, ['add-feature'], input), null)
    assert.equal(fs.existsSync(path.join(root, REPORT_PATH)), false)
    assert.equal(finishRun(root, [], input), path.join(root, REPORT_PATH))
    assert.equal(routeLines(fs.readFileSync(path.join(root, REPORT_PATH), 'utf8')).length, 10)
    const run = fs.readFileSync(path.join(HERE, 'run.mjs'), 'utf8')
    assert.match(run, /finishRun\(ROOT, only, /)
    assert.doesNotMatch(run, /writeReport/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
