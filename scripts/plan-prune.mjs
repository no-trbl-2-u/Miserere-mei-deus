#!/usr/bin/env node
// scripts/plan-prune.mjs — the scripted prune for the plan's queue files
// (spec 209, chunk 209.3). Zero dependencies.
//
//   node scripts/plan-prune.mjs                   # prune, append to plan/ARCHIVE-queues.md
//   node scripts/plan-prune.mjs --dry-run         # print the counts, write nothing
//   node scripts/plan-prune.mjs --today 2026-12-17  # pin the clock (tests, reruns)
//   node scripts/plan-prune.mjs --root <dir>      # prune another tree (tests)
//   node scripts/plan-prune.mjs --one-pass        # the one pass: every Rejected and Considered item of
//                                                 # plan/CANDIDATES.md moves, whatever its age, and one with no
//                                                 # readable date is archived under the day of the pass;
//                                                 # no other file or section is touched
//   node scripts/plan-prune.mjs --one-pass        # the one pass: every Rejected and Considered item of
//                                                 # plan/CANDIDATES.md moves, whatever its age; an undated one is
//                                                 # archived under the day of the pass; nothing else is touched
//
// What moves, byte for byte, to plan/ARCHIVE-queues.md (append-only, exempt
// from every size budget), and only when the date it can read is older than
// the file's age:
//   - plan/AUDIT.md: a ticked `### [x]` row (header and body, up to the next
//     heading). An open `### [ ]` row never moves.
//   - plan/CANDIDATES.md: a list item under `## Rejected` or
//     `## Considered (below threshold)`. Nothing under Pending, Promoted or
//     Parked moves.
//   - plan/CRITIQUE.md: a `> **[critique pass N, DATE, ...]` banner. The
//     `> Last pass` / `> Pass count` header lines, `## Pending` and every row
//     stay.
//   - plan/notes.md: the oldest lines past NOTES_CAP, cut on a paragraph edge.
// A block's date is the newest ISO date its text names. A block with no date,
// or one that names a date after today, is not readable and never moves.
// Nothing is rewritten: a moved block is cut whole, trailing blank lines
// included, so the lines left behind keep their bytes. Each archive entry
// carries its source file, section, date and original line, and `restore`
// puts every entry back where it came from.
//
// The budgets are the line counts `scripts/check-plan-size.mjs` (209.4) holds.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const ARCHIVE_FILE = 'plan/ARCHIVE-queues.md'

/**
 * Line budget per queue file. The archive itself has none. Owner ruling
 * (2026-12-17): AUDIT 1500, CANDIDATES 1900, CRITIQUE 700. CANDIDATES held
 * 2100 until its finished and doubled rows were pruned (its Pending section
 * alone is about 1350 lines of open rows, which never move); the one pass
 * (`--one-pass`) did that and returned it to 1900. AUDIT went to 1800 on
 * 2026-12-23 (owner): its open rows had grown to about 1000 lines. Proposed
 * 2000 on 2026-12-24, for the owner to accept by merging: one night of
 * parallel builds filed enough review rows to pass 1800 twice, and no
 * ticked row was old enough to move. Proposed 2400 the same day, again for
 * the owner to accept by merging: two rules changes merged that morning and
 * the measurement run after each filed 38 open drift rows (about 350 lines),
 * which are the owner's to settle and never move while open. 2800 since
 * 2026-12-25 (owner): it passed 2400 three times that day on review rows
 * filed by one parallel run, with no ticked row old enough to move. 3000
 * since 2026-12-26 (owner): the review rows of a day of merges took it past
 * 2800, a few hours before the first ticked rows were old enough to move.
 * 3300 since 2026-12-27 (owner): the merges of the last 26 builds file more
 * review rows than the prune can free until 2026-12-28.
 */
export const BUDGETS = {
  'plan/AUDIT.md': 3300,
  'plan/CANDIDATES.md': 1900,
  'plan/CRITIQUE.md': 700,
}

/**
 * A file over budget is pruned to this share of it, so the next day's rows do
 * not put it straight back over.
 */
export const TARGET_SHARE = 0.9

/** Age in days past which a finished block may move (spec 209 call #1; AUDIT 3 since 2026-12-23, owner). */
export const AGES = {
  audit: 3,
  banner: 45,
  candidates: 90,
}

/**
 * A finished block newer than this many days never moves, even to meet a
 * budget: a row closed this fortnight may still be read by the next tick.
 * AUDIT's own age is shorter, so its rows move before this counts.
 */
export const MIN_AGE = 14

/** plan/notes.md keeps its newest lines (spec 209 call #2). */
export const NOTES_CAP = 150
export const NOTES_FILE = 'plan/notes.md'

const ISO = /\b(\d{4})-(\d{2})-(\d{2})\b/g
const DAY = 86400000

const ARCHIVE_HEAD = `# Queue archive

> Rows the scripted prune (\`node scripts/plan-prune.mjs\`, run by \`/consolidate\`) moved out of
> \`plan/AUDIT.md\`, \`plan/CANDIDATES.md\`, \`plan/CRITIQUE.md\` and \`plan/notes.md\`, byte for byte.
> Append-only: nothing here is edited, and no size budget applies to it. Each entry sits between
> a \`plan-prune begin\` line (source file, section, date, original line) and a \`plan-prune end\`
> line; the text between them is the source's own bytes. Cut an entry out and paste it back at
> its \`line\` to restore the source.
`

function dayNumber(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / DAY
}

const FINISHED_ROW = /^### \[(?:rejected|vetoed) \d{4}-\d{2}-\d{2}[^\n]*/

/** The newest ISO date a block names, or null when it names none or one after today. */
export function blockDate(text, today) {
  let newest = null
  // A cut or vetoed row is dated by its heading.
  const head = FINISHED_ROW.exec(text)
  for (const m of (head ? head[0] : text).matchAll(ISO)) {
    const iso = `${m[1]}-${m[2]}-${m[3]}`
    const n = dayNumber(iso)
    if (!Number.isFinite(n) || new Date(n * DAY).toISOString().slice(0, 10) !== iso) continue
    if (n > dayNumber(today)) return null
    if (newest === null || n > dayNumber(newest)) newest = iso
  }
  return newest
}

function isOld(date, today, days) {
  return date !== null && dayNumber(today) - dayNumber(date) > days
}

/** Lines of a file, each without its `\n` (a `\r` stays), and whether the file ended in one. */
function splitLines(text) {
  const lines = text.split('\n')
  const endsNl = lines[lines.length - 1] === ''
  if (endsNl) lines.pop()
  return { lines, endsNl }
}

const heading = (l) => /^#{1,6} /.test(l)
const sectionOf = (l) => (/^## /.test(l) ? l.replace(/^## /, '').replace(/\r$/, '') : null)

/** Every line index outside a fenced code block, as a predicate array. */
function outsideFence(lines) {
  const out = []
  let fence = null
  for (const l of lines) {
    const m = /^\s*(```+|~~~+)/.exec(l)
    if (fence) {
      out.push(false)
      if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null
    } else if (m) {
      out.push(false)
      fence = m[1]
    } else out.push(true)
  }
  return out
}

/**
 * Candidate blocks of one queue file: { start, end, section, text } with `end`
 * exclusive. `pick(lines, i, section)` returns the end of a block starting at
 * line i, or -1.
 */
function findBlocks(lines, pick) {
  const free = outsideFence(lines)
  const blocks = []
  let section = ''
  for (let i = 0; i < lines.length; i++) {
    if (free[i] && /^## /.test(lines[i])) section = sectionOf(lines[i])
    if (!free[i]) continue
    const end = pick(lines, i, section, free)
    if (end > i) {
      blocks.push({ start: i, end, section, text: lines.slice(i, end).join('\n') + '\n' })
      i = end - 1
    }
  }
  return blocks
}

function rowEnd(lines, i, free) {
  let j = i + 1
  while (j < lines.length && !(free[j] && heading(lines[j]))) j++
  return j
}

const pickAudit = (lines, i, _section, free) => (/^### \[x\]/.test(lines[i]) ? rowEnd(lines, i, free) : -1)

const REJECTED = /^(Rejected|Considered)\b/

function pickCandidates(lines, i, section, free) {
  if (/^Rejected\b/.test(section) && FINISHED_ROW.test(lines[i])) {
    let e = i + 1
    while (e < lines.length && !(free[e] && /^#{2,3} /.test(lines[e]))) e++
    // The blank lines before the next heading go with the row.
    return e
  }
  if (!REJECTED.test(section) || !/^- /.test(lines[i])) return -1
  let j = i + 1
  while (j < lines.length && /^[ \t]+\S/.test(lines[j])) j++
  // Blank lines between this item and the next one go with this item.
  let k = j
  while (k < lines.length && lines[k].trim() === '') k++
  return k < lines.length && /^- /.test(lines[k]) ? k : j
}

function pickCritique(lines, i) {
  if (!/^> \*\*\[critique pass \d+, \d{4}-\d{2}-\d{2}\b/.test(lines[i])) return -1
  let j = i + 1
  while (j < lines.length && lines[j].startsWith('>')) j++
  let k = j
  while (k < lines.length && lines[k].trim() === '') k++
  return k < lines.length && /^> \*\*\[critique pass \d+, /.test(lines[k]) ? k : j
}

const SOURCES = [
  { file: 'plan/AUDIT.md', age: AGES.audit, pick: pickAudit },
  { file: 'plan/CANDIDATES.md', age: AGES.candidates, pick: pickCandidates },
  { file: 'plan/CRITIQUE.md', age: AGES.banner, pick: pickCritique },
]

function sectionLabel(section) {
  return section === '' ? '-' : section
}

/** What to cut from one dated queue file: its moves and the lines that remain. */
function planFile(text, src, today, onePass = false) {
  const { lines, endsNl } = splitLines(text)
  if (!endsNl) return { moves: [], lines, endsNl, kept: lines }
  const moves = []
  const rest = []
  for (const b of findBlocks(lines, src.pick)) {
    const date = blockDate(b.text, today)
    const m = { file: src.file, section: sectionLabel(b.section), date, line: b.start + 1, start: b.start, end: b.end, text: b.text }
    // The one pass moves every block, and writes the day of the pass as the date of one that names none.
    if (onePass) moves.push({ ...m, date: date ?? today })
    else if (isOld(date, today, src.age)) moves.push(m)
    else if (isOld(date, today, MIN_AGE)) rest.push(m)
  }
  // Still over its budget: the oldest finished blocks go next, never one newer than MIN_AGE.
  const budget = BUDGETS[src.file] === undefined ? undefined : Math.floor(BUDGETS[src.file] * TARGET_SHARE)
  if (!onePass && budget !== undefined && lines.length - moves.reduce((n, m) => n + m.end - m.start, 0) > BUDGETS[src.file]) {
    let size = lines.length - moves.reduce((n, m) => n + m.end - m.start, 0)
    rest.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.start - b.start))
    for (const m of rest) {
      if (size <= budget) break
      moves.push(m)
      size -= m.end - m.start
    }
    moves.sort((a, b) => a.start - b.start)
  }
  // Moves that run on to the end of the file, with no blank line after them, take the
  // blank lines before the first of them, or the row left above would end the file on a blank line.
  let c = moves.length - 1
  if (c >= 0 && moves[c].end === lines.length && lines[lines.length - 1].trim() !== '') {
    while (c > 0 && moves[c - 1].end === moves[c].start) c--
    const first = moves[c]
    const floor = c > 0 ? moves[c - 1].end : 0
    let st = first.start
    while (st > floor && lines[st - 1].trim() === '') st--
    if (st < first.start) {
      first.start = st
      first.line = st + 1
      first.text = lines.slice(st, first.end).join('\n') + '\n'
    }
  }
  const kept = []
  let at = 0
  for (const m of moves) {
    for (; at < m.start; at++) kept.push(lines[at])
    at = m.end
  }
  for (; at < lines.length; at++) kept.push(lines[at])
  return { moves, lines, endsNl, kept }
}

/** The oldest lines of notes.md past the cap, cut so the kept text starts on a paragraph. */
function planNotes(text, cap) {
  const { lines, endsNl } = splitLines(text)
  if (!endsNl || lines.length <= cap) return { moves: [], lines, endsNl, kept: lines }
  let k = lines.length - cap
  while (k < lines.length && k > 0 && lines[k - 1].trim() !== '') k++
  if (k >= lines.length) return { moves: [], lines, endsNl, kept: lines }
  const moved = lines.slice(0, k)
  const move = { file: NOTES_FILE, section: '-', date: '-', line: 1, start: 0, end: k, text: moved.join('\n') + '\n' }
  return { moves: [move], lines, endsNl, kept: lines.slice(k) }
}

function entryText(m) {
  return `<!-- plan-prune begin file=${m.file} section=${m.section} date=${m.date} line=${m.line} -->\n${m.text}<!-- plan-prune end -->\n`
}

/**
 * True when the prune archives this ticked row of this queue file, so
 * `state.mjs compact` must leave it for the prune. A row with no date in its
 * text is not one: the prune never moves it. A date still ahead counts, since
 * the prune reads it once the day has passed.
 */
export function prunesTickedRows(file, rowText) {
  const src = SOURCES.find((s) => s.file === file)
  return src !== undefined && src.pick === pickAudit && /^### \[x\]/.test(rowText) && blockDate(rowText, '9999-12-31') !== null
}

/**
 * The archive entries in a text, in order: { file, section, date, line, run, text }.
 * `run` counts the prune runs: a run appends its entries after one blank line
 * and with none between them, so a blank line between two entries starts a new run.
 */
export function parseArchive(text) {
  const out = []
  const re = /^<!-- plan-prune begin file=(\S+) section=(.*) date=(\S+) line=(\d+) -->\n([\s\S]*?)<!-- plan-prune end -->\n/gm
  let run = 0
  let lastEnd = -1
  for (const m of text.matchAll(re)) {
    if (lastEnd >= 0 && m.index !== lastEnd) run++
    lastEnd = m.index + m[0].length
    out.push({ file: m[1], section: m[2], date: m[3], line: Number(m[4]), run, text: m[5] })
  }
  return out
}

/**
 * Put an archive's entries for one file back into the file's text. A run's
 * `line`s count the file as that run found it, so the runs are undone newest
 * first and, inside a run, each entry goes back at its own line in order.
 */
export function restore(sourceText, archiveText, file) {
  const entries = parseArchive(archiveText).filter((e) => e.file === file)
  const { lines } = splitLines(sourceText)
  let result = lines
  const runs = [...new Set(entries.map((e) => e.run))].sort((a, b) => b - a)
  for (const run of runs) {
    const batch = entries.filter((e) => e.run === run).sort((a, b) => a.line - b.line)
    for (const e of batch) {
      const at = Math.min(e.line - 1, result.length)
      result = [...result.slice(0, at), ...e.text.replace(/\n$/, '').split('\n'), ...result.slice(at)]
    }
  }
  return result.join('\n') + '\n'
}

function readIf(file) {
  try {
    return fs.readFileSync(file, 'utf8')
  } catch {
    return null
  }
}

/**
 * Prune a tree. Returns { today, files: [{ file, before, after, budget, rows, moved }], writes }.
 * With `dryRun` nothing is written.
 */
export function prune(root, { today, dryRun = false, onePass = false } = {}) {
  const day = today ?? new Date().toISOString().slice(0, 10)
  const files = []
  const writes = []
  let entries = ''
  // The one pass reads plan/CANDIDATES.md alone.
  const plans = SOURCES.filter((s) => !onePass || s.pick === pickCandidates).map((s) => ({ file: s.file, plan: null, src: s }))
  for (const p of plans) {
    const text = readIf(path.join(root, p.file))
    if (text !== null) p.plan = planFile(text, p.src, day, onePass)
  }
  const notes = onePass ? null : readIf(path.join(root, NOTES_FILE))
  const planList = [...plans]
  if (notes !== null) planList.push({ file: NOTES_FILE, plan: planNotes(notes, NOTES_CAP) })
  for (const p of planList) {
    if (!p.plan) continue
    const { moves, lines, kept, endsNl } = p.plan
    files.push({
      file: p.file,
      before: lines.length,
      after: kept.length,
      budget: BUDGETS[p.file] ?? (p.file === NOTES_FILE ? NOTES_CAP : null),
      rows: moves.length,
      moved: lines.length - kept.length,
    })
    if (moves.length === 0) continue
    for (const m of moves) entries += entryText(m)
    writes.push({ file: p.file, text: kept.join('\n') + (endsNl ? '\n' : '') })
  }
  if (!dryRun && writes.length > 0) {
    const archivePath = path.join(root, ARCHIVE_FILE)
    const existing = readIf(archivePath)
    const base = existing ?? ARCHIVE_HEAD
    fs.mkdirSync(path.dirname(archivePath), { recursive: true })
    fs.writeFileSync(archivePath, base + '\n' + entries)
    for (const w of writes) fs.writeFileSync(path.join(root, w.file), w.text)
  }
  return { today: day, files, writes: writes.map((w) => w.file) }
}

function describe(result, dryRun) {
  const out = [`plan-prune${dryRun ? ' (dry run, nothing written)' : ''}, as of ${result.today}`]
  for (const f of result.files) {
    const cap = f.budget === null ? '' : `, budget ${f.budget}${f.after > f.budget ? ' (OVER)' : ''}`
    out.push(`  ${f.file}: ${f.before} -> ${f.after} lines${cap}; ${f.rows} ${f.file === NOTES_FILE ? 'block' : 'rows'}, ${f.moved} lines to ${ARCHIVE_FILE}`)
  }
  return out.join('\n')
}

function main(argv) {
  let dryRun = false
  let onePass = false
  let today
  let root = ROOT
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--dry-run') dryRun = true
    else if (a === '--one-pass') onePass = true
    else if (a === '--today') today = argv[++i]
    else if (a === '--root') root = path.resolve(argv[++i])
    else {
      console.error(`plan-prune: unknown argument ${a}`)
      return 2
    }
  }
  if (today !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(today)) {
    console.error('plan-prune: --today takes YYYY-MM-DD')
    return 2
  }
  console.log(describe(prune(root, { today, dryRun, onePass }), dryRun))
  return 0
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)))
}
