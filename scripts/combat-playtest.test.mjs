// node --test scripts/combat-playtest.test.mjs
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

import {
  DEFAULT_BASE_URL, MEASURED_HISTORY, SIM_HISTORY, buildRows, fixtureLink, lastLine, measuredFor,
  parseVerdicts, pickSurvivors, renderReport, renderSheet, reportPath,
} from './combat-playtest.mjs'

const fx = (node) => ({ id: `playtest-${node}`, seed: `playtest-${node}`, arrive: true, world: { continent: 'coastal-continent', map: 'breakwater', node } })
const fight = (nodeId, enemySlug, isBoss = false, playerLevel = 1, enemyLevel = 2) =>
  ({ fight: `${nodeId}/${enemySlug}`, nodeId, enemySlug, isBoss, playerLevel, enemyLevel, map: 'breakwater', continent: 'coastal-continent', fixture: fx(nodeId) })
const c = (f, deck, spread, winRate, p10) => ({ fight: f, deck, spread, winRate, lowestVitaeFractionP10: p10 })

const FIGHTS = [
  fight('bw-w2', 'quay-crab'),
  fight('bw-m1', 'quay-crab'),
  fight('bw-w5', 'wreckmaster', false, 2, 8),
  fight('bw-k2', 'saint-beneath', true, 8, 8),
  fight('bw-x9', 'unmeasured-foe'),
]
const CELLS = [
  c('bw-w2/quay-crab', 'grey', 'even', 1, 0.94),
  c('bw-w2/quay-crab', 'blood-price', 'even', 1, 0.79),
  c('bw-m1/quay-crab', 'grey', 'even', 1, 0.80),
  c('bw-w5/wreckmaster', 'grey', 'even', 1, 0.58),
  c('bw-k2/saint-beneath', 'grey', 'even', 1, 0.54),
  c('bw-k2/saint-beneath', 'blood-price', 'body', 0.92, 0.11),
]
const MEASURED = { date: '2026-12-21', commit: 'abc1234', runs: 300, cells: CELLS }
const SIM = { date: '2026-12-21', commit: '644d0a428f80', personas: { cautious: { runs: 5, chapterClear: 5 }, rusher: { runs: 5, chapterClear: 4 } } }

test('measuredFor reads the new-run cell and the one closest to death', () => {
  const m = measuredFor(CELLS, 'bw-k2/saint-beneath')
  assert.equal(m.newRun.deck, 'grey')
  assert.equal(m.worst.lowestVitaeFractionP10, 0.11)
  assert.equal(measuredFor(CELLS, 'bw-x9/unmeasured-foe'), null)
})

test('pickSurvivors keeps each foe where the new run gets closest to death, plus every door, in crossing order', () => {
  const picked = pickSurvivors(FIGHTS, CELLS).map((f) => f.fight)
  assert.deepEqual(picked, ['bw-m1/quay-crab', 'bw-w5/wreckmaster', 'bw-k2/saint-beneath', 'bw-x9/unmeasured-foe'])
})

test('a fixture link decodes back to the fixture', () => {
  const link = fixtureLink('http://localhost:8081/', fx('bw-k2'))
  const url = new URL(link)
  assert.equal(url.pathname, '/exploration')
  assert.deepEqual(JSON.parse(url.searchParams.get('fixture')), fx('bw-k2'))
})

test('the sheet numbers each fight and names where its numbers come from', () => {
  const rows = buildRows(FIGHTS, MEASURED)
  const sheet = renderSheet(rows, { measured: MEASURED, sim: SIM, date: '2026-12-21' })
  assert.match(sheet, /measured truth at abc1234/)
  assert.match(sheet, /sim at 644d0a4/)
  assert.match(sheet, /cautious 5\/5, rusher 4\/5/)
  assert.match(sheet, /\| 3 \| bw-k2 saint-beneath \(door\) \| L8 v L8 \| 100% \/ 0\.54 \| 92% \/ 0\.11 \(blood-price body\) \|/)
  assert.match(sheet, /\| 4 \| bw-x9 unmeasured-foe \| L1 v L2 \| not measured \| not measured \|/)
  assert.ok(sheet.includes(`(${DEFAULT_BASE_URL}/exploration?fixture=`))
})

test('parseVerdicts reads numbers or node ids, skips comments, and refuses bad lines', () => {
  const rows = buildRows(FIGHTS, MEASURED)
  const v = parseVerdicts('# my night\n1 y n easy\n\nbw-k2 Y y nearly died | twice\n', rows)
  assert.deepEqual(v.get(1), { winnable: 'y', dangerous: 'n', note: 'easy' })
  assert.deepEqual(v.get(3), { winnable: 'y', dangerous: 'y', note: 'nearly died | twice' })
  assert.throws(() => parseVerdicts('9 y y', rows), /no fight '9'/)
  assert.throws(() => parseVerdicts('1 maybe y', rows), /y, n or \?/)
  assert.throws(() => parseVerdicts('1 y y\nbw-m1 n n', rows), /two lines/)
})

test('the report puts both verdicts beside the numbers and marks the rest not played', () => {
  const rows = buildRows(FIGHTS, MEASURED)
  const v = parseVerdicts('3 y y nearly died | twice\n1 ? n', rows)
  const report = renderReport(rows, v, { measured: MEASURED, sim: SIM, date: '2026-12-21', commit: 'def5678' })
  assert.match(report, /^# Combat playtest, 2026-12-21/)
  assert.match(report, /played at def5678; measured truth at abc1234/)
  assert.match(report, /Played 2 of 4\. Winnable: 1 yes, 0 no\. Dangerous: 1 yes, 1 no\./)
  assert.match(report, /\| 3 \| bw-k2 saint-beneath \(door\) .*\| yes \| yes \| nearly died \\\| twice \|/)
  assert.match(report, /\| 1 \| bw-m1 quay-crab .*\| unsure \| no \|  \|/)
  assert.match(report, /\| 2 \| bw-w5 wreckmaster .*\| not played \| not played \|  \|/)
})

test('a second sitting on the same day gets its own file', () => {
  const taken = new Set(['/r/2026-12-21.md', '/r/2026-12-21-2.md'])
  assert.equal(reportPath('2026-12-21', '/r', (p) => taken.has(p)), join('/r', '2026-12-21-3.md'))
  assert.equal(reportPath('2026-12-22', '/r', (p) => taken.has(p)), join('/r', '2026-12-22.md'))
})

test('the committed reports it reads parse, and carry the fields the sheet uses', () => {
  for (const path of [MEASURED_HISTORY, SIM_HISTORY]) assert.ok(existsSync(path), path)
  const measured = lastLine(readFileSync(MEASURED_HISTORY, 'utf8'))
  assert.ok(measured.commit && measured.cells.length > 0)
  assert.ok(measured.cells.some((x) => x.deck === 'grey' && x.spread === 'even' && typeof x.lowestVitaeFractionP10 === 'number'))
  const sim = lastLine(readFileSync(SIM_HISTORY, 'utf8'))
  assert.ok(sim.commit && Object.values(sim.personas).every((p) => typeof p.chapterClear === 'number'))
  assert.equal(lastLine(''), null)
})
