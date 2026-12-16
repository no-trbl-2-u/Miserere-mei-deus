#!/usr/bin/env node
// scripts/check-lessons.mjs — lint for plan/reflexes.md and plan/NEEDS_T.md.
// Zero dependencies.
//
//   node scripts/check-lessons.mjs                          # lint plan/reflexes.md, plan/NEEDS_T.md
//   node scripts/check-lessons.mjs <reflexes> [<needs-t>]   # lint other paths (tests, hooks)
//
// What a Retro learns is a line of identity/footguns.md, which settle writes
// and lints (scripts/plan/footguns.mjs); the counted lessons list retired
// into it (spec 207, D212). What is left here:
//   - plan/reflexes.md is at most 50 lines;
//   - plan/NEEDS_T.md, T's own moves (D94), one line per row in its format,
//     at most 500 bytes, slugs unique and never also a footgun's slug.
// Run by the root `npm test` (scripts/check-lessons.test.mjs), by
// .claude/hooks/guard.mjs post-write whenever either file is written, and
// by .githooks/pre-commit when either is staged. The merge driver
// (scripts/lessons-merge.mjs) imports the cap, the row regex and rowMask
// from here, so the two cannot disagree on a valid row.
//
// Exit codes: 0 clean; 1 findings (one per line on stderr).

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const MAX_BYTES = 500
export const MAX_REFLEX_LINES = 50

export const NEEDS_T = /^- \*\*([a-z0-9]+(?:-[a-z0-9]+)*)\*\* · (.+) · blocks: (.+) · workaround: (.+) · seen (\d+)× · last (\d{4}-\d{2}-\d{2})$/
const FOOTGUN_SLUG = /^- \*\*([a-z0-9]+(?:-[a-z0-9]+)*)\*\* · /

/**
 * Which lines of a NEEDS_T file are rows: a `- ` bullet under `## Open`.
 * Pure; shared with the merge driver (scripts/lessons-merge.mjs) so both
 * agree on what a row is.
 * @param {string[]} lines
 * @returns {Array<'row' | null>}
 */
export function rowMask(lines) {
  let inRows = false
  return lines.map((line) => {
    if (/^## /.test(line)) {
      inRows = /^## Open\s*$/.test(line)
      return null
    }
    return inRows && line.startsWith('- ') ? 'row' : null
  })
}

/**
 * The slugs of a footgun list's lines. Pure.
 * @param {string} text identity/footguns.md
 * @returns {string[]}
 */
export function footgunSlugs(text) {
  return text.split('\n').flatMap((line) => FOOTGUN_SLUG.exec(line)?.[1] ?? [])
}

/**
 * Lint the text of plan/NEEDS_T.md, the list of T's own moves. Pure.
 * @param {string} text
 * @param {string[]} [footguns] the slugs of identity/footguns.md
 * @returns {{ findings: string[], items: number }}
 */
export function lintNeedsT(text, footguns = []) {
  const findings = []
  const slugs = new Map()
  const traps = new Set(footguns)
  let items = 0
  const lines = text.split('\n')
  rowMask(lines).forEach((kind, i) => {
    if (kind !== 'row') return
    const n = i + 1
    const line = lines[i]
    items += 1
    const bytes = Buffer.byteLength(line, 'utf8')
    if (bytes > MAX_BYTES) findings.push(`line ${n}: ${bytes} bytes (max ${MAX_BYTES})`)
    const m = NEEDS_T.exec(line)
    if (!m) {
      findings.push(`line ${n}: does not match '- **slug** · what T does · blocks: … · workaround: … · seen N× · last YYYY-MM-DD'`)
      return
    }
    const [, slug, , , , seen] = m
    if (Number(seen) < 1) findings.push(`line ${n}: seen must be at least 1×`)
    if (slugs.has(slug)) findings.push(`line ${n}: duplicate slug '${slug}' (first on line ${slugs.get(slug)})`)
    else slugs.set(slug, n)
    if (traps.has(slug)) findings.push(`line ${n}: '${slug}' is also a footgun: T's move lives here only`)
  })
  return { findings, items }
}

/**
 * Lint the reflexes file's size. Pure.
 * @param {string} text
 * @returns {string[]}
 */
export function lintReflexes(text) {
  const lines = text.replace(/\n$/, '').split('\n').length
  return lines > MAX_REFLEX_LINES ? [`reflexes.md: ${lines} lines (max ${MAX_REFLEX_LINES})`] : []
}

function main() {
  const [reflexesArg, needsTArg] = process.argv.slice(2)
  const reflexesPath = path.resolve(reflexesArg || path.join(ROOT, 'plan', 'reflexes.md'))
  const needsTPath = path.resolve(needsTArg || path.join(ROOT, 'plan', 'NEEDS_T.md'))
  const footgunsPath = path.join(ROOT, 'identity', 'footguns.md')
  const out = []
  if (fs.existsSync(reflexesPath)) out.push(...lintReflexes(fs.readFileSync(reflexesPath, 'utf8')))
  let items = 0
  if (fs.existsSync(needsTPath)) {
    const traps = fs.existsSync(footgunsPath) ? footgunSlugs(fs.readFileSync(footgunsPath, 'utf8')) : []
    const r = lintNeedsT(fs.readFileSync(needsTPath, 'utf8'), traps)
    items = r.items
    out.push(...r.findings.map((f) => `${path.relative(ROOT, needsTPath)}: ${f}`))
  }
  if (out.length) {
    process.stderr.write(`${out.join('\n')}\n`)
    process.exit(1)
  }
  process.stdout.write(`check-lessons: reflexes in budget, ${items} needs-T item(s), format clean\n`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main()
