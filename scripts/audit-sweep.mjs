#!/usr/bin/env node
// scripts/audit-sweep.mjs — the pick for `/iterate sweep` (spec 340, chunk 340.2).
// Zero dependencies.
//
//   node scripts/audit-sweep.mjs pick [--count] [--audit <file>] [--today YYYY-MM-DD] [--no-gh]
//
// `pick` prints { area, rows: [{ title, date, pr, paths }] } as JSON: up to SWEEP_ROWS open rows of
// plan/AUDIT.md, all of one area, so two ticks agree on what a sweep takes. `--count` prints the number
// of rows picked alone. `--no-gh` takes the open-PR set as empty instead of asking GitHub.
//
// Never picked: a row that is not open (`### [ ] `); a `content` row (its category, or a leading
// `[content]` tag); a row with a `- note <date>` line under NOTE_DAYS old; a row an open PR already
// ticks; a row that names a path in PIPELINE_PATHS or CONTENT_PATHS (`scripts/pr-policy.mjs`).
//
// A row's area is the one most of its named paths belong to (the first named wins a tie):
// axiomancer-mechanics/ is engine, axiomancer-mobile/ is mobile, scripts/ skills/ .claude/ .github/
// plan/ are loop, anything else, or no path at all, is other. The area with the most pickable rows
// wins; on a tie the area holding the oldest row, then the area name. Inside it: oldest first, the rows
// of one PR's review kept together (the group sits at its oldest row), file order breaking ties.

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { CONTENT_PATHS, PIPELINE_PATHS } from './pr-policy.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const SWEEP_ROWS = 12
export const SWEEP_FLOOR = 6
export const NOTE_DAYS = 30

const DATE = /\d{4}-\d{2}-\d{2}/g
const DAY_MS = 86400000

const AREA_PREFIXES = Object.freeze([
  ['axiomancer-mechanics/', 'engine'],
  ['axiomancer-mobile/', 'mobile'],
  ['scripts/', 'loop'],
  ['skills/', 'loop'],
  ['.claude/', 'loop'],
  ['.github/', 'loop'],
  ['plan/', 'loop'],
])

/** The `loop-land.mjs open --area` label a sweep of one picked area lands under (its AREAS has no `engine` or `other`). */
export const LAND_AREA = Object.freeze({ engine: 'combat', mobile: 'ui', loop: 'loop', other: 'loop' })

/** The area one repo path belongs to. */
export function areaOf(file) {
  const hit = AREA_PREFIXES.find(([p]) => file.startsWith(p))
  return hit ? hit[1] : 'other'
}

/**
 * The repo paths a piece of text names, in order, each once, a trailing `:line` dropped. A path has a
 * slash and ends in a file extension; a directory counts only under an area's prefix (so prose such as
 * `0/1` names nothing); a piece of a URL is never one.
 */
export function pathsIn(text) {
  const out = []
  const re = /(?<![\w./:@-])((?:\.?[A-Za-z0-9_@-][A-Za-z0-9_@.-]*\/)+(?:[A-Za-z0-9_@.-]*\.[A-Za-z][A-Za-z0-9]*)?)/g
  for (const m of text.matchAll(re)) {
    const p = m[1].replace(/\.+$/, '')
    if (!p.includes('/')) continue
    if (p.endsWith('/') ? !AREA_PREFIXES.some(([pre]) => p.startsWith(pre)) : !/\/[^/]*\.[A-Za-z][A-Za-z0-9]*$/.test(p)) continue
    if (!out.includes(p)) out.push(p)
  }
  return out
}

/** Whether a fix to a row naming this path would touch the review pipeline or game writing. */
export const isHeldPath = (file) => PIPELINE_PATHS.includes(file) || CONTENT_PATHS.some((re) => re.test(file))

/**
 * Every row of an AUDIT text: { index, open, title, body, category, tags, date, pr, notes, paths, area }.
 * `title` is the heading without `### ` and, for an open row, without its `[ ] ` marker.
 */
export function parseRows(text) {
  const lines = String(text ?? '').replace(/\r\n/g, '\n').split('\n')
  const rows = []
  let cur = null
  const finish = () => {
    if (!cur) return
    const body = cur.body.join('\n')
    const title = cur.title
    const lead = []
    for (let rest = title; ; ) {
      const m = /^\[([^\]]+)\]\s*/.exec(rest)
      if (!m) break
      lead.push(m[1].toLowerCase())
      rest = rest.slice(m[0].length)
    }
    const category = (/^\s*-\s+category:\s*(.*?)\s*$/m.exec(body)?.[1] ?? '').toLowerCase()
    const titleDates = title.match(DATE) ?? []
    const date = titleDates.length ? titleDates[titleDates.length - 1] : (body.match(DATE)?.[0] ?? null)
    const prMatch = /(?:PR #|review of #)(\d+)/.exec(title)
    const notes = [...body.matchAll(/^\s*-\s+note\s+(\d{4}-\d{2}-\d{2})/gm)].map((m) => m[1])
    const paths = pathsIn(`${title}\n${body}`)
    const tally = new Map()
    for (const p of paths) {
      const a = areaOf(p)
      tally.set(a, (tally.get(a) ?? 0) + 1)
    }
    let area = 'other'
    let best = 0
    for (const [a, n] of tally) if (n > best) [area, best] = [a, n]
    rows.push({ index: rows.length, open: cur.open, title, body, category, tags: lead, date, pr: prMatch ? Number(prMatch[1]) : null, notes, paths, area })
    cur = null
  }
  for (const line of lines) {
    const head = /^###\s+(.*)$/.exec(line)
    if (head) {
      finish()
      const open = head[1].startsWith('[ ] ')
      cur = { open, title: open ? head[1].slice(4).trim() : head[1].trim(), body: [] }
      continue
    }
    if (/^#{1,2}\s/.test(line)) {
      finish()
      continue
    }
    if (cur) cur.body.push(line)
  }
  finish()
  return rows
}

const dayNumber = (iso) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / DAY_MS)

/** Why a row is not pickable, or null when it is. `openTicked` is the set of headings open PRs tick. */
export function skipReason(row, { today, openTicked = new Set() }) {
  if (!row.open) return 'not open'
  if (row.category === 'content' || row.tags.includes('content')) return 'content'
  const now = dayNumber(today)
  if (row.notes.some((d) => now - dayNumber(d) < NOTE_DAYS)) return 'noted'
  if (openTicked.has(row.title)) return 'ticked by an open PR'
  if (row.paths.some(isHeldPath)) return 'pipeline or content path'
  return null
}

const byDate = (a, b) => (a.date ?? '9999-99-99').localeCompare(b.date ?? '9999-99-99') || a.index - b.index

/**
 * The sweep's pick: { area, rows: [{ title, date, pr, paths }] }, at most `limit` rows, all of one area.
 * `today` is `YYYY-MM-DD`; `openTicked` holds the headings (no `[ ] `) an open PR ticks. Pure.
 */
export function pick(text, { today, openTicked = [], limit = SWEEP_ROWS } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today ?? '')) throw new Error(`audit-sweep: today "${today}" is not YYYY-MM-DD`)
  const ticked = new Set([...openTicked].map((h) => String(h).trim()))
  const ok = parseRows(text).filter((r) => skipReason(r, { today, openTicked: ticked }) === null)
  if (!ok.length) return { area: null, landArea: null, rows: [] }
  const areas = new Map()
  for (const r of ok) areas.set(r.area, [...(areas.get(r.area) ?? []), r])
  const ranked = [...areas.entries()].map(([area, rows]) => ({ area, rows, oldest: [...rows].sort(byDate)[0] }))
  ranked.sort((a, b) => b.rows.length - a.rows.length || byDate(a.oldest, b.oldest) || a.area.localeCompare(b.area))
  const { area, rows } = ranked[0]
  const groups = new Map()
  for (const r of rows) {
    const key = r.pr === null ? `row:${r.index}` : `pr:${r.pr}`
    groups.set(key, [...(groups.get(key) ?? []), r])
  }
  const ordered = [...groups.values()].map((g) => g.sort(byDate)).sort((a, b) => byDate(a[0], b[0]))
  const out = ordered.flat().slice(0, limit).map((r) => ({ title: r.title, date: r.date, pr: r.pr, paths: r.paths }))
  return { area, landArea: LAND_AREA[area], rows: out }
}

/** The headings every open PR ticks in plan/AUDIT.md, through `loop-land.mjs rows`; none when GitHub cannot say. */
export function openTickedFromGh(run = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })) {
  try {
    const prs = JSON.parse(run('gh', ['pr', 'list', '--state', 'open', '--json', 'number', '--limit', '200']) || '[]')
    if (!prs.length) return []
    const args = [path.join(ROOT, 'scripts/loop-land.mjs'), 'rows', '--json', ...prs.flatMap((p) => ['--pr', String(p.number)])]
    return JSON.parse(run(process.execPath, args) || '[]').filter((r) => r.file === 'plan/AUDIT.md').map((r) => r.heading)
  } catch {
    return []
  }
}

export const USAGE = 'usage: audit-sweep.mjs pick [--count] [--audit <file>] [--today YYYY-MM-DD] [--no-gh]'

/** The CLI, with its effects injectable. Returns the exit code. */
export function main(argv, { read = (f) => readFileSync(f, 'utf8'), log = console.log, err = console.error, ticked = openTickedFromGh, now = () => new Date() } = {}) {
  const [mode, ...rest] = argv
  if (mode !== 'pick') return (err(USAGE), 64)
  let count = false
  let file = path.join(ROOT, 'plan/AUDIT.md')
  let today = now().toISOString().slice(0, 10)
  let gh = true
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i]
    if (a === '--count') count = true
    else if (a === '--no-gh') gh = false
    else if (a === '--audit' && rest[i + 1]) file = rest[++i]
    else if (a === '--today' && rest[i + 1]) today = rest[++i]
    else return (err(`unknown argument ${a}\n${USAGE}`), 64)
  }
  try {
    const result = pick(read(file), { today, openTicked: gh ? ticked() : [] })
    log(count ? String(result.rows.length) : JSON.stringify(result, null, 2))
    return 0
  } catch (e) {
    err(String(e?.message ?? e))
    return 1
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2))
