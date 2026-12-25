// scripts/measured-truth.test.mjs — the measured-truth driver, with every process it would start stubbed.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { auditRowTitle, compare } from './measured-compare.mjs'
import { failedShard, main, parseFlags, shardPlan } from './measured-truth.mjs'

const CELL = {
  fight: 'bw-17/death-beholder', isBoss: true, playerLevel: 2, enemyLevel: 1, spread: 'even', deck: 'grey',
  winRate: 0.9, meanRounds: 6, lowestVitaeFractionMean: 0.3, lowestVitaeFractionP10: 0.1, playerHpTakenMean: 40,
}
const DECKS = { grey: { deckCards: ['grey-strike'], deadCardRate: 0 } }
const REPORT = { runs: 300, seed: 1, cells: [CELL], decks: DECKS }
const PREVIOUS = { date: '2026-10-06', commit: 'aaaaaaa', runs: 300, seed: 1, cells: [{ ...CELL, winRate: 0.5 }], decks: DECKS }
const [DRIFT] = compare({ current: { ...PREVIOUS, commit: 'bbbbbbb', cells: [CELL] }, previous: PREVIOUS })
const TITLE = auditRowTitle(DRIFT, '2026-10-01').replace(/^### \[ \] /, '')

/** A throwaway repo holding one history line, an empty AUDIT and one shard file. */
function repo({ expected } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'measured-truth-test-'))
  const reportDir = join(root, 'docs/reports/measured')
  for (const dir of [reportDir, join(root, 'plan'), join(root, 'shards')]) mkdirSync(dir, { recursive: true })
  writeFileSync(join(reportDir, 'history.jsonl'), `${JSON.stringify(PREVIOUS)}\n`)
  if (expected) writeFileSync(join(reportDir, 'expected-drift.json'), JSON.stringify(expected))
  writeFileSync(join(root, 'plan/AUDIT.md'), '# Audit\n\n## Pending\n')
  writeFileSync(join(root, 'shards/shard-1.json'), '{}')
  const read = (file) => readFileSync(join(root, file), 'utf8')
  return { root, read, audit: () => read('plan/AUDIT.md'), history: () => read('docs/reports/measured/history.jsonl') }
}

/** Runs the join-and-report half against stubbed npm, git, gh and node. */
async function reportOn(root, { open = [], argv = [] } = {}) {
  const calls = []
  const run = (command, args) => {
    calls.push([command, ...args])
    const stdout = { npm: JSON.stringify(REPORT), git: 'bbbbbbb\n', gh: JSON.stringify(open), node: '99\n' }[command]
    return { status: 0, stdout }
  }
  const output = join(root, 'output')
  const start = () => assert.fail('a join measures nothing')
  await main({ argv: [`--from=${join(root, 'shards')}`, ...argv], root, run, start, env: { GITHUB_OUTPUT: output } })
  return { calls, of: (command) => calls.filter((c) => c[0] === command), output }
}

test('parseFlags: defaults, and every flag the header names', () => {
  const defaults = parseFlags([])
  assert.deepEqual(
    { ...defaults, shards: null },
    { dryRun: false, noIssues: false, runs: '300', seed: '1', draws: '16', shards: null, part: 1, parts: 1, outDir: null, from: null, commit: 'HEAD' },
  )
  assert.ok(defaults.shards >= 1)
  assert.deepEqual(
    parseFlags(['--dry-run', '--no-issues', '--runs=5', '--seed=2', '--draws=3', '--shards=4', '--part=2/4', '--out-dir=o', '--from=f', '--commit=abc']),
    { dryRun: true, noIssues: true, runs: '5', seed: '2', draws: '3', shards: 4, part: 2, parts: 4, outDir: 'o', from: 'f', commit: 'abc' },
  )
  assert.equal(parseFlags(['--shards=0']).shards, 1)
})

test('shardPlan and failedShard: a part owns its own places, and any exit but 0 is named', () => {
  assert.deepEqual(shardPlan({ shards: 4, part: 3, parts: 4 }), { count: 16, places: [9, 10, 11, 12] })
  assert.equal(failedShard([9, 10], [0, 0]), null)
  assert.deepEqual(failedShard([9, 10], [0, 1]), { place: 10, code: 1 })
  assert.deepEqual(failedShard([9, 10], ['SIGKILL', 0]), { place: 9, code: 'SIGKILL' })
})

test('main --out-dir: spawns this part\'s shards and reports nothing', async () => {
  const { root, history, audit } = repo()
  const spawned = []
  const start = (command, args) => {
    spawned.push([command, ...args])
    const child = new EventEmitter()
    process.nextTick(() => child.emit('close', 0, null))
    return child
  }
  const out = join(root, 'out')
  const before = [history(), audit()]
  await main({
    argv: ['--part=2/4', '--shards=2', `--out-dir=${out}`, '--runs=5', '--seed=7', '--draws=3'],
    root, start, run: () => assert.fail('a part joins and reports nothing'),
  })
  assert.deepEqual(spawned.map((c) => c.slice(c.indexOf('--') + 1)), [3, 4].map((p) => [
    `--shard=${p}/8`, `--out=${join(out, `shard-${p}.json`)}`, '--runs=5', '--seed=7', '--draws=3',
  ]))
  assert.ok(existsSync(out))
  assert.deepEqual([history(), audit()], before)
})

test('main --from: joins the shard files, stamps --commit and files the drift with a new issue', async () => {
  const { root, history, audit, read } = repo()
  const { of, output } = await reportOn(root, { argv: ['--commit=cafe123'] })
  assert.deepEqual(of('npm')[0].slice(-2), ['--json', `--merge=${join(root, 'shards', 'shard-1.json')}`])
  assert.deepEqual(of('git'), [['git', 'rev-parse', '--short', 'cafe123']])
  assert.equal(of('node').length, 1)
  assert.match(audit(), /### \[ \] \[content\] measured drift: bw-17\/death-beholder grey winRate .*\n- issue: #99\n/)
  assert.equal(history().trim().split('\n').length, 2)
  assert.match(read('docs/reports/measured/latest.md'), /measured at bbbbbbb/)
  assert.equal(readFileSync(output, 'utf8'), 'drifts=1\n')
})

test('main: an open drift issue is found by the loop label and reused, not reopened', async () => {
  const { root, audit } = repo()
  const { of } = await reportOn(root, { open: [{ number: 7, title: TITLE }] })
  assert.deepEqual(of('gh'), [['gh', 'issue', 'list', '--state', 'open', '--limit', '1000', '--label', 'loop:opened', '--json', 'number,title']])
  assert.deepEqual(of('node'), [])
  assert.match(audit(), /\n- issue: #7\n/)
})

test('main: a drift named in expected-drift.json files no AUDIT row', async () => {
  const { root, history, audit } = repo({ expected: [{ fight: CELL.fight, metric: 'winRate', brief: 'b', reason: 'r' }] })
  const before = audit()
  const { of, output } = await reportOn(root)
  assert.equal(audit(), before)
  assert.deepEqual([of('gh'), of('node')], [[], []])
  assert.equal(readFileSync(output, 'utf8'), 'drifts=0\n')
  assert.equal(history().trim().split('\n').length, 2)
})

test('main: a bad expected-drift.json entry throws before anything is written', async () => {
  const { root, history, audit } = repo({ expected: [{ brief: 'b', reason: 'r' }] })
  const before = [history(), audit()]
  await assert.rejects(reportOn(root), /expected-drift\.json: names no fight, deck, metric or spread/)
  assert.deepEqual([history(), audit()], before)
})
