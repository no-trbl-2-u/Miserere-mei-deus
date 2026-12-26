#!/usr/bin/env node
// scripts/combat-playtest.mjs
//
// The `/combat-playtest` command's sheet and report (phase R12). T plays the
// Act 1 survivors by hand and gives two verdicts per fight: is it winnable,
// is it dangerous. This script preps what T plays from and writes what T said.
// It computes no difficulty numbers: the per-fight numbers are read from the
// measured-truth history (`docs/reports/measured/history.jsonl`) and the
// Chapter 1 numbers from the sim history (`docs/reports/sim/history.jsonl`).
//
// The fights come from the engine (`npm run act1-playtest -w
// axiomancer-mechanics -- --json`): every Act 1 ledger fight with the state
// fixture that opens it. The sheet keeps, for each foe, the fight where the
// measured grey deck gets closest to death, plus every door.
//
// Usage:
//   node scripts/combat-playtest.mjs sheet [--base-url=http://localhost:8081]
//   node scripts/combat-playtest.mjs record --verdicts=<file> [--date=YYYY-MM-DD] [--dry-run]
//
// `sheet` saves the rows and numbers it printed (SHEET_PATH), and `record`
// reads that file, so a verdict's number means the row T saw even when the
// measured history has moved since.
//
// A verdict file holds one line per fight T played:
//   <# or node id> <winnable y|n|?> <dangerous y|n|?> [note]
// Lines starting with `#` and blank lines are skipped. A fight with no line
// is "not played".

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const MEASURED_HISTORY = join(ROOT, 'docs/reports/measured/history.jsonl')
export const SIM_HISTORY = join(ROOT, 'docs/reports/sim/history.jsonl')
export const REPORT_DIR = join(ROOT, 'axiomancer-mechanics/docs/reports/combat-playtest')
export const SHEET_PATH = join(ROOT, 'node_modules/.cache/combat-playtest-sheet.json')
export const DEFAULT_BASE_URL = 'http://localhost:8081'
/** The column a new run plays: the grey deck, stats spent evenly, grey pair worn. */
export const NEW_RUN = { deck: 'grey', spread: 'even' }

/** The last JSON line of a history file, or null when it has none. */
export function lastLine(text) {
  const lines = String(text ?? '').split('\n').filter((l) => l.trim())
  return lines.length ? JSON.parse(lines[lines.length - 1]) : null
}

function readLast(path) {
  return existsSync(path) ? lastLine(readFileSync(path, 'utf8')) : null
}

const pct = (x) => `${Math.round(x * 100)}%`
const cellText = (c) => `${pct(c.winRate)} / ${c.lowestVitaeFractionP10.toFixed(2)}`

/**
 * What the measured report says about one fight: the new-run cell and the
 * cell (any deck, any spread) that gets closest to death. Null when the
 * fight was not measured.
 */
export function measuredFor(cells, fight) {
  const mine = (cells ?? []).filter((c) => c.fight === fight)
  if (!mine.length) return null
  const newRun = mine.find((c) => c.deck === NEW_RUN.deck && c.spread === NEW_RUN.spread) ?? null
  const worst = mine.reduce((a, c) =>
    c.lowestVitaeFractionP10 < a.lowestVitaeFractionP10 || (c.lowestVitaeFractionP10 === a.lowestVitaeFractionP10 && c.winRate < a.winRate) ? c : a)
  return { newRun, worst }
}

/**
 * The fights to play: per foe, the ledger fight where the new-run cell's
 * lowest-VITAE p10 is lowest (the first meeting when none is measured), plus
 * every door. Crossing order is kept.
 */
export function pickSurvivors(fights, cells) {
  const best = new Map()
  for (const f of fights) {
    if (f.isBoss) continue
    const p10 = measuredFor(cells, f.fight)?.newRun?.lowestVitaeFractionP10 ?? Infinity
    const held = best.get(f.enemySlug)
    if (!held || p10 < held.p10) best.set(f.enemySlug, { fight: f.fight, p10 })
  }
  const keep = new Set([...best.values()].map((b) => b.fight))
  return fights.filter((f) => f.isBoss || keep.has(f.fight))
}

/** The link that boots the web build on the fight. */
export function fixtureLink(baseUrl, fixture) {
  return `${baseUrl.replace(/\/+$/, '')}/exploration?fixture=${encodeURIComponent(JSON.stringify(fixture))}`
}

/** The sheet's rows: each survivor numbered, with its numbers and link. */
export function buildRows(fights, measured, baseUrl = DEFAULT_BASE_URL) {
  return pickSurvivors(fights, measured?.cells).map((f, i) => ({
    n: i + 1,
    fight: f.fight,
    nodeId: f.nodeId,
    foe: f.enemySlug,
    isBoss: f.isBoss,
    level: `L${f.playerLevel} v L${f.enemyLevel}`,
    numbers: measuredFor(measured?.cells, f.fight),
    link: fixtureLink(baseUrl, f.fixture),
    ...(f.built ? { built: true } : {}),
  }))
}

/** One line on where the numbers come from, with their commits. */
export function stampLine(measured, sim) {
  const m = measured ? `measured truth at ${measured.commit} (${measured.date}, ${measured.runs} runs)` : 'measured truth: none'
  const s = sim ? `sim at ${String(sim.commit).slice(0, 7)} (${sim.date})` : 'sim: none'
  return `${m}; ${s}`
}

/** Chapter 1 as the sim measured it: clears over runs per persona. */
export function chapterLine(sim) {
  if (!sim?.personas) return 'Chapter 1 (sim): not measured.'
  const parts = Object.entries(sim.personas).map(([p, v]) => `${p} ${v.chapterClear}/${v.runs}`)
  return `Chapter 1 (sim, clears over runs): ${parts.join(', ')}. Full report: \`docs/reports/sim/latest.md\`.`
}

const fightLabel = (r) => `${r.nodeId} ${r.foe}${r.isBoss ? ' (door)' : ''}`
const newRunText = (r) => (r.numbers?.newRun ? cellText(r.numbers.newRun) : 'not measured')
const worstText = (r) => (r.numbers?.worst ? `${cellText(r.numbers.worst)} (${r.numbers.worst.deck} ${r.numbers.worst.spread})` : 'not measured')

/** What the sheet says of a link that deals a deck a run built: its new-run number is another deck's. */
const builtLines = (rows) => rows.filter((r) => r.built).map((r) =>
  `Row ${r.n} (${r.nodeId}) deals the deck, stats and gear a whole run built, not the opening deck its new-run number was measured with.`)

/** The one-screen sheet T plays from. */
export function renderSheet(rows, { measured, sim, date }) {
  const out = [
    `# Combat playtest sheet, ${date}`,
    '',
    `Numbers: ${stampLine(measured, sim)}. Cells read win rate / lowest-VITAE p10.`,
    chapterLine(sim),
    '',
    'Open each link in the web build (dev tools on). It stands you on the node at the level a full clear brings, stats spent evenly, and opens the fight.',
    ...builtLines(rows),
    '',
    '| # | fight | you v it | new run (grey, even) | closest to death | play |',
    '|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.n} | ${fightLabel(r)} | ${r.level} | ${newRunText(r)} | ${worstText(r)} | [open](${r.link}) |`),
    '',
    'Reply one line per fight you played: `<#> <winnable y/n> <dangerous y/n> [note]`.',
    '',
  ]
  return out.join('\n')
}

const VERDICT = new Set(['y', 'n', '?'])

/** T's verdict lines → a map from row number to verdict. Throws on a bad line. */
export function parseVerdicts(text, rows) {
  const verdicts = new Map()
  const errors = []
  String(text ?? '').split('\n').forEach((raw, i) => {
    const line = raw.trim()
    if (!line || line.startsWith('#')) return
    const [ref, winnable, dangerous, ...note] = line.split(/\s+/)
    const row = rows.find((r) => String(r.n) === ref || r.nodeId === ref || r.fight === ref)
    const w = winnable?.toLowerCase()
    const d = dangerous?.toLowerCase()
    if (!row) errors.push(`line ${i + 1}: no fight '${ref}' on the sheet`)
    else if (!VERDICT.has(w) || !VERDICT.has(d)) errors.push(`line ${i + 1}: winnable and dangerous must each be y, n or ?`)
    else if (verdicts.has(row.n)) errors.push(`line ${i + 1}: fight ${row.n} has two lines`)
    else verdicts.set(row.n, { winnable: w, dangerous: d, note: note.join(' ') })
  })
  if (errors.length) throw new Error(`combat-playtest: bad verdicts\n  ${errors.join('\n  ')}`)
  return verdicts
}

const WORD = { y: 'yes', n: 'no', '?': 'unsure' }
const cell = (s) => String(s).replace(/\|/g, '\\|')

/** The report: the sheet's fights with T's two verdicts beside the numbers. */
export function renderReport(rows, verdicts, { measured, sim, date, commit }) {
  const played = rows.filter((r) => verdicts.has(r.n))
  const count = (k, v) => played.filter((r) => verdicts.get(r.n)[k] === v).length
  return [
    `# Combat playtest, ${date}`,
    '',
    '<!-- Written by scripts/combat-playtest.mjs (/combat-playtest) from T\'s verdicts; do not edit the table. -->',
    '',
    `> played at ${commit}; ${stampLine(measured, sim)}`,
    '',
    'T played each fight from the sheet and said whether it is winnable and whether it is dangerous. The numbers beside each verdict are read from the measured-truth report, not computed here; they are a measurement, not a bar.',
    '',
    chapterLine(sim),
    ...builtLines(rows),
    '',
    `Played ${played.length} of ${rows.length}. Winnable: ${count('winnable', 'y')} yes, ${count('winnable', 'n')} no. Dangerous: ${count('dangerous', 'y')} yes, ${count('dangerous', 'n')} no.`,
    '',
    '| # | fight | you v it | new run (grey, even) | closest to death | winnable | dangerous | note |',
    '|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => {
      const v = verdicts.get(r.n)
      const w = v ? WORD[v.winnable] : 'not played'
      const d = v ? WORD[v.dangerous] : 'not played'
      return `| ${r.n} | ${fightLabel(r)} | ${r.level} | ${newRunText(r)} | ${worstText(r)} | ${w} | ${d} | ${cell(v?.note ?? '')} |`
    }),
    '',
  ].join('\n')
}

/** The report path for a date; a second sitting the same day gets `-2`, and so on. */
export function reportPath(date, dir = REPORT_DIR, exists = existsSync) {
  let path = join(dir, `${date}.md`)
  for (let i = 2; exists(path); i++) path = join(dir, `${date}-${i}.md`)
  return path
}

/** Every Act 1 ledger fight with its fixture, from the engine. */
export function loadFights(spawn = spawnSync) {
  const r = spawn('npm', ['run', '-s', 'act1-playtest', '--workspace', 'axiomancer-mechanics', '--', '--json'], {
    cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
    shell: process.platform === 'win32', maxBuffer: 16 * 1024 * 1024,
  })
  if (r.status !== 0) throw new Error(`combat-playtest: the act1-playtest CLI exited ${r.status ?? r.signal}`)
  return JSON.parse(r.stdout.trim().split('\n').pop() ?? '[]')
}

function readSheet(path) {
  if (!existsSync(path)) throw new Error('combat-playtest: no saved sheet; run `sheet` first and record against what it printed')
  return JSON.parse(readFileSync(path, 'utf8'))
}

export function main(argv, {
  fights = loadFights,
  measuredPath = MEASURED_HISTORY,
  simPath = SIM_HISTORY,
  sheetPath = SHEET_PATH,
  reportDir = REPORT_DIR,
  stdout = process.stdout,
  stderr = process.stderr,
} = {}) {
  const [mode] = argv
  const flag = (k) => argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3)
  const date = flag('date') ?? new Date().toISOString().slice(0, 10)
  if (mode !== 'sheet' && mode !== 'record') {
    stderr.write('usage: combat-playtest.mjs sheet [--base-url=URL] | record --verdicts=<file> [--date=YYYY-MM-DD] [--dry-run]\n')
    return 2
  }
  if (mode === 'sheet') {
    const measured = readLast(measuredPath)
    const sim = readLast(simPath)
    const rows = buildRows(fights(), measured, flag('base-url') ?? DEFAULT_BASE_URL)
    const stamp = measured && { commit: measured.commit, date: measured.date, runs: measured.runs }
    mkdirSync(dirname(sheetPath), { recursive: true })
    writeFileSync(sheetPath, JSON.stringify({ rows, measured: stamp, sim }))
    stdout.write(renderSheet(rows, { measured, sim, date }))
    return 0
  }
  const file = flag('verdicts')
  if (!file) throw new Error('combat-playtest: record needs --verdicts=<file>')
  const { rows, measured, sim } = readSheet(sheetPath)
  const verdicts = parseVerdicts(readFileSync(resolve(file), 'utf8'), rows)
  const commit = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim() || 'unknown'
  const report = renderReport(rows, verdicts, { measured, sim, date, commit })
  if (argv.includes('--dry-run')) {
    stdout.write(report)
    return 0
  }
  const path = reportPath(date, reportDir)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, report)
  stderr.write(`combat-playtest: wrote ${relative(ROOT, path)}\n`)
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2))
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`)
    process.exitCode = 1
  }
}
