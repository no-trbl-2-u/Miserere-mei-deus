#!/usr/bin/env node
// scripts/audit-flow.mjs: whether plan/AUDIT.md drains (spec 340, chunk 340.5). Zero dependencies.
//
//   node scripts/audit-flow.mjs          # the open rows now, then each of the last 7 days
//   node scripts/audit-flow.mjs --line   # the one line /digest puts in the day's entry
//
// It reads git history, not the working tree: the rows of plan/AUDIT.md and the AUDIT rows in
// plan/ARCHIVE-queues.md as they stood on HEAD's first-parent line at the end of each UTC day. The last 7 days
// are the 7 finished ones; today's rows so far are printed beside them and never counted in.
//
// Filed is a row that was in neither file when the day began, or that was reopened. Closed is one that was open
// and is not any more: ticked, archived or folded away; a row filed and ticked in one day is both. So the open
// count always moves by filed less closed. A tick that adds words to the end of a heading is still that row.
//
// A day needs a commit from before it began. Where the clone holds none, the day is "not measured".

import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { rowKey } from './audit-merge.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const AUDIT = 'plan/AUDIT.md'
const ARCHIVE = 'plan/ARCHIVE-queues.md'
const DAY_MS = 86400000

export const WINDOW_DAYS = 7
/** More open rows than this, with more filed than closed over the window, is a queue that does not drain. */
export const NOT_DRAINING_OPEN = 60

const headings = (text) => String(text ?? '').split(/\r?\n/).filter((l) => l.startsWith('### '))

/** Every row the two files hold, as a Map of its key to whether it is open. */
export function rowsOf(audit, archive = '') {
  const rows = new Map()
  for (const entry of String(archive ?? '').split('<!-- plan-prune begin ').slice(1)) {
    if (entry.startsWith(`file=${AUDIT} `)) for (const h of headings(entry)) rows.set(rowKey(h), false)
  }
  for (const h of headings(audit)) rows.set(rowKey(h), h.startsWith('### [ ] '))
  return rows
}

/** What filed a row: `review` (a review's MED), `drift` (a measured-truth run) or `other`. */
export function kindOf(key) {
  if (/^\[content\] measured drift: /.test(key)) return 'drift'
  return /\bPR #\d+[^()]*\breviews?\b/.test(key) ? 'review' : 'other'
}

/** What moved between two `rowsOf` maps: `{ filed: { review, drift, other, total }, closed }`. */
export function flow(before, after) {
  const gone = [...before].filter(([key, open]) => open && !after.get(key)).map(([key]) => key)
  const fresh = new Map([...after].filter(([key, open]) => !before.has(key) || (open && !before.get(key))))
  // A row ticked under a longer heading is the row that left, not a new one.
  for (const key of gone.filter((k) => !after.has(k))) {
    const longer = [...fresh].find(([k, open]) => !open && k.startsWith(key.replace(/…$/, '')))
    if (longer) fresh.delete(longer[0])
  }
  const filed = { review: 0, drift: 0, other: 0, total: fresh.size }
  for (const key of fresh.keys()) filed[kindOf(key)]++
  return { filed, closed: gone.length + [...fresh.values()].filter((open) => !open).length }
}

const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10)

/** The queue's flow, read through `git(args)`: `{ open, days: [{ date, filed, closed } | { date, filed: null }], today }`, oldest day first. */
export function readFlow({ git, now }) {
  const show = (commit, file) => (git(['ls-tree', '--name-only', commit, '--', file]).trim() ? git(['show', `${commit}:${file}`]) : '')
  const rowsAt = (commit) => rowsOf(show(commit, AUDIT), show(commit, ARCHIVE))
  const midnight = Date.parse(`${dayOf(now)}T00:00:00Z`)
  const days = []
  let before = null
  for (let i = WINDOW_DAYS; i >= 0; i--) {
    const start = midnight - i * DAY_MS
    // The last commit from before this day began; --before includes the second it names.
    const commit = git(['rev-list', '-1', '--first-parent', `--before=${new Date(start - 1000).toISOString()}`, 'HEAD']).trim()
    const rows = commit ? rowsAt(commit) : null
    if (i < WINDOW_DAYS) days.push({ date: dayOf(start - DAY_MS), ...(before ? flow(before, rows) : { filed: null, closed: null }) })
    before = rows
  }
  const head = rowsAt('HEAD')
  return {
    open: [...head.values()].filter(Boolean).length,
    days,
    today: { date: dayOf(now), ...(before ? flow(before, head) : { filed: null, closed: null }) },
  }
}

const totals = (days) => days.reduce((t, d) => ({ filed: t.filed + d.filed.total, closed: t.closed + d.closed }), { filed: 0, closed: 0 })

/** Whether the queue fills: more filed than closed over a whole measured window, with more than NOT_DRAINING_OPEN open. */
export function notDraining({ open, days }) {
  if (days.length < WINDOW_DAYS || days.some((d) => !d.filed)) return false
  const { filed, closed } = totals(days)
  return filed > closed && open > NOT_DRAINING_OPEN
}

/** The digest's line. It ends "not draining" when the queue fills, and says which days it could not measure. */
export function flowLine(report) {
  const { open, days } = report
  const seen = days.filter((d) => d.filed)
  if (!seen.length) return `AUDIT: ${open} open. Filed and closed in the last ${days.length} days: not measured.`
  const { filed, closed } = totals(seen)
  const line = `AUDIT: ${open} open. Last ${seen.length === 1 ? 'day' : `${seen.length} days`}: ${filed} filed, ${closed} closed`
  if (seen.length < days.length) return `${line}; the ${days.length - seen.length} before not measured.`
  return notDraining(report) ? `${line}, not draining` : `${line}.`
}

const dayText = ({ filed, closed }) => (filed
  ? `${filed.total} filed (${filed.review} review, ${filed.drift} drift, ${filed.other} other), ${closed} closed`
  : 'not measured')

/** The whole report as text. */
export function renderFlow(report) {
  return [
    `open now: ${report.open}`,
    ...report.days.map((d) => `${d.date}: ${dayText(d)}`),
    `${report.today.date}, so far: ${dayText(report.today)}`,
    '',
    flowLine(report),
  ].join('\n')
}

/** The CLI. Returns the exit code. */
export function main(argv, { root = ROOT, now = Date.now(), log = console.log, err = console.error } = {}) {
  if (argv.some((a) => a !== '--line')) return (err('usage: audit-flow.mjs [--line]'), 64)
  const git = (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] })
  const report = readFlow({ git, now })
  log(argv.includes('--line') ? flowLine(report) : renderFlow(report))
  return 0
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2))
