#!/usr/bin/env node
// scripts/measured-truth.mjs
//
// The measured-truth run (phase R12a). Runs the engine's measured-truth CLI
// (the Act 1 ledger x stat spread x deck table), appends one line to
// `docs/reports/measured/history.jsonl`, rewrites
// `docs/reports/measured/latest.md`, and files one `[content]` row in
// plan/AUDIT.md (plus its issue) for all the run's drifts past
// `docs/reports/measured/thresholds.json` against the previous line, except
// the drifts a brief named in `expected-drift.json`. A cell whose player or
// foe changed level is a ledger move: `latest.md` counts it, no row does. A
// measurement, not a gate (D57): it exits 0 whenever it measured, whatever
// the numbers say, and non-zero only when the measurer crashed.
//
// Usage:
//   npm run measured:truth
//   npm run measured:truth -- --dry-run      # print the table, write nothing
//   npm run measured:truth -- --no-issues    # file AUDIT rows but open no issues
//   npm run measured:truth -- --runs=300 --seed=1 --draws=16
//   npm run measured:truth -- --shards=2     # processes at once (default: one per core)
//   npm run measured:truth -- --part=1/4 --shards=4 --out-dir=<dir>  # one machine's quarter, files only
//   npm run measured:truth -- --from=<dir>   # join every part's files, then report as usual
//   npm run measured:truth -- --from=<dir> --commit=<sha>  # the commit the parts measured (default HEAD)
//
// `.github/workflows/measured-truth.yml` runs it on mechanics merges to main
// and on Sundays, and commits what it wrote.

import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { compare, expectedEntryProblem, fileDrifts, splitExpected, historyLine, ledgerText, openDriftIssue, renderLatest } from './measured-compare.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** The run's settings from its command line. */
export function parseFlags(argv) {
  const args = new Set(argv)
  const flag = (k, fallback) => argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? fallback
  const [part, parts] = flag('part', '1/1').split('/').map(Number)
  return {
    dryRun: args.has('--dry-run'),
    noIssues: args.has('--no-issues'),
    runs: flag('runs', '300'),
    seed: flag('seed', '1'),
    draws: flag('draws', '16'),
    shards: Math.max(1, Number(flag('shards', availableParallelism()))),
    part,
    parts,
    outDir: flag('out-dir', null),
    from: flag('from', null),
    commit: flag('commit', 'HEAD'),
  }
}

/** The shard places this part measures, out of `count` over every part. */
export function shardPlan({ shards, part, parts }) {
  return { count: shards * parts, places: Array.from({ length: shards }, (_, i) => (part - 1) * shards + i + 1) }
}

/** The first shard that did not exit 0, as `{ place, code }`, or null. */
export function failedShard(places, codes) {
  const bad = codes.findIndex((c) => c !== 0)
  return bad === -1 ? null : { place: places[bad], code: codes[bad] }
}

function log(msg) { process.stderr.write(`measured-truth: ${msg}\n`) }

/** Reads a file as text, or returns the fallback when it does not exist. */
function readOr(path, fallback) {
  return existsSync(path) ? readFileSync(path, 'utf8') : fallback
}

/** The last history line, or null when there is none. */
function lastHistoryLine(history) {
  const lines = readOr(history, '').split('\n').filter((l) => l.trim())
  return lines.length ? JSON.parse(lines[lines.length - 1]) : null
}

const CLI = ['run', '-s', 'measured-truth', '--workspace', 'axiomancer-mechanics', '--']

/** Measures shard `place` of `count` into `out`; resolves to its exit code or signal. */
function measureShard(place, count, out, { flags, root, start }) {
  return new Promise((done) => {
    const child = start('npm', [
      ...CLI, `--shard=${place}/${count}`, `--out=${out}`, `--runs=${flags.runs}`, `--seed=${flags.seed}`, `--draws=${flags.draws}`,
    ], { cwd: root, stdio: ['ignore', 'inherit', 'inherit'], shell: process.platform === 'win32' })
    child.on('error', (e) => done(e.message))
    child.on('close', (code, signal) => done(code ?? signal))
  })
}

/** Runs this part's shards at once, one file each in `dir`; a crash exits 1. */
async function measureInto(dir, context) {
  const { count, places } = shardPlan(context.flags)
  mkdirSync(dir, { recursive: true })
  const codes = await Promise.all(places.map((p) => measureShard(p, count, join(dir, `shard-${p}.json`), context)))
  const bad = failedShard(places, codes)
  if (bad) {
    log(`shard ${bad.place} of ${count} exited ${bad.code}`)
    process.exit(1)
  }
}

/** Joins the shard files in `dir` and parses the JSON report; a missing shard or no JSON exits 1. */
function joinShards(dir, { root, run }) {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => join(dir, f))
  const r = run('npm', [...CLI, '--json', `--merge=${files.join(',')}`], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
    shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024,
  })
  if (r.status !== 0) {
    log(`the measured-truth CLI exited ${r.status ?? r.signal}`)
    process.exit(1)
  }
  const last = r.stdout.trim().split('\n').pop() ?? ''
  try {
    return JSON.parse(last)
  } catch {
    log(`the measured-truth CLI printed no JSON report: ${last.slice(0, 200)}`)
    process.exit(1)
  }
}

/** Opens the issue for the run's `[content]` row; a failure is a warning, never a crash. */
function openIssue(title, body, { root, run }) {
  const dir = mkdtempSync(join(tmpdir(), 'measured-truth-'))
  const bodyFile = join(dir, 'body.md')
  writeFileSync(bodyFile, body)
  const r = run('node', [
    'scripts/loop-issue.mjs', 'open',
    '--severity', 'med', '--category', 'content', '--source', 'audit',
    '--title', title, '--body-file', bodyFile,
  ], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
  const number = r.stdout?.trim()
  if (r.status !== 0 || !/^\d+$/.test(number ?? '')) {
    log(`warning: could not open an issue for "${title}"`)
    return null
  }
  return number
}

/** The loop's open issues, drift ones among them, so a run whose report never landed does not file them twice. Read by label: the search index lags a new issue by seconds. */
function openDriftIssues({ root, run }) {
  const r = run('gh', [
    'issue', 'list', '--state', 'open', '--limit', '1000', '--label', 'loop:opened', '--json', 'number,title',
  ], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
  try {
    return JSON.parse(r.stdout)
  } catch {
    log('warning: could not list the open drift issues')
    return []
  }
}

/** `<sha> <subject>` for each commit in `from..to` that touched the engine's source, merges left out; null when git cannot say (a shallow clone lacks `from`). */
function engineCommits(from, to, { root, run }) {
  const r = run('git', ['log', '--no-merges', '--format=%h %s', `${from}..${to}`, '--', 'axiomancer-mechanics/src/'], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 16 * 1024 * 1024,
  })
  if (r.status !== 0) {
    log(`warning: could not read the commits in ${from}..${to}`)
    return null
  }
  return r.stdout.split('\n').filter((l) => l.trim())
}

/** Records an issue number directly under a filed row's heading. */
function addIssueLine(text, title, issue) {
  const lines = text.split('\n')
  const at = lines.indexOf(title)
  if (at === -1) return text
  return [...lines.slice(0, at + 1), `- issue: #${issue}`, ...lines.slice(at + 1)].join('\n')
}

export async function main({ argv = process.argv.slice(2), root = ROOT, start = spawn, run = spawnSync, env = process.env } = {}) {
  const flags = parseFlags(argv)
  const context = { flags, root, start, run }
  const reportDir = join(root, 'docs/reports/measured')
  const historyFile = join(reportDir, 'history.jsonl')
  const latestFile = join(reportDir, 'latest.md')
  const auditFile = join(root, 'plan/AUDIT.md')
  const dir = flags.from ?? flags.outDir ?? mkdtempSync(join(tmpdir(), 'measured-shards-'))
  if (!flags.from) {
    log(`measuring part ${flags.part} of ${flags.parts} (${flags.runs} runs per cell, seed ${flags.seed}, ${flags.draws} draws per family, ${flags.shards} shards at once)`)
    await measureInto(resolve(dir), context)
    if (flags.outDir) return
  }
  const report = joinShards(resolve(dir), context)
  const date = new Date().toISOString().slice(0, 10)
  const commit = run('git', ['rev-parse', '--short', flags.commit], { cwd: root, encoding: 'utf8' }).stdout.trim()
  const current = historyLine(report, { date, commit })
  const previous = lastHistoryLine(historyFile)
  const thresholds = JSON.parse(readOr(join(reportDir, 'thresholds.json'), '{}'))
  const expectedEntries = JSON.parse(readOr(join(reportDir, 'expected-drift.json'), '[]'))
  for (const entry of expectedEntries) {
    const problem = expectedEntryProblem(entry)
    if (problem) throw new Error(`expected-drift.json: ${problem}: ${JSON.stringify(entry)}`)
  }
  const { drifts: moved, ledgerMoves } = compare({ current, previous, thresholds })
  const { filed: drifts, expected: expectedDrifts } = splitExpected(moved, expectedEntries)
  if (expectedDrifts.length) log(`${expectedDrifts.length} drift(s) a brief named in expected-drift.json; no AUDIT row filed`)
  const ledger = ledgerText(ledgerMoves, { previous, current })
  if (ledger) log(ledger)
  const commits = drifts.length ? engineCommits(previous.commit, commit, context) : null
  let { text: audit, title } = fileDrifts(readOr(auditFile, ''), drifts, { date, commits })
  const latest = renderLatest(current, { ledger })

  if (flags.dryRun) {
    process.stdout.write(latest)
    if (title) log(`would file: ${title}`)
    log(`dry run: ${current.cells.length} cells, ${drifts.length} drift(s); nothing written`)
    return
  }

  if (!flags.noIssues && title) {
    const block = audit.slice(audit.indexOf(title)).split(/\r?\n\r?\n/)[0]
    const issue = openDriftIssue(openDriftIssues(context), drifts)
      ?? openIssue(title.replace(/^### \[ \] /, ''), `${block}\n\n_Filed by the measured-truth run (\`scripts/measured-truth.mjs\`)._\n`, context)
    if (issue) audit = addIssueLine(audit, title, issue)
  }

  mkdirSync(reportDir, { recursive: true })
  appendFileSync(historyFile, `${JSON.stringify(current)}\n`)
  writeFileSync(latestFile, latest)
  if (title) writeFileSync(auditFile, audit)
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `drifts=${drifts.length}\n`)
  log(`${current.cells.length} cells, ${drifts.length} drift(s); history appended, latest.md rewritten`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main()
