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
import fs from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { retroTokens } from './retro-local.mjs'
import { retroLine } from '../pr-retro.mjs'

// <!-- miserere:local: A6, spec 207; A6, spec 208 (docs/nexus-deviations.md) --> the report also lists a `clean` that a fix round followed.
/** A fix round is a commit on the pull request whose subject starts with one of these: what /fix-ci and /review-fix write. */
export const FIX_ROUND_PREFIXES = ['fix(ci)', 'fix(review)']

/** True when a commit subject is a fix round's. */
export const isFixRound = (subject) => FIX_ROUND_PREFIXES.some((p) => subject.startsWith(p))

/**
 * The `clean` closes and PR body lines a fix round followed. Each entry is one pull request (or, with no PR found, one close),
 * deduplicated by its key; `lookup.subjectsOf(pr)` gives the PR's commit subjects, `lookup.prOf(sha)` the PR a commit landed by.
 *
 * @param {{ id: string, sha: string, tokens: string[]|null }[]} closes
 * @param {{ number?: number, merged_at?: string|null, body?: string|null }[]|null} prs merged PRs, as fetched
 * @param {string} since YYYY-MM-DD
 * @param {{ prOf: (sha: string) => number|null, subjectsOf: (pr: number) => string[]|null }|null} lookup null: not measurable
 * @returns {{ n: number, items: { name: string, subjects: string[] }[] }|null} null with no lookup
 */
export function cleanThenFix(closes, prs, since, lookup) {
  if (!lookup) return null
  const seen = new Map()
  const unmeasured = new Set()
  const bodyTokens = (body) => {
    const value = retroLine(body)
    return value === null ? null : retroTokens(value.toLowerCase())
  }
  const consider = (name, pr) => {
    const key = pr ? `#${pr}` : name
    if (seen.has(key) || unmeasured.has(key)) return
    const subjects = pr ? lookup.subjectsOf(pr) : null
    if (pr && subjects === null) {
      unmeasured.add(key)
      return
    }
    const fixes = (subjects ?? []).filter(isFixRound)
    if (fixes.length) seen.set(key, { name: pr && !name.includes(`#${pr}`) ? `${name} (#${pr})` : name, subjects: fixes })
  }
  for (const c of closes) {
    if (!c.tokens?.includes('clean')) continue
    const pr = lookup.prOf(c.sha)
    // A close the PR's own body later rewrote to another outcome is not a clean close.
    const body = pr ? prs?.find((p) => p?.number === pr)?.body : undefined
    const tokens = body === undefined ? null : bodyTokens(body)
    if (tokens && !tokens.includes('clean')) continue
    consider(c.id, pr)
  }
  for (const pr of prs ?? []) {
    if (!pr?.number || !pr.merged_at || pr.merged_at.slice(0, 10) < since) continue
    if (bodyTokens(pr.body)?.includes('clean')) consider(`PR #${pr.number}`, pr.number)
  }
  const items = [...seen.values()]
  return { n: items.length, items, unmeasured: unmeasured.size }
}

/** The real lookup: `gh` for a commit's pull request and a pull request's commit subjects; null (with a warning) when `gh` fails. */
export function ghLookup(root) {
  let warned = false
  const gh = (args) => {
    try {
      return execFileSync('gh', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
    } catch {
      if (!warned) console.error('retro report: gh failed, so "clean, then a fix round" is not measured')
      warned = true
      return null
    }
  }
  return {
    prOf: (sha) => {
      const out = gh(['api', `repos/{owner}/{repo}/commits/${sha}/pulls`, '--jq', '.[0].number'])
      return /^\d+$/.test(out?.trim() ?? '') ? Number(out.trim()) : null
    },
    subjectsOf: (pr) => {
      const out = gh(['api', '--paginate', `repos/{owner}/{repo}/pulls/${pr}/commits`, '--jq', '.[].commit.message | split("\n")[0]'])
      return out === null ? null : out.split('\n').filter(Boolean)
    },
    // Each commit's whole message, as one JSON string per line (a message has newlines); null when gh fails.
    messagesOf: (pr) => {
      const out = gh(['api', '--paginate', `repos/{owner}/{repo}/pulls/${pr}/commits`, '--jq', '.[].commit.message | tojson'])
      return out === null ? null : out.split('\n').filter(Boolean).map((l) => JSON.parse(l))
    },
  }
}

/** One `NEEDS_T: <slug> · <trap> → <rule>` line (spec 208, A6): a lowercase-kebab slug; any other shape is ignored. */
const NEEDS_T_LINE = /^[ \t>*-]*NEEDS_T:[ \t]+([a-z0-9]+(?:-[a-z0-9]+)*)[ \t]+·[ \t]+(.+?)[ \t]+→[ \t]+(.+?)[ \t]*$/gm

/** The `NEEDS_T:` lines of a text, as { slug, trap, rule }. */
export function parseNeedsT(text) {
  return [...(text ?? '').matchAll(NEEDS_T_LINE)].map((m) => ({ slug: m[1], trap: m[2], rule: m[3] }))
}

/**
 * True when `slug` is a line of identity/footguns.md, a row of plan/NEEDS_T.md or a slug in a pending file under `root`.
 * With a `ref` the three are read from that commit, so a checkout behind it answers as the window does; without one, from the working tree.
 */
export function slugIsFiled(root, slug, ref = null) {
  const read = (f) => {
    try {
      return ref ? git(root, ['show', `${ref}:${f}`]) : fs.readFileSync(join(root, f), 'utf8')
    } catch {
      return ''
    }
  }
  const mark = new RegExp(`\\*\\*${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\*\\*`)
  if (mark.test(read('identity/footguns.md')) || mark.test(read('plan/NEEDS_T.md'))) return true
  let names = []
  try {
    names = (ref ? git(root, ['ls-tree', '--name-only', `${ref}:plan/pending/`]).split('\n') : fs.readdirSync(join(root, 'plan/pending'))).filter((n) => n.endsWith('.md') && n !== 'README.md')
  } catch {
    // no pending directory
  }
  return names.some((n) => mark.test(read(`plan/pending/${n}`)) || new RegExp(`^footguns:.*(?<![\\w-])${slug}(?![\\w-])`, 'm').test(read(`plan/pending/${n}`)))
}

/**
 * The `NEEDS_T:` lines of the window's merged PRs: each PR's body and each of its commit messages. Read-only; it files nothing.
 *
 * @param {{ number?: number, merged_at?: string|null, body?: string|null }[]|null} prs
 * @param {string} since YYYY-MM-DD
 * @param {{ messagesOf?: (pr: number) => string[]|null }|null} lookup null: only the bodies are read
 * @param {string} root the repo whose footgun ladder, NEEDS_T rows and pending files say what is filed
 * @param {string|null} [ref] read them from this commit instead of the working tree
 * @returns {{ n: number, unfiled: number, items: { pr: number, slug: string, trap: string, rule: string, filed: boolean }[], unmeasured: number }|null}
 */
export function needsTLines(prs, since, lookup, root, ref = null) {
  if (!prs) return null
  const items = []
  let unmeasured = 0
  for (const pr of prs) {
    if (!pr?.number || !pr.merged_at || pr.merged_at.slice(0, 10) < since) continue
    const texts = [pr.body ?? '']
    if (lookup?.messagesOf) {
      const messages = lookup.messagesOf(pr.number)
      if (messages === null) unmeasured++
      else texts.push(...messages)
    }
    const seen = new Set()
    for (const text of texts) {
      for (const l of parseNeedsT(text)) {
        const key = `${l.slug}\0${l.trap}`
        if (seen.has(key)) continue
        seen.add(key)
        items.push({ pr: pr.number, ...l, filed: slugIsFiled(root, l.slug, ref) })
      }
    }
  }
  return { n: items.length, unfiled: items.filter((i) => !i.filed).length, items, unmeasured }
}
// <!-- /miserere:local -->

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
    const value = retroLine(pr.body)
    const tokens = value === null ? null : retroTokens(value.toLowerCase())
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
    const out = execFileSync('gh', ['api', '--paginate', 'repos/{owner}/{repo}/pulls?state=closed&per_page=100', '--jq', '.[] | {number, merged_at, body}'], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
    return out.split('\n').filter(Boolean).map((l) => JSON.parse(l))
  } catch {
    return null
  }
}

/** Everything the report counts, read from `ref` since `since` (YYYY-MM-DD) in the repo at `root`. */
export function retroReport({ root, since, ref = 'origin/main', prs = null, lookup = null }) {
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
  const closes = []
  for (const [f, sha] of newest) {
    try {
      const text = git(root, ['show', `${sha}:${f}`])
      texts.push(text)
      const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? ''
      const id = /^close:[ \t]*(\S+)/m.exec(fm)?.[1]
      const value = /^retro:[ \t]*(.*)$/m.exec(fm)?.[1]
      if (id) closes.push({ id, sha, tokens: value === undefined ? null : retroTokens(value) })
    } catch {
      // a file the commit added and a later path rename lost is not countable
    }
  }
  const archive = git(root, ['log', ref, '--full-history', `--since=${since}`, '-p', '--format=', '--', 'plan/ARCHIVE.md'])
  const settled = archive.split('\n').filter((l) => /^\+- \d{4}-\d\d-\d\d · \d{2,}\.\w+ /.test(l)).length
  return { since, ref, ...countRetros(texts), settled, prs: prs ? countPrRetros(prs, since) : null, fixRounds: cleanThenFix(closes, prs, since, lookup), needsTLines: needsTLines(prs, since, lookup, root, ref) }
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
    ...(r.fixRounds
      ? [`clean, then a fix round: ${r.fixRounds.n}${r.fixRounds.unmeasured ? ` (unmeasured for ${r.fixRounds.unmeasured} PR(s): gh could not read their commits)` : ''}`, ...r.fixRounds.items.map((i) => `  ${i.name}: ${i.subjects.join('; ')}`)]
      : ['clean, then a fix round: not measured (no gh, or --no-prs)']),
    ...(r.needsTLines
      ? [
          `NEEDS_T lines: ${r.needsTLines.n} (${r.needsTLines.unfiled} unfiled)${r.needsTLines.unmeasured ? ` (unmeasured for ${r.needsTLines.unmeasured} PR(s): gh could not read their commits)` : ''}`,
          ...r.needsTLines.items.map((i) => `  #${i.pr} ${i.filed ? 'filed' : 'unfiled'} ${i.slug} · ${i.trap} → ${i.rule}`),
        ]
      : ['NEEDS_T lines: not measured (no gh, or --no-prs)']),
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
    console.log(describeReport(retroReport({ root, since, ref: arg('--ref') ?? 'origin/main', prs, lookup: prs ? ghLookup(root) : null })))
  } catch (e) {
    if (e.code !== 'SHALLOW') throw e
    console.error(e.message)
    process.exit(2)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
