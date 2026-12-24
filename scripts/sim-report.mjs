#!/usr/bin/env node
// scripts/sim-report.mjs
//
// The nightly sim report T reads. Reads the `run-summary`, `run-ends`,
// `run-pacing` and `coverage` reports of the `miserere-api` Worker for the sim's
// rows at one build, and Chapter 1's content (the universe "never reached" is
// listed against, and the regions the pacing groups by), then:
//
//   - writes `docs/reports/sim/latest.md`: a generated-file comment, a stamp, and
//     nine sections in order (run health, pacing, how hard is Chapter 1, arrival
//     at the boss, experience by source, the Saint Beneath, a run's money,
//     coverage, since the last report). No cards:
//     `card-vs-bot` stays on demand in `npm run api`.
//   - appends ONE line to `docs/reports/sim/history.jsonl`, so the numbers outlive
//     the Worker's 14-day window.
//
//   npm run sim:report -- --build <sha> [--breaks <file>] [--ledger <file>] [--repo owner/name]
//
// A measurement, never a gate: every number is a count or a mean for T to read.
// It exits non-zero only on a crash, a refused or failed read, or a missing URL
// or token, and then writes nothing (everything is computed before the first
// write). The breaks file (`sim:run --breaks`) is optional; with a repo the
// report links each break to its issue (a failed issue lookup only drops the links).
// The ledger file (`sim:run --ledger`) is optional too: it feeds the arrival,
// experience, boss and money sections (the boss and the villages are read from the content, never
// named here), which say so when there is none.
//
// The Worker URL and token are the solve-time API's: `PUZZLE_API_URL` and
// `PUZZLE_API_TOKEN` (see `scripts/api.mjs`). Exit codes: 0 ok; 1 a read, a
// file or the content failed; 2 bad arguments or a missing variable.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { fetchReport } from './api.mjs'
import { ENV_FILE, resolveConfig } from './puzzle-times.mjs'
import { indexIssues, runGh } from './sim-breaks.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const USAGE = 'usage: npm run sim:report -- --build <sha> [--breaks <file>] [--ledger <file>] [--repo owner/name] [--seed <n>] [--out <dir>] [--date YYYY-MM-DD] [--content <chapter1.json>]\n       npm run sim:report -- --ledger-only <name.md> --ledger <file>   (no Worker: the arrival, experience and boss tables of a local ledger)'

export const OUT_DIR = 'docs/reports/sim'
export const LATEST = 'latest.md'
export const HISTORY = 'history.jsonl'

/** The four player personas, in the order the report lists them; any other sim policy follows by name. */
export const PERSONAS = ['cautious', 'reckless', 'explorer', 'rusher']

/** The coverage kinds, as the history line names them (`quest` is the Worker's `quest-step`). */
export const KINDS = [
  { key: 'node', worker: 'node', label: 'nodes' },
  { key: 'quest', worker: 'quest-step', label: 'quest steps' },
  { key: 'enemy', worker: 'enemy', label: 'enemies' },
  { key: 'hazard', worker: 'hazard', label: 'hazards' },
  { key: 'item', worker: 'item', label: 'items' },
]

export function parseArgs(argv) {
  const opts = { build: null, ledgerOnly: null, breaks: null, repo: null, seed: 1, out: OUT_DIR, date: null, content: null, help: false }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') { opts.help = true; continue }
    const m = /^--(build|breaks|ledger-only|ledger|repo|seed|out|date|content)(?:=(.*))?$/.exec(arg)
    if (!m) throw new Error(`unknown argument '${arg}'`)
    const value = m[2] ?? argv[++i]
    if (value === undefined || value === '' || value.startsWith('--')) throw new Error(`--${m[1]} needs a value`)
    if (m[1] === 'seed') {
      const n = Number(value)
      if (!Number.isInteger(n) || n < 0) throw new Error(`--seed must be a non-negative integer, not '${value}'`)
      opts.seed = n
    } else opts[m[1] === 'ledger-only' ? 'ledgerOnly' : m[1]] = value
  }
  if (opts.help) return opts
  if (opts.ledgerOnly !== null && !opts.ledger) throw new Error('--ledger-only needs --ledger <file>')
  if (opts.ledgerOnly === null && !opts.build) throw new Error('--build <sha> is required')
  if (opts.date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(opts.date)) throw new Error(`--date must be YYYY-MM-DD, not '${opts.date}'`)
  return opts
}

/** Chapter 1's content: the CLI's `--json` form, run in the mechanics workspace. */
export function loadContent(file, spawn = spawnSync) {
  if (file) return JSON.parse(fs.readFileSync(file, 'utf-8'))
  const res = spawn('npm', ['run', '--silent', 'chapter1-content', '-w', 'axiomancer-mechanics', '--', '--json'], { cwd: ROOT, encoding: 'utf-8', maxBuffer: 64 * 1024 * 1024 })
  if (res.status !== 0) throw new Error(`chapter1-content failed: ${String(res.stderr ?? '').trim().split('\n').slice(-3).join(' ') || `exit ${res.status}`}`)
  return JSON.parse(res.stdout)
}

/** The break lines of a file (every one, in order); a missing file or no path is no breaks. */
export function readBreakLines(file, { read = fs.readFileSync, exists = fs.existsSync } = {}) {
  if (!file || !exists(file)) return []
  const out = []
  for (const line of read(file, 'utf-8').split('\n')) {
    if (line.trim() === '') continue
    const b = JSON.parse(line)
    if (typeof b.key !== 'string' || typeof b.kind !== 'string' || typeof b.persona !== 'string') throw new Error(`not a break line: ${line.slice(0, 80)}`)
    out.push(b)
  }
  return out
}

/** The ledger lines of a file (`sim:run --ledger`), in order; null when there is no path or no file. */
export function readLedgerLines(file, { read = fs.readFileSync, exists = fs.existsSync } = {}) {
  if (!file || !exists(file)) return null
  const out = []
  for (const line of read(file, 'utf-8').split('\n')) {
    if (line.trim() === '') continue
    const l = JSON.parse(line)
    if (typeof l.persona !== 'string' || typeof l.seed !== 'number') throw new Error(`not a ledger line: ${line.slice(0, 80)}`)
    if (l.stuck !== true && (typeof l.arrivals !== 'object' || l.arrivals === null)) throw new Error(`a ledger line with no arrivals: ${line.slice(0, 80)}`)
    out.push(l)
  }
  return out
}

/** The history lines of a file, oldest first. */
export function readHistory(text) {
  const out = []
  for (const line of text.split('\n')) if (line.trim() !== '') out.push(JSON.parse(line))
  return out
}

/** The ids Chapter 1 holds, per history kind. */
export function universeOf(content) {
  return {
    node: content.nodes.map((n) => n.id),
    quest: content.quests.flatMap((q) => q.steps.map((s) => `${q.id}/${s.stepId}`)),
    enemy: content.enemies.map((e) => e.id),
    hazard: content.hazards.map((h) => h.id),
    item: content.items.map((i) => i.id),
  }
}

const personaOrder = (id) => { const i = PERSONAS.indexOf(id); return i === -1 ? PERSONAS.length : i }
const byPersona = (a, b) => personaOrder(a) - personaOrder(b) || (a < b ? -1 : a > b ? 1 : 0)
const sum = (rows, key) => rows.reduce((n, r) => n + (r[key] ?? 0), 0)
const round1 = (n) => (n === null || n === undefined ? null : Math.round(n * 10) / 10)
const dash = (v) => (v === null || v === undefined ? '-' : v)
const pct = (n, d) => (d > 0 ? `${Math.round((n / d) * 100)}%` : '-')
const short = (sha) => String(sha).slice(0, 8)

/** The sim's policies in the run-summary, personas first. */
export function policiesOf(runSummary) {
  return runSummary.summary.filter((r) => r.source === 'sim' && r.policyId).sort((a, b) => byPersona(a.policyId, b.policyId))
}

/** The night's numbers, computed from the four reports, the content and the break lines. Pure. */
export function buildFacts({ build, date, seed, runSummary, runEnds, runPacing, coverage, content, breaks, ledger = null }) {
  const policies = policiesOf(runSummary)
  const ids = policies.map((p) => p.policyId)
  const breakCount = (id) => breaks.filter((b) => b.persona === id).length
  const personas = {}
  for (const p of policies) {
    personas[p.policyId] = {
      runs: p.runs, chapterClear: p.chapterClear, runOver: p.runOver, open: p.open,
      avgLevel: round1(p.avgLevel), avgVitaeEnd: round1(p.avgVitaeEnd), breaks: breakCount(p.policyId),
    }
  }
  const counts = policies.map((p) => p.runs)
  const runsPerPersona = counts.length === 0 ? 0 : Math.max(...counts)

  const universe = universeOf(content)
  const reached = Object.fromEntries(KINDS.map(({ key, worker }) => {
    const seen = new Set(coverage.coverage.filter((r) => r.source === 'sim' && r.kind === worker && r.count > 0).map((r) => r.id))
    return [key, universe[key].filter((id) => seen.has(id))]
  }))
  return {
    build, date, seed, runsPerPersona, ids, personas, reached, universe, content, breaks, ledger,
    summaryRows: Object.fromEntries(policies.map((p) => [p.policyId, p])),
    ends: runEnds.ends.filter((r) => r.source === 'sim'),
    pacing: runPacing.pacing.filter((r) => r.source === 'sim'),
    coverage: coverage.coverage.filter((r) => r.source === 'sim'),
  }
}

/** The history line (Contracts): the part of the facts that outlives the Worker's rows. */
export function historyLine(f) {
  return { date: f.date, commit: f.build, runsPerPersona: f.runsPerPersona, seed: f.seed, personas: f.personas, reached: f.reached }
}

function mdTable(head, rows) {
  const line = (cells) => `| ${cells.join(' | ')} |`
  return [line(head), line(head.map(() => '---')), ...rows.map((r) => line(r.map(String)))].join('\n')
}

const list = (ids) => (ids.length === 0 ? 'none' : ids.map((id) => `\`${id}\``).join(', '))

/** What the issue lookup says about one break key, as a short cell. */
export function issueCell(issue, date) {
  if (!issue) return 'no issue found'
  const link = `[#${issue.number}](${issue.html_url})`
  if (issue.state === 'open') {
    if (issue.state_reason === 'reopened') return `${link} reopened`
    return String(issue.created_at ?? '').slice(0, 10) === date ? `${link} new` : `${link} already open`
  }
  return `${link} closed${issue.state_reason === 'not_planned' ? ' as not planned' : ''}`
}

function runHealth(f, issues) {
  const out = ['## Run health', '']
  if (f.ids.length === 0) out.push('No sim runs at this build reached the Worker.', '')
  else {
    out.push(mdTable(['persona', 'runs', 'ended', 'still open', 'breaks'], f.ids.map((id) => {
      const p = f.personas[id]
      return [id, p.runs, p.runs - p.open, p.open, p.breaks]
    })), '')
  }
  out.push('Ended = reached run-over, a chapter clear or a reset; breaks are the night\'s break lines (a crash, a stuck run or fight, a quest no road can finish, a node left unresolved).', '')
  const seen = new Set()
  const rows = []
  for (const b of f.breaks) {
    if (seen.has(b.key)) continue
    seen.add(b.key)
    const where = b.state?.map && b.state?.node ? `${b.state.map}/${b.state.node}` : '-'
    rows.push([`\`${b.key}\``, b.kind, b.persona, where, b.seed, issues === null ? 'not looked up' : issueCell(issues.get(b.key), f.date)])
  }
  out.push('Breaks of the night:', '')
  out.push(rows.length === 0 ? 'None.' : mdTable(['key', 'kind', 'persona', 'node', 'seed', 'issue'], rows))
  return out
}

/** Per region: nodes resolved per run, level and VITAE at its last node, rests and withdrawals per run. */
export function regionPacing(f, id) {
  const runs = f.personas[id]?.runs ?? 0
  const rows = f.pacing.filter((r) => r.policyId === id)
  const cov = f.coverage.filter((r) => r.policyId === id && r.kind === 'node')
  return f.content.regions.map((region) => {
    const nodes = new Set(region.nodeIds)
    const here = rows.filter((r) => nodes.has(r.nodeId))
    const last = here.filter((r) => r.avgResolvedBefore !== null && r.avgResolvedBefore !== undefined)
      .sort((a, b) => b.avgResolvedBefore - a.avgResolvedBefore)[0] ?? null
    const per = (n) => (runs > 0 ? round1(n / runs) : null)
    return {
      index: region.index, nodes: region.nodeIds.length,
      resolved: per(sum(cov.filter((r) => nodes.has(r.id)), 'cleared')),
      level: round1(last?.avgLevel), vitae: round1(last?.avgVitae),
      rests: per(sum(here, 'rests')), withdrawals: per(sum(here, 'withdrawals')),
    }
  })
}

function pacing(f) {
  const out = ['## Pacing', '']
  if (f.ids.length === 0) return [...out, 'No sim runs at this build.']
  for (const id of f.ids) {
    out.push(`### ${id}`, '')
    const ends = f.ends.filter((r) => r.policyId === id).sort((a, b) => b.runs - a.runs || ((a.endNodeId ?? '') < (b.endNodeId ?? '') ? -1 : 1))
    out.push('Where closed runs ended, most first:', '')
    out.push(ends.length === 0 ? 'No closed runs.' : mdTable(['ended at', 'runs', 'run-over', 'clear', 'avg level', 'avg VITAE'],
      ends.map((r) => [r.endNodeId ?? 'off the map', r.runs, r.runOver, r.chapterClear, dash(r.avgLevel), dash(r.avgVitaeEnd)])))
    out.push('', 'By region, in story order (per run; level and VITAE are the player after resolving the region\'s last node on average):', '')
    out.push(mdTable(['region', 'nodes', 'resolved', 'level', 'VITAE', 'rests', 'withdrawals'],
      regionPacing(f, id).map((r) => [r.index, r.nodes, dash(r.resolved), dash(r.level), dash(r.vitae), dash(r.rests), dash(r.withdrawals)])), '')
  }
  return out.slice(0, -1)
}

function difficulty(f) {
  const out = ['## How hard is Chapter 1', '', 'Plain numbers, never a test or a bar: chapter clears over runs, and the average level and VITAE at the end.', '']
  if (f.ids.length === 0) return [...out, 'No sim runs at this build.']
  out.push(mdTable(['persona', 'runs', 'clears', 'clear rate', 'avg end level', 'avg end VITAE'], f.ids.map((id) => {
    const p = f.personas[id]
    return [id, p.runs, p.chapterClear, pct(p.chapterClear, p.runs), dash(p.avgLevel), dash(p.avgVitaeEnd)]
  })))
  return out
}

/** The spend kinds the ledger books, in table order, with their labels. */
export const SPEND_KINDS = [
  { key: 'rest', label: 'village rest' },
  { key: 'card', label: 'shop card' },
  { key: 'gear', label: 'shop gear' },
  { key: 'removal', label: 'card removal' },
  { key: 'anvil', label: 'Anvil action' },
  { key: 'other', label: 'other' },
]

/** Mean (one decimal), lowest and highest of a list; null for an empty one. */
export function spread(xs) {
  if (xs.length === 0) return null
  return { mean: round1(xs.reduce((a, b) => a + b, 0) / xs.length), low: Math.min(...xs), high: Math.max(...xs) }
}

const spreadCell = (s) => (s === null ? 'not reached' : `${s.mean} (${s.low}-${s.high})`)
const mean1 = (xs) => (xs.length === 0 ? null : round1(xs.reduce((a, b) => a + b, 0) / xs.length))

/** The node the map marks as the boss's (the first, in map order), or null. */
export function bossNodeOf(content) {
  return content.nodes.find((n) => n.boss === true) ?? null
}

/** The map's village nodes, in map order. */
export function villageNodesOf(content) {
  return content.nodes.filter((n) => n.kind === 'village')
}

const ledgerPersonas = (ledger) => [...new Set(ledger.map((l) => l.persona))].sort(byPersona)

/**
 * Per persona: the runs the ledger holds, how many broke (they carry no
 * numbers), how many reached the node, and the player's level, VITAE and purse
 * the first time each stood on it.
 */
export function arrivalRows(ledger, nodeId) {
  return ledgerPersonas(ledger).map((persona) => {
    const lines = ledger.filter((l) => l.persona === persona)
    const played = lines.filter((l) => l.stuck !== true)
    const at = played.map((l) => l.arrivals?.[nodeId]).filter((a) => a !== undefined && a !== null)
    return {
      persona, runs: lines.length, broke: lines.length - played.length, reached: at.length,
      level: spread(at.map((a) => a.level)), vitae: spread(at.map((a) => a.vitae)), purse: spread(at.map((a) => a.purse)),
    }
  })
}

/** Per persona, over its finished runs: the start purse, shillings earned, spent by kind and held at the end (means per run). */
export function moneyRows(ledger) {
  return ledgerPersonas(ledger).map((persona) => {
    const lines = ledger.filter((l) => l.persona === persona)
    const played = lines.filter((l) => l.stuck !== true && l.money)
    const spent = Object.fromEntries(SPEND_KINDS.map(({ key }) => [key, mean1(played.map((l) => l.money.spent?.[key] ?? 0))]))
    const ends = played.map((l) => l.money.start + l.money.earned - SPEND_KINDS.reduce((n, { key }) => n + (l.money.spent?.[key] ?? 0), 0))
    return {
      persona, runs: lines.length, finished: played.length,
      start: mean1(played.map((l) => l.money.start)), earned: spread(played.map((l) => l.money.earned)), spent, end: mean1(ends),
    }
  })
}

/** The prices the ledger's runs were charged, as rows of kind and price; null when no line carries them. */
export function priceRows(ledger) {
  const p = ledger.find((l) => l.prices)?.prices
  if (!p) return null
  return [
    ['village rest', p.rest],
    ['shop card', p.card],
    ['shop gear', p.gear],
    ['card removal', `${p.removal.first} for the first, ${p.removal.step} more for each after`],
    ['Anvil action', `hone ${p.anvil.hone}, temper ${p.anvil.temper}, swap ${p.anvil.swap}, card upgrade ${p.anvil.upgrade}`],
  ]
}

const NO_LEDGER = 'No run ledger this night (`sim:run --ledger`), so this section has no numbers.'

function ledgerBuildNote(f) {
  const builds = [...new Set(f.ledger.map((l) => l.build).filter((b) => b))]
  if (builds.length === 0 || (builds.length === 1 && builds[0] === f.build)) return []
  return [`The ledger's runs were played at ${builds.map(short).join(', ')}; the Worker's rows above are at ${short(f.build)}.`, '']
}

function arrivalSection(f) {
  const out = ['## Arrival at the boss', '']
  if (f.ledger === null) return [...out, NO_LEDGER]
  const boss = bossNodeOf(f.content)
  if (boss === null) return [...out, 'The map marks no node as the boss.']
  out.push(`The player the first time a run stands on \`${boss.id}\`${boss.place ? ` (${boss.place})` : ''}, the node the map marks as the boss, before its fight: mean (lowest-highest) over the runs that reached it. A broken run carries no numbers.`, '')
  out.push(...ledgerBuildNote(f))
  const rows = arrivalRows(f.ledger, boss.id)
  if (rows.length === 0) return [...out, 'The ledger holds no runs.']
  out.push(mdTable(['persona', 'runs', 'broke', 'reached the boss', 'level', 'VITAE', 'shillings'],
    rows.map((r) => [r.persona, r.runs, r.broke, `${r.reached}/${r.runs}`, spreadCell(r.level), spreadCell(r.vitae), spreadCell(r.purse)])))
  return out
}

/** Where experience comes from, in table order; a source not listed follows by name. */
export const XP_SOURCES = [
  { key: 'fight:simple', label: 'fights: simple' },
  { key: 'fight:normal', label: 'fights: normal' },
  { key: 'fight:elite', label: 'fights: elite' },
  { key: 'fight:boss', label: 'fights: boss' },
  { key: 'fight:unique', label: 'fights: unique' },
  { key: 'questline', label: 'chapter questline steps' },
  { key: 'side-quest', label: 'side quest steps' },
  { key: 'event:hazard', label: 'map events: hazard' },
]

/** The finished runs that carry an experience record. */
const xpRuns = (ledger) => ledger.filter((l) => l.stuck !== true && l.xp)

/**
 * Experience by source: per persona and over all runs, the mean per run and its
 * share of the mean total, and how often a run is paid from it. `span` is
 * `all` (the whole chapter) or `before` (up to the first fight with the boss).
 */
export function xpTable(ledger, span) {
  const runs = xpRuns(ledger)
  const present = new Set(runs.flatMap((l) => Object.keys(l.xp[span] ?? {})))
  const keys = [
    ...XP_SOURCES.map((s) => s.key).filter((k) => present.has(k)),
    ...[...present].filter((k) => !XP_SOURCES.some((s) => s.key === k)).sort(),
  ]
  const column = (persona) => {
    const group = persona === null ? runs : runs.filter((l) => l.persona === persona)
    const totalOf = (l) => Object.values(l.xp[span] ?? {}).reduce((a, b) => a + b, 0)
    const total = group.reduce((n, l) => n + totalOf(l), 0)
    const cell = (key) => {
      const got = group.reduce((n, l) => n + (l.xp[span]?.[key] ?? 0), 0)
      return { mean: mean1(group.map((l) => l.xp[span]?.[key] ?? 0)), share: total > 0 ? got / total : 0 }
    }
    return { persona, runs: group.length, total: mean1(group.map(totalOf)), sources: Object.fromEntries(keys.map((k) => [k, cell(k)])) }
  }
  const personas = ledgerPersonas(runs)
  const grants = Object.fromEntries(keys.map((k) => [k, mean1(runs.map((l) => l.xp.grants?.[k] ?? 0))]))
  return { keys, columns: [...personas.map(column), column(null)], grants }
}

function xpMarkdown(table, withGrants) {
  const label = (key) => XP_SOURCES.find((s) => s.key === key)?.label ?? key.replace(/^event:/, 'map events: ')
  const cell = (c) => `${c.mean} (${Math.round(c.share * 100)}%)`
  const head = ['source', ...table.columns.map((c) => c.persona ?? 'all runs'), ...(withGrants ? ['paid per run'] : [])]
  const rows = table.keys.map((k) => [label(k), ...table.columns.map((c) => cell(c.sources[k])), ...(withGrants ? [table.grants[k]] : [])])
  rows.push(['total', ...table.columns.map((c) => c.total), ...(withGrants ? ['-'] : [])])
  return mdTable(head, rows)
}

const NO_XP = 'No run of this ledger carries an experience record.'

function experienceSection(f) {
  const out = ['## Experience by source', '']
  if (f.ledger === null) return [...out, NO_LEDGER]
  if (xpRuns(f.ledger).length === 0) return [...out, NO_XP]
  out.push('Chapter 1\'s experience as a mean per finished run, with each source\'s share of the total. A fight row is the whole of what winning it pays, by the lead foe\'s difficulty; a questline row is the step rewards, whether a fight, an arrival or a turn-in completed the step.', '')
  out.push(...ledgerBuildNote(f))
  out.push('Up to the first fight with the boss (what sets the arrival level):', '')
  out.push(xpMarkdown(xpTable(f.ledger, 'before'), false), '')
  out.push('The whole run, the boss\'s own fight and what follows it included:', '')
  out.push(xpMarkdown(xpTable(f.ledger, 'all'), true))
  return out
}

/** `level=runs` pairs, lowest level first. */
function levelCounts(levels) {
  const counts = new Map()
  for (const l of levels) counts.set(l, (counts.get(l) ?? 0) + 1)
  return [...counts].sort((a, b) => a[0] - b[0]).map(([l, n]) => `${l}=${n}`).join(' ') || '-'
}

/**
 * The boss fight, per persona then over all runs: runs that reached it (fought
 * it), runs that won it, wins at the first try, fights had, and the level those
 * runs arrived at.
 */
export function saintRows(ledger, nodeId) {
  const row = (persona) => {
    const lines = ledger.filter((l) => persona === null || l.persona === persona)
    const reached = xpRuns(lines).filter((l) => l.xp.saint.fights > 0)
    const levels = reached.map((l) => l.arrivals?.[nodeId]?.level).filter((x) => x !== undefined)
    return {
      persona, runs: lines.length, reached: reached.length,
      wins: reached.filter((l) => l.xp.saint.wins > 0).length,
      firstWins: reached.filter((l) => l.xp.saint.firstWon === true).length,
      fights: reached.reduce((n, l) => n + l.xp.saint.fights, 0),
      level: spread(levels), levels: levelCounts(levels),
    }
  }
  return [...ledgerPersonas(ledger).map(row), row(null)]
}

function saintSection(f) {
  const out = ['## The Saint Beneath', '']
  if (f.ledger === null) return [...out, NO_LEDGER]
  if (xpRuns(f.ledger).length === 0) return [...out, NO_XP]
  const boss = bossNodeOf(f.content)
  out.push('A run reaches the Saint when it fights him, and wins when it beats him in any of its fights with him. The level is the player\'s on first standing on his node.', '')
  out.push(mdTable(['persona', 'runs', 'reached', 'won', 'win rate', 'won the first fight', 'fights', 'arrival level', 'arrivals by level'],
    saintRows(f.ledger, boss?.id).map((r) => [r.persona ?? 'all runs', r.runs, r.reached, r.wins, pct(r.wins, r.reached), pct(r.firstWins, r.reached), r.fights, spreadCell(r.level), r.levels])))
  return out
}

function moneySection(f) {
  const out = ['## A run\'s money', '']
  if (f.ledger === null) return [...out, NO_LEDGER]
  const rows = moneyRows(f.ledger)
  if (rows.length === 0) return [...out, 'The ledger holds no runs.']
  out.push('Shillings per run, as means over the finished runs (earned as mean (lowest-highest)). A spend is booked by the counter that took it; other is any loss no village counter made. The end purse is start plus earned less spent.', '')
  out.push(mdTable(['persona', 'runs', 'start', 'earned', ...SPEND_KINDS.map((k) => k.label), 'end purse'],
    rows.map((r) => [r.persona, `${r.finished}/${r.runs}`, dash(r.start), r.earned === null ? '-' : spreadCell(r.earned), ...SPEND_KINDS.map(({ key }) => dash(r.spent[key])), dash(r.end)])), '')
  const villages = villageNodesOf(f.content)
  out.push('The purse the first time a run reaches each village (the map\'s village nodes): mean (lowest-highest), and the runs that reached it.', '')
  if (villages.length === 0) out.push('The map has no village.', '')
  else {
    const byVillage = villages.map((v) => arrivalRows(f.ledger, v.id))
    out.push(mdTable(['persona', ...villages.map((v) => `\`${v.id}\`${v.place ? ` ${v.place}` : ''}`)],
      rows.map((r, i) => [r.persona, ...byVillage.map((vr) => {
        const a = vr[i]
        return a.reached === 0 ? `not reached (0/${a.runs})` : `${spreadCell(a.purse)}, ${a.reached}/${a.runs}`
      })])), '')
  }
  const prices = priceRows(f.ledger)
  out.push('What each kind costs now, read from the game\'s price tables when the runs were played:', '')
  out.push(prices === null ? 'No ledger line carries the prices.' : mdTable(['kind', 'price in shillings'], prices))
  return out
}

/** Every id of a kind reached in any night the history holds, tonight's line included. */
export function everReached(history, tonight, key) {
  const ever = new Set(tonight[key])
  for (const line of history) for (const id of line.reached?.[key] ?? []) ever.add(id)
  return ever
}

function coverageSection(f, history) {
  const out = ['## Coverage', '', 'What the night\'s runs reached of Chapter 1, against what the chapter holds (a node counts when entered, a quest step when taken, a foe when fought).', '']
  const rows = KINDS.map(({ key, label }) => {
    const total = f.universe[key].length
    const ever = everReached(history, f.reached, key)
    return [label, total, f.reached[key].length, pct(f.reached[key].length, total), f.universe[key].filter((id) => ever.has(id)).length]
  })
  out.push(mdTable(['kind', 'in Chapter 1', 'reached tonight', 'of all', 'reached on any night on record'], rows), '')
  out.push('Not reached tonight:', '')
  for (const { key, label } of KINDS) {
    const tonight = new Set(f.reached[key])
    out.push(`- ${label}: ${list(f.universe[key].filter((id) => !tonight.has(id)))}`)
  }
  out.push('', `Not reached on any night on record (${history.length + 1} night${history.length === 0 ? '' : 's'} counting tonight):`, '')
  for (const { key, label } of KINDS) {
    const ever = everReached(history, f.reached, key)
    out.push(`- ${label}: ${list(f.universe[key].filter((id) => !ever.has(id)))}`)
  }
  return out
}

function sinceLast(f, history) {
  const out = ['## Since the last report', '']
  const prev = history[history.length - 1]
  if (!prev) return [...out, 'First report: there is no earlier line to set tonight against.']
  out.push(`Last line: ${prev.date} at ${short(prev.commit)}; this report: ${f.date} at ${short(f.build)}.`, '')
  const ids = [...new Set([...Object.keys(prev.personas ?? {}), ...f.ids])].sort(byPersona)
  const cell = (p, fn) => (p ? fn(p) : '-')
  const rate = (p) => pct(p.chapterClear, p.runs)
  const pair = (a, b, fn) => `${cell(a, fn)} to ${cell(b, fn)}`
  out.push(mdTable(['persona', 'clear rate', 'end level', 'end VITAE', 'breaks'], ids.map((id) => {
    const a = prev.personas?.[id]
    const b = f.personas[id]
    return [id, pair(a, b, rate), pair(a, b, (p) => dash(p.avgLevel)), pair(a, b, (p) => dash(p.avgVitaeEnd)), pair(a, b, (p) => p.breaks)]
  })))
  return out
}

/** The whole `latest.md`. */
export function renderReport(f, history, issues = null) {
  const stamp = `> measured at ${short(f.build)}, ${f.date}, ${f.runsPerPersona} run${f.runsPerPersona === 1 ? '' : 's'} per persona, seed ${f.seed}`
  return [
    '<!-- Generated by scripts/sim-report.mjs (npm run sim:report) from the sim-runs workflow; do not edit by hand. -->',
    '# Sim report',
    '',
    stamp,
    '',
    ...runHealth(f, issues), '',
    ...pacing(f), '',
    ...difficulty(f), '',
    ...arrivalSection(f), '',
    ...experienceSection(f), '',
    ...saintSection(f), '',
    ...moneySection(f), '',
    ...coverageSection(f, history), '',
    ...sinceLast(f, history), '',
  ].join('\n')
}

/**
 * The report of a ledger alone, with no Worker: the arrival, experience and
 * boss tables for runs played on this machine. The stamp names the builds and
 * each persona's seeds as the ledger holds them.
 */
export function renderLedgerReport({ date, content, ledger }) {
  const builds = [...new Set(ledger.map((l) => l.build).filter((b) => b))]
  const f = { build: builds[0] ?? '', content, ledger }
  const seeds = mdTable(['persona', 'runs', 'seeds'], ledgerPersonas(ledger).map((persona) => {
    const s = ledger.filter((l) => l.persona === persona).map((l) => l.seed)
    return [persona, s.length, `${Math.min(...s)}-${Math.max(...s)}`]
  }))
  return [
    '<!-- Generated by scripts/sim-report.mjs (npm run sim:report -- --ledger-only) from a local run ledger; do not edit by hand. -->',
    '# Sim report: experience and the Saint Beneath',
    '',
    `> measured at ${builds.map(short).join(', ') || 'an unknown build'}, ${date}, ${ledger.length} runs. A measurement, not a gate.`,
    '',
    seeds, '',
    ...arrivalSection(f), '',
    ...experienceSection(f), '',
    ...saintSection(f), '',
  ].join('\n')
}

/** `--ledger-only <name>`: write that report to `<out>/<name>`. Returns the exit code. */
function writeLedgerReport(opts, { stdout, stderr, content, now, cwd }) {
  try {
    const ledger = readLedgerLines(opts.ledger)
    if (ledger === null) throw new Error(`no ledger at ${opts.ledger}`)
    const text = renderLedgerReport({ date: opts.date ?? now().toISOString().slice(0, 10), content: content(opts.content), ledger })
    const outDir = path.resolve(cwd, opts.out)
    fs.mkdirSync(outDir, { recursive: true })
    fs.writeFileSync(path.join(outDir, opts.ledgerOnly), text)
    stdout.write(`sim-report: wrote ${path.join(opts.out, opts.ledgerOnly)} from ${ledger.length} ledger lines\n`)
    return 0
  } catch (err) {
    stderr.write(`sim-report: ${err.message}\n`)
    return 1
  }
}

/** Issue lookup for the break keys; null when there is no repo or no break, and a thrown lookup only costs the links. */
export function lookupIssues(breaks, repo, gh, warn) {
  if (breaks.length === 0 || !repo) return null
  try {
    return indexIssues(gh, repo)
  } catch (err) {
    warn(`sim-report: issue lookup failed, the report has no issue links (${err.message})\n`)
    return null
  }
}

/** Run the CLI. Returns the exit code; writes to the given streams and, last, to the report files. */
export async function main(argv, {
  env = process.env, envFile = ENV_FILE, fetchImpl = fetch, stdout = process.stdout, stderr = process.stderr,
  gh = runGh, now = () => new Date(), content = loadContent, cwd = ROOT,
} = {}) {
  let opts
  try {
    opts = parseArgs(argv)
  } catch (err) {
    stderr.write(`sim-report: ${err.message}\n${USAGE}\n`)
    return 2
  }
  if (opts.help) { stdout.write(`${USAGE}\n`); return 0 }
  if (opts.ledgerOnly !== null) return writeLedgerReport(opts, { stdout, stderr, content, now, cwd })

  const resolved = resolveConfig(env, envFile)
  if (resolved.missing) {
    stderr.write(`sim-report: ${resolved.missing.join(' and ')} ${resolved.missing.length > 1 ? 'are' : 'is'} not set (export it, or add it to ${envFile})\n`)
    return 2
  }

  const outDir = path.resolve(cwd, opts.out)
  let text
  let line
  try {
    const read = (report) => fetchReport(resolved.config, { report, build: opts.build, source: 'sim' }, fetchImpl)
    const [runSummary, runEnds, runPacing, coverage] = await Promise.all(['run-summary', 'run-ends', 'run-pacing', 'coverage'].map(read))
    const chapter = content(opts.content)
    const breaks = readBreakLines(opts.breaks)
    const ledger = readLedgerLines(opts.ledger)
    const date = opts.date ?? now().toISOString().slice(0, 10)
    const historyFile = path.join(outDir, HISTORY)
    const history = fs.existsSync(historyFile) ? readHistory(fs.readFileSync(historyFile, 'utf-8')) : []
    const facts = buildFacts({ build: opts.build, date, seed: opts.seed, runSummary, runEnds, runPacing, coverage, content: chapter, breaks, ledger })
    const issues = lookupIssues(breaks, opts.repo ?? env.GITHUB_REPOSITORY, gh, (m) => stderr.write(m))
    text = renderReport(facts, history, issues)
    line = JSON.stringify(historyLine(facts))
  } catch (err) {
    stderr.write(`sim-report: ${err.message}\n`)
    return 1
  }

  try {
    fs.mkdirSync(outDir, { recursive: true })
    fs.writeFileSync(path.join(outDir, LATEST), text)
    fs.appendFileSync(path.join(outDir, HISTORY), `${line}\n`)
  } catch (err) {
    stderr.write(`sim-report: could not write ${outDir}: ${err.message}\n`)
    return 1
  }
  stdout.write(`sim-report: wrote ${path.join(opts.out, LATEST)} and appended one line to ${path.join(opts.out, HISTORY)} (build ${short(opts.build)})\n`)
  return 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = await main(process.argv.slice(2))
}
