// scripts/measured-compare.test.mjs — the pure measured-truth compare and renderers (R12a A5).

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import {
  MAX_COMMIT_LINES, MAX_DRIFT_LINES, auditRowTitle, compare, expectedEntryProblem, familyCellText, fileDrifts, historyLine, ledgerText, openDriftIssue, renderAuditRow, renderDigestSection,
  splitExpected,
  renderLatest, rewardLaneRows, selfBurnRows,
} from './measured-compare.mjs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import { parseRows } from './audit-sweep.mjs'
import { lintFile } from './check-plan-queues.mjs'

function cell(over = {}) {
  return {
    fight: 'bw-17/death-beholder', isBoss: true, playerLevel: 2, enemyLevel: 1, spread: 'even', deck: 'grey',
    winRate: 0.5, meanRounds: 6, lowestVitaeFractionMean: 0.3, lowestVitaeFractionP10: 0.1, playerHpTakenMean: 40,
    ...over,
  }
}

const NONE = { drifts: [], ledgerMoves: [] }

function line(cells, over = {}) {
  return {
    date: '2026-10-13', commit: 'bbbbbbb', runs: 300, seed: 1, cells,
    decks: { grey: { deckCards: ['grey-strike'], deadCardRate: 0 } }, ...over,
  }
}

const previous = line([cell()], { date: '2026-10-06', commit: 'aaaaaaa' })

test('compare: the first line never drifts', () => {
  assert.deepEqual(compare({ current: line([cell({ winRate: 0 })]), previous: null }), NONE)
})

test('compare: moves under every threshold are not drifts', () => {
  const current = line([cell({ winRate: 0.59, lowestVitaeFractionP10: 0.24, meanRounds: 7.9 })])
  assert.deepEqual(compare({ current, previous }), NONE)
})

test('compare: a move of exactly a threshold, either way, is a drift', () => {
  const current = line([cell({ winRate: 0.4, lowestVitaeFractionP10: 0.25, meanRounds: 8 })])
  const { drifts } = compare({ current, previous })
  assert.deepEqual(drifts.map((d) => d.metric), ['winRate', 'lowestVitaeFractionP10', 'meanRounds'])
  const win = drifts[0]
  assert.equal(win.previous, 0.5)
  assert.equal(win.current, 0.4)
  assert.equal(win.commit, 'bbbbbbb')
  assert.equal(win.previousCommit, 'aaaaaaa')
  assert.equal(win.spread, 'even')
})

test('compare: thresholds are read from the argument', () => {
  const current = line([cell({ winRate: 0.55 })])
  assert.equal(compare({ current, previous, thresholds: { winRatePoints: 5 } }).drifts.length, 1)
})

test('compare: a cell with no counterpart is skipped', () => {
  const current = line([cell({ spread: 'body', winRate: 0 })])
  assert.deepEqual(compare({ current, previous }), NONE)
})

const [drift] = compare({ current: line([cell({ winRate: 0.2 })]), previous }).drifts

test('A10: a cell whose player or foe changed level is a ledger move and no drift, whatever its win rate did', () => {
  for (const [field, moved] of [['playerLevel', { playerLevel: [2, 3], enemyLevel: [1, 1] }], ['enemyLevel', { playerLevel: [2, 2], enemyLevel: [1, 3] }]]) {
    for (const winRate of [0.5, 0]) {
      const { drifts, ledgerMoves } = compare({ current: line([cell({ [field]: 3, winRate })]), previous })
      assert.deepEqual(drifts, [], `${field}, win rate ${winRate}`)
      assert.deepEqual(ledgerMoves, [{ key: 'bw-17/death-beholder|grey|even', ...moved }])
    }
  }
})

test('compare: a moved cell leaves the other cells to drift, and a line without levels compares as before', () => {
  const before = line([cell(), cell({ deck: 'defender' })], { commit: 'aaaaaaa' })
  const { drifts, ledgerMoves } = compare({ current: line([cell({ enemyLevel: 2, winRate: 0 }), cell({ deck: 'defender', winRate: 0 })]), previous: before })
  assert.deepEqual([drifts.map((d) => d.deck), ledgerMoves.length], [['defender'], 1])
  const { playerLevel, enemyLevel, ...old } = cell()
  const unlevelled = compare({ current: line([cell({ winRate: 0 })]), previous: line([old]) })
  assert.deepEqual([unlevelled.drifts.length, unlevelled.ledgerMoves.length], [1, 0])
})

test('ledgerText: one line with the count and both commits, and none when nothing moved', () => {
  const lines = { previous, current: line([]) }
  const move = { key: 'k', playerLevel: [1, 2], enemyLevel: [1, 1] }
  assert.equal(ledgerText([move, move], lines), 'ledger moved: 2 cells changed level between `aaaaaaa` and `bbbbbbb`')
  assert.equal(ledgerText([move], lines), 'ledger moved: 1 cell changed level between `aaaaaaa` and `bbbbbbb`')
  assert.equal(ledgerText([], lines), null)
  assert.equal(renderLatest(line([cell()])).includes('ledger moved'), false)
})

/** `n` drifts of one run, each a cell of its own. */
const many = (n) => Array.from({ length: n }, (_, i) => ({ ...drift, fight: `bw-${i}/foe` }))
const RUN = { date: '2026-10-13', commits: ['c1c1c1c tune: the Beholder hits harder', 'd2d2d2d fix: a die is not kept'] }

test('renderAuditRow: one [content] row with a table line per drift, both commits and the engine commits', () => {
  const drifts = [drift, { ...drift, metric: 'meanRounds', previous: 6, current: 9 }, { ...drift, spread: 'body', current: 0.1 }]
  const row = renderAuditRow(drifts, RUN)
  assert.match(row, /^### \[ \] \[content\] measured drift: 2 cells moved, aaaaaaa to bbbbbbb\n- category: content\n/, 'two metrics of one cell are one cell')
  assert.match(row, /the measured-truth run of 2026-10-13 /)
  assert.deepEqual(row.match(/^  \| bw-.*$/gm), [
    '  | bw-17/death-beholder | grey | even | winRate | 50% | 20% |',
    '  | bw-17/death-beholder | grey | even | meanRounds | 6.0 | 9.0 |',
    '  | bw-17/death-beholder | grey | body | winRate | 50% | 10% |',
  ])
  assert.match(row, /- commits: in `aaaaaaa\.\.bbbbbbb`, these touched .*:\n  - c1c1c1c tune: the Beholder hits harder\n  - d2d2d2d fix: a die is not kept\n- next: T's call/)
  assert.match(row, /D88, D99/)
  assert.ok(row.endsWith('\n'))
  assert.match(renderAuditRow([drift], { ...RUN, commits: [] }), /- commits: none in `aaaaaaa\.\.bbbbbbb` touched /)
})

test('renderAuditRow: a broad change is cut at a cap that says how much is left out', () => {
  const row = renderAuditRow(many(MAX_DRIFT_LINES + 7), { ...RUN, commits: Array.from({ length: MAX_COMMIT_LINES + 3 }, (_, i) => `c${i} change ${i}`) })
  assert.match(row, /measured drift: 107 cells moved/, 'the title still counts them all')
  assert.equal(row.match(/^  \| bw-/gm).length, MAX_DRIFT_LINES)
  assert.match(row, /^  \| and 7 more, /m)
  assert.equal(row.match(/^  - c\d+ change/gm).length, MAX_COMMIT_LINES)
  assert.match(row, /^  - and 3 more$/m)
  assert.equal(renderAuditRow(many(MAX_DRIFT_LINES), RUN).includes('more, in the last two'), false)
})

test('fileDrifts: a run is one row under ## Pending, whatever it moved, and the queue still lints', () => {
  const base = '# Audit\n\n## Pending\n\n### [ ] [bug] old\n- category: bug\n'
  for (const drifts of [[drift], many(3), many(40)]) {
    const { text, title } = fileDrifts(base, drifts, RUN)
    const lines = text.split('\n')
    assert.equal(title, auditRowTitle(drifts))
    assert.equal(lines[lines.indexOf('## Pending') + 2], title)
    assert.equal(text.match(/^### /gm).length, 2)
    assert.ok(text.includes('\n\n### [ ] [bug] old'), 'one blank line before the old first row')
    assert.deepEqual(lintFile(text, 'audit').findings, [])
    const [row] = parseRows(text)
    assert.deepEqual([row.open, row.category, row.tags], [true, 'content', ['content']], '/iterate and the sweep still see a content row')
  }
})

test('fileDrifts: no drift changes nothing, and a run already filed is not filed again', () => {
  assert.deepEqual(fileDrifts('# Audit\n', [], RUN), { text: '# Audit\n', title: null })
  const once = fileDrifts('## Pending\n', [drift], RUN).text
  assert.deepEqual(fileDrifts(once, [drift], RUN), { text: once, title: null })
})

test('fileDrifts: never leaves two blank lines in a row, and keeps CRLF', () => {
  const doubled = (t) => /\n[ \t]*\r?\n[ \t]*\r?\n/.test(t)
  const base = '# Audit\n\n## Pending\n\n### [ ] [bug] old\n- category: bug\n'
  const one = fileDrifts(base, [drift], RUN).text
  assert.ok(!doubled(one), 'filing into a file that already has a blank under Pending')
  assert.ok(!doubled(fileDrifts(one, [{ ...drift, commit: 'ccccccc' }], RUN).text), 'one run after another')
  assert.ok(!doubled(fileDrifts('## Pending\n\n\n### [ ] [bug] old\n', [drift], RUN).text))
  const crlf = fileDrifts(base.replace(/\n/g, '\r\n'), [drift], RUN).text
  assert.ok(!/[^\r]\n/.test(crlf), 'every line break stays CRLF')
  assert.ok(!doubled(crlf))
})

test('fileDrifts: no Pending heading is an error when there is a row to add', () => {
  assert.throws(() => fileDrifts('# Audit\n', [drift], RUN), /Pending/)
})

test('historyLine and latest.md: the Act Boss is kept and marked on its row', () => {
  const report = { runs: 300, seed: 1, cells: [cell({ fight: 'ld-16/creditor', actBoss: true })], decks: {} }
  const h = historyLine(report, { date: '2026-12-22', commit: 'ddddddd' })
  assert.equal(h.cells[0].actBoss, true)
  assert.match(renderLatest(line(h.cells)), /\| ld-16\/creditor \(door, Act Boss\) \|/)
  assert.equal('actBoss' in historyLine({ ...report, cells: [cell()] }, { date: 'd', commit: 'c' }).cells[0], false)
})

test('historyLine: stamps the report and slims each cell', () => {
  const report = { runs: 300, seed: 1, cells: [{ ...cell(), map: 'breakwater', nodeId: 'bw-17', enemySlug: 'death-beholder', runs: 300, seed: 1 }], decks: {} }
  const h = historyLine(report, { date: '2026-10-13', commit: 'bbbbbbb' })
  assert.deepEqual(Object.keys(h), ['date', 'commit', 'runs', 'seed', 'cells', 'decks'])
  assert.equal(h.cells[0].map, undefined)
  assert.equal(h.cells[0].winRate, 0.5)
})

test('renderLatest: stamped header, generated note and a row per fight', () => {
  const md = renderLatest(line([cell(), cell({ fight: 'bw-2/float-eye', isBoss: false, winRate: 1 })]))
  assert.match(md, /Every foe fights at its authored VITAE\. The app multiplies it/)
  assert.match(md, /measured at bbbbbbb, 2026-10-13, 300 runs, seed 1/)
  assert.match(md, /do not edit/)
  assert.match(md, /\| bw-17\/death-beholder \(door\) \| L2 v L1 \| 50% \/ 0\.10 \|/)
  assert.match(md, /\| bw-2\/float-eye \| L2 v L1 \| 100% \/ 0\.10 \|/)
  assert.doesNotMatch(md, /baseline/i)
})

test('renderDigestSection: no run, a stale run, a first run, no drift and drifts', () => {
  assert.match(renderDigestSection(null, null, []), /No measured-truth run yet/)
  const stale = renderDigestSection(previous, null, [], { sinceDate: '2026-10-10' })
  assert.match(stale, /No run since the last entry/)
  assert.doesNotMatch(stale, /\|/)
  const current = line([cell({ winRate: 0.2 })])
  assert.match(renderDigestSection(current, null, []), /First run/)
  assert.match(renderDigestSection(line([cell()]), previous, []), /No drift past the thresholds/)
  const withDrift = renderDigestSection(current, previous, [drift], { sinceDate: '2026-10-10' })
  assert.match(withDrift, /1 drift\(s\) past the thresholds, filed as one `\[content\]` AUDIT row/)
  assert.match(withDrift, /bw-17\/death-beholder, grey even: winRate 50% -> 20%/)
  assert.match(withDrift, /compared with aaaaaaa/)
  assert.doesNotMatch(withDrift, /ledger moved/)
  const { drifts, ledgerMoves } = compare({ current: line([cell({ enemyLevel: 2, winRate: 0.2 })]), previous })
  const moved = renderDigestSection(line([cell({ enemyLevel: 2, winRate: 0.2 })]), previous, drifts, { ledgerMoves })
  assert.match(moved, /^ledger moved: 1 cell changed level between `aaaaaaa` and `bbbbbbb`\.$/m)
  assert.match(moved, /No drift past the thresholds/)
})

const family = {
  family: true, laneIds: ['elementalist'], poolSize: 30, drawSize: 20,
  draws: [['a'], ['b'], ['c']], deadCardRate: 0.05,
}

function famLine() {
  return line([
    cell({ selfBurnMean: 0 }),
    cell({ deck: 'elementalist', selfBurnMean: 2.5, playerHpTakenMean: 6 }),
    cell({
      deck: 'elementalist~20of30', winRate: 0.9, lowestVitaeFractionP10: 0.4, selfBurnMean: 1,
      winRateMin: 0.75, winRateMax: 1, lowestVitaeFractionP10Min: 0.2, lowestVitaeFractionP10Max: 0.6,
    }),
  ], {
    decks: {
      grey: { deckCards: ['grey-strike'], deadCardRate: 0 },
      elementalist: { deckCards: Array(20).fill('x'), deadCardRate: 0 },
      'elementalist~20of30': family,
    },
  })
}

test('historyLine: keeps selfBurnMean and the family range fields, and adds none a cell lacks', () => {
  const report = famLine()
  const h = historyLine(report, { date: '2026-10-25', commit: 'ccccccc' })
  assert.equal(h.cells[0].selfBurnMean, 0)
  assert.equal(h.cells[2].winRateMin, 0.75)
  assert.equal(h.cells[2].lowestVitaeFractionP10Max, 0.6)
  assert.equal('winRateMin' in h.cells[0], false)
  const old = historyLine({ runs: 300, seed: 1, cells: [cell()], decks: {} }, { date: '2026-10-13', commit: 'b' })
  assert.equal('selfBurnMean' in old.cells[0], false)
  assert.equal(h.decks['elementalist~20of30'].draws.length, 3)
})

test('familyCellText: median win / median p10 and the win-rate range', () => {
  assert.equal(familyCellText(famLine().cells[2]), '90% / 0.40 (75%-100%)')
  assert.equal(familyCellText(undefined), '-')
})

test('renderLatest: plain decks in the fight table, families in Sampled decks, a Self-burn section', () => {
  const md = renderLatest(famLine())
  const [fightTable, rest] = md.split('## Sampled decks')
  assert.match(fightTable, /\| fight \| level \| grey even \| elementalist even \|/)
  assert.doesNotMatch(fightTable, /~20of30/)
  assert.match(rest, /\| fight \| level \| elementalist~20of30 even \|/)
  assert.match(rest, /\| 90% \/ 0\.40 \(75%-100%\) \|/)
  assert.match(md, /## Self-burn/)
  assert.match(md, /\| elementalist \| 6\.0 \| 2\.5 \| 6\.0 \| 2\.5 \|/)
  assert.match(md, /\| grey \| 40\.0 \| 0\.0 \|/)
  assert.match(md, /- \*\*elementalist~20of30\*\*: 3 draws of 20 distinct cards from a 30-card pool \(elementalist\); mean dead-card rate 5%/)
  assert.doesNotMatch(md, /\["a"\]/)
})

test('selfBurnRows: an old line with no selfBurnMean renders no section; a missing field reads -', () => {
  assert.deepEqual(selfBurnRows(line([cell()])), [])
  assert.doesNotMatch(renderLatest(line([cell()])), /Self-burn|Sampled decks/)
  const mixed = selfBurnRows(line([cell({ selfBurnMean: 1 }), cell({ deck: 'old' })]))
  assert.ok(mixed.includes('| old | 40.0 | - | 40.0 | - |'))
})

test('compare: no drift for a deck the previous line lacks, a family cell drifts like a deck', () => {
  const current = famLine()
  assert.deepEqual(compare({ current, previous }), NONE)
  const before = famLine()
  const moved = famLine()
  moved.cells[2] = { ...moved.cells[2], winRate: 0.5 }
  const { drifts } = compare({ current: moved, previous: before })
  assert.deepEqual(drifts.map((d) => [d.deck, d.metric]), [['elementalist~20of30', 'winRate']])
})

test('renderDigestSection: still renders the doors with families in the line', () => {
  const out = renderDigestSection(famLine(), null, [])
  assert.match(out, /Doors/)
  assert.doesNotMatch(out, /~20of30/)
})

const state = (worn, lanes, shares) => ({ worn, lanes, offered: 360, shares })

const baselineRow = {
  character: null, name: 'No character',
  start: state([], [], { grey: 1 }),
  late: state(['relic-a', 'relic-b', 'relic-c'], ['blood-price', 'elementalist'], { 'blood-price': 0.6, elementalist: 0.4 }),
}

test('historyLine: carries rewardLanes when the report has them, and none otherwise', () => {
  const rewardLanes = { rolls: 400, seed: 1, rows: [baselineRow] }
  const withRows = historyLine({ runs: 300, seed: 1, cells: [cell()], decks: {}, rewardLanes }, { date: 'd', commit: 'c' })
  assert.deepEqual(withRows.rewardLanes, rewardLanes)
  const without = historyLine({ runs: 300, seed: 1, cells: [cell()], decks: {} }, { date: 'd', commit: 'c' })
  assert.equal('rewardLanes' in without, false)
})

test('rewardLaneRows: an old line with no rewardLanes renders no section', () => {
  assert.deepEqual(rewardLaneRows(line([cell()])), [])
  assert.equal(renderLatest(line([cell()])).includes('Reward lanes by character'), false)
})

test('rewardLaneRows: an empty roster holds the baseline row only, with the empty-roster note', () => {
  const text = rewardLaneRows(line([cell()], { rewardLanes: { rolls: 400, seed: 1, rows: [baselineRow] } })).join('\n')
  assert.match(text, /^## Reward lanes by character/)
  assert.match(text, /No roster character yet: the no-character baseline row only\./)
  assert.match(text, /\| no character \| start \| none \| grey fallback \| grey 100% \|/)
  assert.match(text, /\| no character \| late \| relic-a, relic-b, relic-c \| blood-price, elementalist \| blood-price 60%, elementalist 40% \|/)
  assert.equal(text.split('\n').filter((l) => l.startsWith('| ') && !l.includes('---')).length, 3)
})

test('rewardLaneRows: a character row gets start and late lines and drops the empty-roster note', () => {
  const hero = {
    character: 'hero', name: 'Hero',
    start: state(['relic-a'], ['a', 'b'], { a: 0.5, b: 0.5 }),
    late: state(['relic-a', 'relic-b', 'relic-c'], ['a', 'b', 'c'], { a: 0.4, b: 0.3, c: 0.3 }),
  }
  const text = rewardLaneRows(line([cell()], { rewardLanes: { rolls: 400, seed: 1, rows: [hero, baselineRow] } })).join('\n')
  assert.equal(text.includes('No roster character yet'), false)
  assert.match(text, /\| Hero \| start \| relic-a \| a, b \| a 50%, b 50% \|/)
  assert.match(text, /\| Hero \| late \| relic-a, relic-b, relic-c \| a, b, c \| a 40%, b 30%, c 30% \|/)
})

test('renderLatest: the section sits before Decks; compare ignores it', () => {
  const rewardLanes = { rolls: 400, seed: 1, rows: [baselineRow] }
  const current = line([cell({ winRate: 0.5 })], { rewardLanes })
  const text = renderLatest(current)
  assert.ok(text.indexOf('## Reward lanes by character') < text.indexOf('## Decks'))
  assert.deepEqual(compare({ current, previous: line([cell()], { rewardLanes: { ...rewardLanes, rolls: 1 } }) }), NONE)
})

test('renderLatest: names the grey pair worn column and the bare control, and marks each deck', () => {
  const worn = line([cell(), cell({ deck: 'grey+bare' })], {
    decks: {
      grey: { worn: 'grey-pair', deckCards: ['grey-strike'], deadCardRate: 0 },
      'grey+bare': { worn: 'none', deckCards: ['grey-strike'], deadCardRate: 0 },
    },
  })
  const md = renderLatest(worn)
  assert.match(md, /"grey even, grey pair worn" column; `grey\+bare` is the same deck with nothing worn/)
  assert.match(md, /- \*\*grey\*\*: 1 cards;.* Grey pair worn\./)
  assert.match(md, /- \*\*grey\+bare\*\*: 1 cards;.* Nothing worn \(the control\)\./)
})

test('renderLatest: an old line with no worn field renders no worn sentence', () => {
  const md = renderLatest(line([cell()]))
  assert.doesNotMatch(md, /grey pair worn/i)
})

test('the committed measured report carries the Creditor as the Act 1 boss, plain and half-upgraded Blood Price', () => {
  const report = readFileSync(new URL('../docs/reports/measured/latest.md', import.meta.url), 'utf8')
  const lines = report.split(/\r?\n/)
  const start = lines.findIndex((l) => l.startsWith('| fight | level |'))
  assert.ok(start >= 0, 'the report has no fight table')
  const length = lines.slice(start).findIndex((l) => !l.startsWith('|'))
  const [header, , ...rows] = lines.slice(start, start + length).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
  const bosses = rows.filter((r) => r[0].includes('Act Boss'))
  assert.deepEqual(bosses.map((r) => r[0]), ['ld-16/creditor (door, Act Boss)'])
  for (const column of ['blood-price even', 'blood-price+half even']) {
    assert.ok(header.includes(column), `the fight table has no "${column}" column`)
    assert.match(bosses[0][header.indexOf(column)], /^\d+% \/ \d\.\d\d$/, column)
  }
})

test('openDriftIssue: finds the run\'s open issue by the commit it measured, and no other run\'s', () => {
  const issue = (title) => [{ number: 7, title }]
  assert.equal(openDriftIssue(issue(auditRowTitle([drift]).replace(/^### \[ \] /, '')), [drift]), 7)
  assert.equal(openDriftIssue(issue('[content] measured drift: 9 cells moved, 0000000 to bbbbbbb'), [drift]), 7, 'made again against a newer line')
  assert.equal(openDriftIssue(issue('[content] measured drift: 1 cell moved, aaaaaaa to ccccccc'), [drift]), null)
  assert.equal(openDriftIssue(issue('a note that ends to bbbbbbb'), [drift]), null)
  assert.equal(openDriftIssue([], [drift]), null)
})

test('splitExpected: a drift a brief named is kept out of the AUDIT rows, the rest are filed', () => {
  const before = line([cell(), cell({ fight: 'bw-k2/saint-beneath' })], { date: '2026-10-06', commit: 'aaaaaaa' })
  const { drifts } = compare({ current: line([cell({ winRate: 0.9 }), cell({ fight: 'bw-k2/saint-beneath', winRate: 0.9 })]), previous: before })
  assert.equal(drifts.length, 2)
  const { filed, expected } = splitExpected(drifts, [{ fight: 'bw-17/death-beholder', metric: 'winRate', brief: 'LV1', reason: 'easing' }])
  assert.deepEqual(expected.map((d) => d.fight), ['bw-17/death-beholder'])
  assert.deepEqual(filed.map((d) => d.fight), ['bw-k2/saint-beneath'])
  assert.doesNotMatch(fileDrifts('## Pending\n', filed, RUN).text, /death-beholder/)
})

test('splitExpected: no entries files everything', () => {
  const { drifts } = compare({ current: line([cell({ winRate: 0.9 })]), previous })
  assert.deepEqual(splitExpected(drifts, []).filed, drifts)
})

test('expected-drift.json: every committed entry names a brief, a reason and something to match', () => {
  const entries = JSON.parse(readFileSync(new URL('../docs/reports/measured/expected-drift.json', import.meta.url), 'utf8'))
  assert.ok(Array.isArray(entries))
  for (const e of entries) assert.equal(expectedEntryProblem(e), null, JSON.stringify(e))
  assert.equal(expectedEntryProblem({ brief: 'LV1', reason: 'x' }), 'names no fight, deck, metric or spread')
  assert.equal(expectedEntryProblem({ fight: 'a', reason: 'x' }), 'no brief')
})

test('A12: the three runs of 2026-12-24 file at most one row each, where the old compare filed 28, 14 and 24', () => {
  const history = readFileSync(new URL('../docs/reports/measured/history.jsonl', import.meta.url), 'utf8').split('\n')
  const thresholds = JSON.parse(readFileSync(new URL('../docs/reports/measured/thresholds.json', import.meta.url), 'utf8'))
  const unlevelled = (l) => ({ ...l, cells: l.cells.map(({ playerLevel, enemyLevel, ...c }) => c) })
  const filedBefore = new Set()
  const oldRows = []
  const now = []
  for (const commit of ['e1cca02', 'a45f47c9f', 'bd100a8']) {
    const at = history.findIndex((l) => l.includes(`"commit":"${commit}"`))
    const [before, current] = [JSON.parse(history[at - 1]), JSON.parse(history[at])]
    // The old compare read no level, and filed one row per (fight, deck, metric) with no open row.
    const keys = compare({ current: unlevelled(current), previous: unlevelled(before), thresholds }).drifts.map((d) => `${d.fight} ${d.deck} ${d.metric}`)
    const size = filedBefore.size
    for (const k of keys) filedBefore.add(k)
    oldRows.push(filedBefore.size - size)
    const { drifts, ledgerMoves } = compare({ current, previous: before, thresholds })
    const { text } = fileDrifts('## Pending\n', drifts, { date: current.date, commits: [] })
    now.push({ rows: (text.match(/^### /gm) ?? []).length, moved: ledgerMoves.length })
  }
  assert.deepEqual(oldRows, [28, 14, 24])
  assert.deepEqual(now, [{ rows: 0, moved: 252 }, { rows: 0, moved: 1023 }, { rows: 1, moved: 0 }])
})

test('the recipe in skills/digest.md runs as written on the committed history', () => {
  const skill = readFileSync(new URL('../skills/digest.md', import.meta.url), 'utf8')
  const recipe = /node --input-type=module -e "\n([^]*?)\n   " <date/.exec(skill)?.[1]
  assert.ok(recipe, 'the recipe is there')
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', recipe, '2026-01-01'], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /^### Measured truth\n\n> measured at /)
})
