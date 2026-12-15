#!/usr/bin/env node
// scripts/plan/retro-report.mjs: how the Retro went on each chunk close, counted from git (spec 203, RT1d).
//
// Settle deletes a pending file, so a close's `retro:` lives only in the commit that added it. This walks the commits of
// a ref since a date, reads every `plan/pending/*.md` they added, as its newest version, and counts the chunk closes by outcome: clean, a lesson,
// a footgun, a needs-t, or no `retro:` at all. It also prints the settled close lines `plan/ARCHIVE.md` gained, and the
// `Retro:` body lines of the window's merged pull requests by outcome (via `gh`; skipped with a note when `gh` fails or
// `--no-prs` is given). Both git walks use `--full-history`, so a close added on a merged side branch that the merge
// resolved away is still seen. On a shallow clone that does not reach `--since` it exits 2, naming the fetch to run.
//
//   node scripts/plan/retro-report.mjs --since 2026-11-06 [--ref origin/main] [--root <repo>] [--no-prs]

import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { retroTokens } from './retro-local.mjs'

/**
 * The outcome buckets for a list of pending-file texts. A file with no `close:` is no chunk close and is left out. A
 * close with several tokens counts under each (a lesson and a footgun are both filed); `none` is a close with no `retro:`.
 *
 * @param {string[]} texts the pending files' text.
 * @returns {{ closes: number, clean: number, lesson: number, footgun: number, needsT: number, none: number }}
 */
export function countRetros(texts) {
  const out = { closes: 0, clean: 0, lesson: 0, footgun: 0, needsT: 0, none: 0 }
  for (const text of texts) {
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? ''
    if (!/^close:[ \t]*\S/m.test(fm)) continue
    out.closes++
    const value = /^retro:[ \t]*(.*)$/m.exec(fm)?.[1]
    const tokens = value === undefined ? null : retroTokens(value)
    if (!tokens) {
      out.none++
      continue
    }
    if (tokens.includes('clean')) out.clean++
    if (tokens.some((t) => t.startsWith('lesson:'))) out.lesson++
    if (tokens.includes('footgun')) out.footgun++
    if (tokens.some((t) => t.startsWith('needs-t:'))) out.needsT++
  }
  return out
}

/**
 * The outcome buckets for pull requests (as `gh api .../pulls` returns them): merged ones on or after `since`, by the
 * `Retro:` line of the body. A merged PR with no `Retro:` line counts under `none`.
 *
 * @param {{ merged_at?: string|null, body?: string|null }[]} prs
 * @param {string} since YYYY-MM-DD
 * @returns {{ merged: number, clean: number, lesson: number, footgun: number, needsT: number, none: number }}
 */
export function countPrRetros(prs, since) {
  const out = { merged: 0, clean: 0, lesson: 0, footgun: 0, needsT: 0, none: 0 }
  for (const pr of prs) {
    if (!pr?.merged_at || pr.merged_at.slice(0, 10) < since) continue
    out.merged++
    const value = /^Retro:[ \t]*(.*)$/m.exec(pr.body ?? '')?.[1]
    const tokens = value === undefined ? null : retroTokens(value.trim().toLowerCase())
    if (!tokens) {
      out.none++
      continue
    }
    if (tokens.includes('clean')) out.clean++
    if (tokens.some((t) => t.startsWith('lesson:'))) out.lesson++
    if (tokens.includes('footgun')) out.footgun++
    if (tokens.some((t) => t.startsWith('needs-t:'))) out.needsT++
  }
  return out
}

const git = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })

/** Throws (with the fetch to run) when `root` is a shallow clone whose oldest reachable commit is newer than `since`. */
export function assertHistoryReaches({ root, since, ref }) {
  if (git(root, ['rev-parse', '--is-shallow-repository']).trim() !== 'true') return
  const dates = git(root, ['log', ref, '--max-parents=0', '--format=%cs']).split('\n').filter(Boolean).sort()
  const oldest = dates[0]
  if (oldest !== undefined && oldest > since) {
    const err = new Error(`this clone is shallow and its history starts ${oldest}, after ${since}; run \`git fetch --unshallow\` (or \`git fetch --shallow-since=${since}\`) and retry`)
    err.code = 'SHALLOW'
    throw err
  }
}

/** The pull requests of the repo at `root` (closed ones), or null with no `gh` or when it fails. */
export function fetchPrs(root) {
  try {
    const out = execFileSync('gh', ['api', '--paginate', 'repos/{owner}/{repo}/pulls?state=closed&per_page=100', '--jq', '.[] | {merged_at, body}'], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
    return out.split('\n').filter(Boolean).map((l) => JSON.parse(l))
  } catch {
    return null
  }
}

/** Everything the report counts, read from `ref` since `since` (YYYY-MM-DD) in the repo at `root`. */
export function retroReport({ root, since, ref = 'origin/main', prs = null }) {
  assertHistoryReaches({ root, since, ref })
  const files = (filter) => {
    const log = git(root, ['log', ref, '--full-history', `--since=${since}`, `--diff-filter=${filter}`, '--name-only', '--format=%x00%H', '--', 'plan/pending/'])
    const out = []
    for (const block of log.split('\0').slice(1)) {
      const [sha, ...names] = block.split('\n').filter(Boolean)
      for (const f of names) if (/^plan\/pending\/[^/]+\.md$/.test(f) && !f.endsWith('/README.md')) out.push([sha, f])
    }
    return out
  }
  // A close counts once, as its newest version: a `retro:` line a later commit on the branch added still reads.
  const added = new Set(files('A').map(([, f]) => f))
  const newest = new Map()
  for (const [sha, f] of files('AM')) if (added.has(f) && !newest.has(f)) newest.set(f, sha)
  const texts = []
  for (const [f, sha] of newest) {
    try {
      texts.push(git(root, ['show', `${sha}:${f}`]))
    } catch {
      // a file the commit added and a later path rename lost is not countable
    }
  }
  const archive = git(root, ['log', ref, '--full-history', `--since=${since}`, '-p', '--format=', '--', 'plan/ARCHIVE.md'])
  const settled = archive.split('\n').filter((l) => /^\+- \d{4}-\d\d-\d\d · \d{2,}\.\w+ /.test(l)).length
  return { since, ref, ...countRetros(texts), settled, prs: prs ? countPrRetros(prs, since) : null }
}

export function describeReport(r) {
  return [
    `retro report: ${r.ref} since ${r.since}`,
    `settled close lines added to plan/ARCHIVE.md: ${r.settled}`,
    `pending closes added to plan/pending/: ${r.closes}`,
    `  retro: clean: ${r.clean}`,
    `  retro: lesson:<slug>: ${r.lesson}`,
    `  retro: footgun: ${r.footgun}`,
    `  retro: needs-t:<slug>: ${r.needsT}`,
    `  no retro: line: ${r.none}`,
    ...(r.prs
      ? [`merged pull requests with a Retro: line (since ${r.since}): ${r.prs.merged} merged`, `  clean: ${r.prs.clean}`, `  lesson: ${r.prs.lesson}`, `  footgun: ${r.prs.footgun}`, `  needs-t: ${r.prs.needsT}`, `  none: ${r.prs.none}`]
      : ['merged pull requests: skipped (--no-prs, or gh missing or failed)']),
  ].join('\n')
}

function main() {
  const arg = (name) => {
    const i = process.argv.indexOf(name)
    return i > 0 ? process.argv[i + 1] : undefined
  }
  const since = arg('--since')
  if (!/^\d{4}-\d\d-\d\d$/.test(since ?? '')) {
    console.error('usage: retro-report.mjs --since YYYY-MM-DD [--ref origin/main] [--root <repo>] [--no-prs]')
    process.exit(2)
  }
  const root = arg('--root') ?? execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
  try {
    const prs = process.argv.includes('--no-prs') ? null : fetchPrs(root)
    console.log(describeReport(retroReport({ root, since, ref: arg('--ref') ?? 'origin/main', prs })))
  } catch (e) {
    if (e.code !== 'SHALLOW') throw e
    console.error(e.message)
    process.exit(2)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
