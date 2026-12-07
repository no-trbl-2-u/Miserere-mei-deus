#!/usr/bin/env node
// scripts/plan/retro-report.mjs: how the Retro went on each chunk close, counted from git (spec 203, RT1d).
//
// Settle deletes a pending file, so a close's `retro:` lives only in the history before that deletion. This walks the commits of
// a ref since a date, reads every `plan/pending/*.md` they added (as its last commit left it) and counts the chunk closes by outcome: clean, a lesson,
// a footgun, a needs-t, or no `retro:` at all. It also prints the settled close lines `plan/ARCHIVE.md` gained and the
// `lessons: retro` commits in the window, the two numbers the AUDIT row "Closing ticks skip the Retro" started from.
//
//   node scripts/plan/retro-report.mjs --since 2026-11-06 [--ref origin/main] [--root <repo>]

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

const git = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })

/** Everything the report counts, read from `ref` since `since` (YYYY-MM-DD) in the repo at `root`. */
export function retroReport({ root, since, ref = 'origin/main' }) {
  const log = git(root, ['log', ref, `--since=${since}`, '--diff-filter=A', '--name-only', '--format=%x00%H', '--', 'plan/pending/'])
  const texts = []
  const seen = new Set()
  for (const block of log.split('\0').slice(1)) {
    const files = block.split('\n').filter(Boolean).slice(1)
    for (const f of files) {
      if (!/^plan\/pending\/[^/]+\.md$/.test(f) || f.endsWith('/README.md')) continue
      // A `retro:` line may arrive in a later commit than the one that added the close, so read the file as its last
      // touching commit left it; when that commit is settle's deletion, as the commit before it had it.
      const last = git(root, ['log', ref, '-1', '--format=%H', '--', f]).trim()
      if (!last || seen.has(`${last}:${f}`)) continue
      seen.add(`${last}:${f}`)
      try {
        texts.push(git(root, ['show', `${last}:${f}`]))
      } catch {
        try {
          texts.push(git(root, ['show', `${last}^:${f}`]))
        } catch {
          // a path the history cannot give back is not countable
        }
      }
    }
  }
  const archive = git(root, ['log', ref, `--since=${since}`, '-p', '--format=', '--', 'plan/ARCHIVE.md'])
  const settled = archive.split('\n').filter((l) => /^\+- \d{4}-\d\d-\d\d · \d{2,}\.\w+ /.test(l)).length
  const lessonsCommits = git(root, ['log', ref, `--since=${since}`, '--grep=^lessons: retro', '--format=%H']).split('\n').filter(Boolean).length
  return { since, ref, ...countRetros(texts), settled, lessonsCommits }
}

export function describeReport(r) {
  return [
    `retro report: ${r.ref} since ${r.since}`,
    `settled close lines added to plan/ARCHIVE.md: ${r.settled}`,
    `lessons: retro commits: ${r.lessonsCommits}`,
    `pending closes added to plan/pending/: ${r.closes}`,
    `  retro: clean: ${r.clean}`,
    `  retro: lesson:<slug>: ${r.lesson}`,
    `  retro: footgun: ${r.footgun}`,
    `  retro: needs-t:<slug>: ${r.needsT}`,
    `  no retro: line: ${r.none}`,
  ].join('\n')
}

function main() {
  const arg = (name) => {
    const i = process.argv.indexOf(name)
    return i > 0 ? process.argv[i + 1] : undefined
  }
  const since = arg('--since')
  if (!/^\d{4}-\d\d-\d\d$/.test(since ?? '')) {
    console.error('usage: retro-report.mjs --since YYYY-MM-DD [--ref origin/main] [--root <repo>]')
    process.exit(2)
  }
  const root = arg('--root') ?? execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
  console.log(describeReport(retroReport({ root, since, ref: arg('--ref') ?? 'origin/main' })))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
