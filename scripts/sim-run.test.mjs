// scripts/sim-run.test.mjs — tests for the headless run sim's CLI.
//
// Part of the root `npm test` suite. Checks argument parsing and the run
// line format over the fixture runs in scripts/fixtures/sim-runs.json; the
// driver itself is stubbed (its own tests run in `axiomancer-mobile/sim/`).
//
//   node --test scripts/sim-run.test.mjs

import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { JEST_CONFIG, POST_BATCH_CAP_BYTES, batchIdOf, checkedOutSha, batchTable, formatBatchTable, formatLanes, formatComparison, formatRunLine, ledgerLines, main, parseArgs, playRuns, rowsOf, sendRuns, summarizeArm, tally, tuningOf, withXpRecords } from './sim-run.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const FIXTURE = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'sim-runs.json'), 'utf-8'))

const sink = () => {
  const s = { text: '', write: (chunk) => { s.text += chunk } }
  return s
}

test('parseArgs reads both flag shapes and defaults', () => {
  assert.deepEqual(parseArgs([]), { policy: 'wanderer', runs: 1, seed: 1, json: false, post: false, breaks: null, help: false })
  assert.deepEqual(parseArgs(['--policy', 'wanderer', '--runs', '3', '--seed', '0', '--json']),
    { policy: 'wanderer', runs: 3, seed: 0, json: true, post: false, breaks: null, help: false })
  assert.deepEqual(parseArgs(['--policy=wanderer', '--runs=2', '--seed=7', '--post']),
    { policy: 'wanderer', runs: 2, seed: 7, json: false, post: true, breaks: null, help: false })
})

test('parseArgs refuses unknown flags, missing values and bad numbers', () => {
  assert.throws(() => parseArgs(['--posts']), /unknown argument/)
  assert.throws(() => parseArgs(['--runs']), /needs a value/)
  assert.throws(() => parseArgs(['--runs', '0']), /positive integer/)
  assert.throws(() => parseArgs(['--seed', '-1']), /non-negative integer/)
  assert.throws(() => parseArgs(['--runs', 'x']), /positive integer/)
})

test('formatLanes lists the largest lane first, ties by id', () => {
  assert.equal(formatLanes({ grey: 8, merciful: 4, defender: 4 }), 'grey=8 defender=4 merciful=4')
  assert.equal(formatLanes({}), '')
})

test('formatRunLine prints every field the brief names', () => {
  assert.equal(
    formatRunLine(FIXTURE.runs[0]),
    'wanderer seed=1 | chapter-clear | furthest=bw-d5 | level=16 | vitae=283/288 | fights won=19 lost=0 spared=0 | boss=100% | end=bw-b2 | deck blood-price=13 grey=8 merciful=8 defender=2',
  )
  assert.match(formatRunLine(FIXTURE.runs[1]), /^wanderer seed=2 \| run-over \| furthest=bw-k2 \| level=9 \| vitae=0\/226 \| fights won=11 lost=2 spared=1 \| boss=n\/a \| end=bw-k2 \|/)
  assert.match(formatRunLine(FIXTURE.runs[2]), /^wanderer seed=3 STUCK at bw-l4: run stuck at breakwater\/bw-l4/)
})

test('main prints one line per run, then the batch table, and exits 1 when a run stuck', async () => {
  const stdout = sink()
  const asked = []
  const code = await main(['--runs', '3'], { stdout, stderr: sink(), play: (opts) => { asked.push(opts); return FIXTURE } })
  assert.equal(code, 1)
  const lines = stdout.text.trim().split('\n')
  assert.equal(lines.length, 3 + 2)
  assert.match(lines[3], /^policy \| clears/)
  assert.match(lines[4], /^wanderer \| 1\/3 \|/)
  assert.equal(asked[0].runs, 3)
})

test('main exits 0 when every run ended, and --json prints the runs', async () => {
  const clean = { policy: 'wanderer', runs: FIXTURE.runs.slice(0, 2) }
  const stdout = sink()
  assert.equal(await main(['--json'], { stdout, stderr: sink(), play: () => clean }), 0)
  const json = JSON.parse(stdout.text)
  assert.equal(json.runs.length, 2)
  assert.equal(json.table[0].avgBossDamagePct, 100)
})

test('batchTable: a row per policy; a run that never met the boss is left out of the boss average', () => {
  const run = (policy, outcome, endNodeId, bossDamagePct, level, deckByLane) => ({ policy, outcome, endNodeId, bossDamagePct, level, deckByLane })
  const rows = batchTable([
    run('merciful', 'chapter-clear', 'bw-b2', 100, 16, { grey: 8, merciful: 4 }),
    run('merciful', 'run-over', 'bw-k2', 40, 10, { grey: 8, merciful: 6 }),
    run('merciful', 'run-over', 'bw-k2', null, 8, { grey: 8, merciful: 2 }),
    run('merciful', 'run-over', 'bw-a1', null, 4, { grey: 8 }),
    { policy: 'merciful', seed: 9, stuck: true, node: 'bw-a1', error: 'x' },
    run('defender', 'run-over', 'bw-k2', null, 6, { defender: 4 }),
  ])
  assert.equal(rows.length, 2)
  const [merciful, defender] = rows
  assert.equal(merciful.runs, 5)
  assert.equal(merciful.clears, 1)
  assert.equal(merciful.avgBossDamagePct, 70)
  assert.equal(merciful.avgLevel, 9.5)
  assert.deepEqual(merciful.avgDeckByLane, { grey: 8, merciful: 3 })
  // Failed runs by where they ended, most first, ties by node id; the stuck run counts where it stuck.
  assert.deepEqual(merciful.failedEnds, [{ nodeId: 'bw-a1', count: 2 }, { nodeId: 'bw-k2', count: 2 }])
  assert.equal(defender.avgBossDamagePct, null)
  assert.match(formatBatchTable(rows), /\nmerciful \| 1\/5 \| 9\.5 \| 70\.0% \| grey=8 merciful=3 \| bw-a1=2 bw-k2=2\ndefender \| 0\/1 \| 6\.0 \| n\/a \|/)
})

test('main reports a bad flag with usage (exit 2) and a driver crash (exit 1)', async () => {
  const stderr = sink()
  assert.equal(await main(['--nope'], { stdout: sink(), stderr, play: () => FIXTURE }), 2)
  assert.match(stderr.text, /usage: npm run sim:run/)
  const crashed = sink()
  assert.equal(await main([], { stdout: sink(), stderr: crashed, play: () => { throw new Error('boom') } }), 1)
  assert.match(crashed.text, /boom/)
})

test('playRuns spawns jest on the sim config with the request and an output file in the env', () => {
  const calls = []
  const spawn = (cmd, args, opts) => {
    calls.push({ cmd, args, opts })
    fs.writeFileSync(opts.env.SIM_RUN_OUT, JSON.stringify({ policy: 'wanderer', runs: [] }))
    return { status: 0, stdout: '', stderr: '' }
  }
  const post = { batchId: 'b1', buildCommit: null }
  assert.deepEqual(playRuns({ policy: 'defender', runs: 4, seed: 9, post }, { spawn }), { policy: 'wanderer', runs: [] })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].cmd, process.execPath)
  assert.deepEqual(calls[0].args.slice(1), ['-c', JEST_CONFIG, '--silent', '--runInBand'])
  assert.match(calls[0].args[0], /jest/)
  assert.match(calls[0].opts.cwd, /axiomancer-mobile$/)
  assert.deepEqual(JSON.parse(calls[0].opts.env.SIM_RUN_ARGS), { policy: 'defender', runs: 4, seed: 9, post })
  assert.match(calls[0].opts.env.SIM_RUN_OUT, /runs\.json$/)
  assert.equal(fs.existsSync(calls[0].opts.env.SIM_RUN_OUT), false, 'the temp file is removed')
  // Without --post the request carries no post key.
  playRuns({ policy: 'wanderer', runs: 1, seed: 1 }, { spawn })
  assert.deepEqual(JSON.parse(calls[1].opts.env.SIM_RUN_ARGS), { policy: 'wanderer', runs: 1, seed: 1 })
  assert.throws(() => playRuns({ policy: 'wanderer', runs: 1, seed: 1 }, { spawn: () => ({ status: 1, stdout: 'out', stderr: 'err' }) }), /exit 1/)
})

/** Two collected runs: an open, a fight with 3 events' worth of rows aside, a run-events batch of 2, a close. */
const POSTED = [1, 2].map((seed) => ({
  policy: 'defender',
  seed,
  runKey: `sim-9-1-defender-${seed}`,
  posts: [
    { path: '/v1/play-runs', body: JSON.stringify({ runId: `sim-9-1-defender-${seed}`, source: 'sim' }) },
    { path: '/v1/fights', body: JSON.stringify({ runId: `sim-9-1-defender-${seed}`, source: 'sim' }) },
    { path: '/v1/run-events', body: JSON.stringify({ runId: `sim-9-1-defender-${seed}`, source: 'sim', events: [{ seq: 0 }, { seq: 1 }] }) },
    { path: `/v1/play-runs/sim-9-1-defender-${seed}/end`, body: JSON.stringify({ outcome: 'run-over' }) },
  ],
}))
const WITH_POSTS = { policy: 'defender', runs: FIXTURE.runs.slice(0, 2), posts: POSTED }

test('rowsOf counts a run-events batch by its events and a close as no new row', () => {
  assert.equal(rowsOf(POSTED[0].posts[0]), 1)
  assert.equal(rowsOf(POSTED[0].posts[2]), 2)
  assert.equal(rowsOf(POSTED[0].posts[3]), 0)
  const t = tally(POSTED)
  assert.equal(t.runs, 2)
  assert.equal(t.rows, 2 * (1 + 1 + 2))
  assert.equal(t.requests, 8)
  assert.equal(t.bytes, POSTED.flatMap((r) => r.posts).reduce((n, p) => n + Buffer.byteLength(p.body), 0))
})

test('batchIdOf is the Actions run and attempt, else a local id; checkedOutSha reads git, not GITHUB_SHA', () => {
  assert.equal(batchIdOf({ GITHUB_RUN_ID: '123', GITHUB_RUN_ATTEMPT: '2' }), '123-2')
  assert.equal(batchIdOf({ GITHUB_RUN_ID: '123' }), '123-1')
  assert.equal(batchIdOf({}, () => 36), 'local-10')
  const sha = 'b'.repeat(40)
  assert.equal(checkedOutSha({ spawn: () => ({ status: 0, stdout: `${sha}\n` }) }), sha)
  assert.equal(checkedOutSha({ spawn: () => ({ status: 128, stdout: '' }) }), null)
  assert.equal(checkedOutSha({ spawn: () => ({ status: 0, stdout: 'not a sha' }) }), null)
})

test('--post without PUZZLE_API_URL and PUZZLE_API_TOKEN prints what it would post and sends nothing', async () => {
  const stdout = sink()
  let fetched = 0
  const asked = []
  const code = await main(['--policy', 'defender', '--runs', '2', '--post'], {
    stdout, stderr: sink(), env: { PUZZLE_API_URL: 'https://api.example' }, sha: () => 'c'.repeat(40),
    play: (opts) => { asked.push(opts); return WITH_POSTS }, fetchImpl: async () => { fetched++; return { ok: true, status: 200 } },
  })
  assert.equal(code, 0)
  assert.equal(fetched, 0)
  assert.deepEqual(asked[0].post, { batchId: asked[0].post.batchId, buildCommit: 'c'.repeat(40) })
  assert.match(stdout.text, /would post 2 runs, 8 rows, \d+ bytes .* in 8 requests as source sim/)
  assert.match(stdout.text, /Nothing sent/)
})

test('--post with the env sends every request in order, run by run, with the bearer token, and reports rows and bytes', async () => {
  const stdout = sink()
  const calls = []
  const code = await main(['--post'], {
    stdout, stderr: sink(), env: { PUZZLE_API_URL: 'https://api.example/', PUZZLE_API_TOKEN: 'sekrit', GITHUB_RUN_ID: '77' }, sha: () => null,
    play: () => WITH_POSTS,
    fetchImpl: async (url, init) => { calls.push({ url, init }); return { ok: true, status: 200 } },
  })
  assert.equal(code, 0)
  assert.deepEqual(calls.map((c) => c.url.replace('https://api.example', '')), POSTED.flatMap((r) => r.posts.map((p) => p.path)))
  assert.ok(calls.every((c) => c.init.method === 'POST' && c.init.headers.Authorization === 'Bearer sekrit'))
  assert.equal(JSON.parse(calls[0].init.body).source, 'sim')
  assert.match(stdout.text, /posted 2 runs, 8 rows, \d+ bytes .* in 8 requests as source sim \(batch 77-1\)/)
})

test('a refused post exits 1, skips the rest of that run, and still sends the next run', async () => {
  const stderr = sink()
  const urls = []
  const code = await main(['--post'], {
    stdout: sink(), stderr, env: { PUZZLE_API_URL: 'https://api.example', PUZZLE_API_TOKEN: 't' }, sha: () => null,
    play: () => WITH_POSTS,
    fetchImpl: async (url) => { urls.push(url); return url.endsWith('/v1/fights') && urls.length < 4 ? { ok: false, status: 401 } : { ok: true, status: 200 } },
  })
  assert.equal(code, 1)
  assert.match(stderr.text, /refused: \/v1\/fights -> HTTP 401/)
  // Run 1: open, fight (refused). Run 2: all four.
  assert.equal(urls.length, 6)
  const thrown = sink()
  assert.equal(await main(['--post'], {
    stdout: sink(), stderr: thrown, env: { PUZZLE_API_URL: 'https://api.example', PUZZLE_API_TOKEN: 't' }, sha: () => null,
    play: () => WITH_POSTS, fetchImpl: async () => { throw new Error('offline') },
  }), 1)
  assert.match(thrown.text, /offline/)
})

test('the batch cap stops sending before the run that would pass it', async () => {
  const runBytes = POSTED[0].posts.reduce((n, p) => n + Buffer.byteLength(p.body), 0)
  const stderr = sink()
  const urls = []
  const { sent, capped } = await sendRuns(POSTED, { url: 'https://api.example', token: 't' }, {
    cap: runBytes + 1, stderr, fetchImpl: async (url) => { urls.push(url); return { ok: true, status: 200 } },
  })
  assert.equal(capped, true)
  assert.equal(sent.length, 1)
  assert.equal(urls.length, 4, 'the second run sent nothing, not even its open')
  assert.match(stderr.text, /stopped before sim-9-1-defender-2: .* batch cap/)
  assert.equal(POST_BATCH_CAP_BYTES, 25 * 1024 * 1024)
  const code = await main(['--post'], {
    stdout: sink(), stderr: sink(), env: { PUZZLE_API_URL: 'https://api.example', PUZZLE_API_TOKEN: 't' }, sha: () => null,
    play: () => ({ ...WITH_POSTS, posts: [{ ...POSTED[0], posts: [{ path: '/v1/fights', body: 'x'.repeat(POST_BATCH_CAP_BYTES + 1) }] }] }),
    fetchImpl: async () => { throw new Error('must not send') },
  })
  assert.equal(code, 1)
})

const armRun = (over) => ({ policy: 'x', seed: 1, outcome: 'chapter-clear', level: 4, currency: 50, mercy: { checks: 2, spared: 2, finished: 0, table: { shillings: 1, relic: 1 }, xp: 100, shillings: 90 }, ...over })

test('parseArgs reads --compare and leaves the other defaults alone', () => {
  assert.equal(parseArgs(['--compare', '--runs', '4']).compare, true)
  assert.equal(parseArgs([]).compare, undefined)
})

test('summarizeArm means the runs, counts checks and table results, and keeps the dead and the stuck apart', () => {
  const arm = summarizeArm('spare-all', [
    armRun({}),
    armRun({ level: 2, outcome: 'run-over', mercy: { checks: 0, spared: 0, finished: 0, table: {}, xp: 20, shillings: 30 } }),
    { policy: 'x', seed: 3, stuck: true, node: 'n', error: 'e' },
  ])
  assert.deepEqual([arm.runs, arm.cleared, arm.died, arm.stuck], [3, 1, 1, 1])
  assert.deepEqual([arm.xp, arm.level, arm.wages, arm.checksTotal, arm.spared], [60, 3, 60, 2, 2])
  assert.deepEqual(arm.table, { shillings: 1, consumable: 0, upgrade: 0, transform: 0, gear: 0, relic: 1 })
})

test('formatComparison prints both arms and says plainly when a run fell short of the end of Act 1', () => {
  const full = summarizeArm('spare-all', [armRun({})])
  const short = summarizeArm('finish-all', [armRun({ outcome: 'run-over' })])
  const text = formatComparison(full, short, { seed: 5, runs: 1 })
  assert.match(text, /seeds 5\.\.5 \(1 runs per arm\)/)
  assert.match(text, /runs reaching the end of Act 1\s+1\/1\s+0\/1/)
  assert.match(text, /shillings 1 \(50%\), consumable 0 \(0%\)/)
  assert.match(text, /PARTIAL/)
  assert.doesNotMatch(formatComparison(full, full, { seed: 5, runs: 1 }), /PARTIAL/)
})

test('--compare plays both arms on the same seeds and prints one table', async () => {
  const asked = []
  const out = sink()
  const code = await main(['--compare', '--runs', '2', '--seed', '9'], {
    stdout: out,
    stderr: sink(),
    play: (opts) => { asked.push([opts.policy, opts.runs, opts.seed]); return { runs: [armRun({}), armRun({})] } },
  })
  assert.equal(code, 0)
  assert.deepEqual(asked, [['spare-all', 2, 9], ['finish-all', 2, 9]])
  assert.match(out.text, /spare-all\s+finish-all/)
})

test('--breaks appends one JSON line per break, names the build, and only a crash or a stuck run fails', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sim-breaks-'))
  const file = path.join(dir, 'breaks.jsonl')
  try {
    const finding = { key: 'explorer:breakwater/bw-l5:quest-unfinishable', kind: 'quest-unfinishable' }
    const asked = []
    const play = (opts) => { asked.push(opts); return { runs: [{ policy: 'explorer', seed: 1, outcome: 'chapter-clear', furthestNodeId: 'x', level: 1, vitae: 1, maxVitae: 1, fights: { won: 0, lost: 0, spared: 0 }, deckByLane: {} }], breaks: [finding] } }
    assert.equal(await main(['--policy', 'explorer', '--breaks', file], { stdout: sink(), stderr: sink(), play, sha: () => 'f'.repeat(40) }), 0)
    assert.equal(asked[0].build, 'f'.repeat(40))
    assert.equal(await main(['--policy', 'explorer', '--breaks', file], { stdout: sink(), stderr: sink(), play, sha: () => null }), 0)
    const written = fs.readFileSync(file, 'utf-8').trim().split('\n').map((l) => JSON.parse(l))
    assert.deepEqual(written, [finding, finding])

    const crash = { policy: 'explorer', seed: 2, stuck: true, kind: 'crash', node: 'bw-w2', error: 'run crashed at breakwater/bw-w2: boom', break: { key: 'explorer:breakwater/bw-w2:crash', kind: 'crash' } }
    const out = sink()
    assert.equal(await main(['--breaks', file], { stdout: out, stderr: sink(), play: () => ({ runs: [crash], breaks: [crash.break] }), sha: () => null }), 1)
    assert.match(out.text, /^explorer seed=2 CRASH at bw-w2: /)
    assert.equal(fs.readFileSync(file, 'utf-8').trim().split('\n').length, 3)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('--ledger appends one line per run: arrivals, money and prices for a finished run, only the node for a broken one', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sim-ledger-'))
  const file = path.join(dir, 'ledger.jsonl')
  try {
    const arrivals = { 'bw-a1': { level: 1, vitae: 40, maxVitae: 40, purse: 0 }, 'bw-k2': { level: 9, vitae: 80, maxVitae: 120, purse: 31 } }
    const money = { start: 0, earned: 60, spent: { rest: 6, card: 12, gear: 0, removal: 5, anvil: 8, other: 0 } }
    const prices = { rest: 6, card: 6, gear: 40, removal: { first: 5, step: 5 }, anvil: { hone: 3, temper: 5, swap: 8, upgrade: 5 } }
    const done = { policy: 'cautious', seed: 1, outcome: 'chapter-clear', furthestNodeId: 'x', level: 9, vitae: 1, maxVitae: 1, fights: { won: 0, lost: 0, spared: 0 }, deckByLane: {}, arrivals, money }
    const crash = { policy: 'cautious', seed: 2, stuck: true, kind: 'crash', node: 'bw-w2', error: 'boom', break: { key: 'k', kind: 'crash' } }
    const asked = []
    const play = (opts) => { asked.push(opts); return { runs: [done, crash], breaks: [crash.break], prices } }
    assert.equal(await main(['--policy', 'cautious', '--ledger', file], { stdout: sink(), stderr: sink(), play, sha: () => 'e'.repeat(40) }), 1)
    assert.equal(asked[0].build, 'e'.repeat(40))
    const written = fs.readFileSync(file, 'utf-8').trim().split('\n').map((l) => JSON.parse(l))
    assert.deepEqual(written, [
      { persona: 'cautious', seed: 1, build: 'e'.repeat(40), outcome: 'chapter-clear', arrivals, money, prices },
      { persona: 'cautious', seed: 2, build: 'e'.repeat(40), stuck: true, node: 'bw-w2' },
    ])
    // A second batch appends; no ledger flag writes nothing.
    assert.equal(await main(['--policy', 'cautious', '--ledger', file], { stdout: sink(), stderr: sink(), play, sha: () => null }), 1)
    assert.equal(fs.readFileSync(file, 'utf-8').trim().split('\n').length, 4)
    assert.equal(ledgerLines({ runs: [done] }, null)[0].prices, null)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('parseArgs reads the tuning flags, the relic repeating', () => {
  const o = parseArgs(['--shillings', '2.5', '--boss-level=12', '--start-relic', 'a', '--start-relic=b', '--no-relic-stats', '--fight', 'defender', '--no-anvil', '--no-guard', '--policy', 'lanes'])
  assert.equal(o.shillings, 2.5)
  assert.equal(o.bossLevel, 12)
  assert.deepEqual(o.startRelic, ['a', 'b'])
  assert.equal(o.policy, 'lanes')
  assert.deepEqual(tuningOf(o), { shillings: 2.5, bossLevel: 12, startRelics: ['a', 'b'], noRelicStats: true, fight: 'defender', noAnvil: true, noGuard: true })
  assert.equal(tuningOf(parseArgs([])), null)
  assert.throws(() => parseArgs(['--shillings', '0']), /positive number/)
  assert.throws(() => parseArgs(['--boss-level', '1.5']), /positive integer/)
})

test('main hands the tuning to the driver and refuses --post with any of it before a run is played', async () => {
  const asked = []
  const play = (opts) => { asked.push(opts); return { policy: 'wanderer', runs: [] } }
  assert.equal(await main(['--no-anvil', '--shillings', '2'], { stdout: sink(), stderr: sink(), play }), 0)
  assert.equal(asked.length, 1)
  assert.equal(asked[0].noAnvil, true)
  for (const flag of [['--no-anvil'], ['--no-guard'], ['--shillings', '2'], ['--boss-level', '9'], ['--fight', 'defender'], ['--start-relic', 'x']]) {
    const stderr = sink()
    assert.equal(await main([...flag, '--post'], { stdout: sink(), stderr, play }), 2, flag.join(' '))
    assert.match(stderr.text, /--post is refused/)
  }
  assert.equal(asked.length, 1)
  const stderr = sink()
  assert.equal(await main(['--no-relic-stats'], { stdout: sink(), stderr, play }), 2)
  assert.match(stderr.text, /needs a --start-relic/)
})

test('playRuns carries the tuning in the request', () => {
  let args = null
  const spawn = (cmd, a, opts) => {
    args = JSON.parse(opts.env.SIM_RUN_ARGS)
    fs.writeFileSync(opts.env.SIM_RUN_OUT, JSON.stringify({ policy: 'x', runs: [] }))
    return { status: 0, stdout: '', stderr: '' }
  }
  playRuns(parseArgs(['--policy', 'a,b', '--no-guard', '--boss-level', '3']), { spawn })
  assert.deepEqual(args.tuning, { bossLevel: 3, noGuard: true })
  assert.equal(args.policy, 'a,b')
  playRuns(parseArgs([]), { spawn })
  assert.equal('tuning' in args, false)
})

test('each run takes the experience record of its own store; records that do not line up are all dropped', () => {
  const body = { runs: [{ runId: 'a' }, { stuck: true, node: 'n' }, { runId: 'c' }] }
  const records = [{ runId: 'a', all: { questline: 40 } }, { runId: 'b', all: {} }, { runId: 'c', all: { questline: 80 } }]
  assert.deepEqual(withXpRecords(body, records).runs, [{ runId: 'a', xp: { all: { questline: 40 } } }, { stuck: true, node: 'n' }, { runId: 'c', xp: { all: { questline: 80 } } }])
  const warned = []
  assert.equal(withXpRecords(body, records.slice(1), (m) => warned.push(m)), body)
  assert.equal(withXpRecords(body, [records[2], records[1], records[0]], (m) => warned.push(m)), body)
  assert.equal(warned.length, 2)
  assert.equal(withXpRecords(body, null), body)
  const [line] = ledgerLines({ runs: [{ policy: 'rusher', seed: 1, outcome: 'run-over', xp: { all: {} } }] }, null)
  assert.deepEqual(line.xp, { all: {} })
})
