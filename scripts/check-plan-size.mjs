#!/usr/bin/env node
// scripts/check-plan-size.mjs — the size lint for the plan's queue files
// (spec 209, chunk 209.4, closes A6). Zero dependencies.
//
//   node scripts/check-plan-size.mjs                # lint the live tree
//   node scripts/check-plan-size.mjs --root <dir>   # lint another tree (tests)
//
// Each file in BUDGETS (scripts/plan-prune.mjs, the one budget map) may hold
// at most its budget in lines. A file over it fails, and the message names
// the file, its line count, its budget and says to run /consolidate (whose
// scripted prune moves the finished rows out). plan/ARCHIVE.md and
// plan/ARCHIVE-queues.md are exempt by name: neither is in BUDGETS, and
// EXEMPT pins it. plan/notes.md is not here either: it has NOTES_CAP, which
// the prune enforces.
//
// Exit codes: 0 within budget; 1 over budget (one finding per line on stderr).

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { BUDGETS } from './plan-prune.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Files that never carry a size budget. */
export const EXEMPT = ['plan/ARCHIVE.md', 'plan/ARCHIVE-queues.md']

/** Lines in a text, as `wc -l` counts them (a last line with no `\n` still counts). */
export function lineCount(text) {
  if (text === '') return 0
  const n = text.split('\n').length
  return text.endsWith('\n') ? n - 1 : n
}

/**
 * Check a tree. Returns { counts: [{ file, lines, budget }], findings }.
 * A budgeted file missing from the tree counts as 0 lines.
 */
export function checkSize(root = ROOT) {
  const counts = []
  const findings = []
  for (const [file, budget] of Object.entries(BUDGETS)) {
    if (EXEMPT.includes(file)) continue
    const p = path.join(root, file)
    const lines = fs.existsSync(p) ? lineCount(fs.readFileSync(p, 'utf8')) : 0
    counts.push({ file, lines, budget })
    if (lines > budget) findings.push(`${file}: ${lines} lines, over its budget of ${budget}: run /consolidate`)
  }
  return { counts, findings }
}

function main() {
  const args = process.argv.slice(2)
  const at = args.indexOf('--root')
  const root = at >= 0 && args[at + 1] ? path.resolve(args[at + 1]) : ROOT
  const { counts, findings } = checkSize(root)
  if (findings.length) {
    process.stderr.write(`${findings.join('\n')}\n`)
    process.exit(1)
  }
  process.stdout.write(`check-plan-size: ${counts.map((c) => `${path.basename(c.file)} ${c.lines}/${c.budget}`).join(', ')}, within budget\n`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main()
