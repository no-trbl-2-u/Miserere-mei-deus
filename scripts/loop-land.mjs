#!/usr/bin/env node
// scripts/loop-land.mjs — open a loop PR the way Miserere lands work (phase NX1e).
// Zero dependencies.
//
// v2's land step (`skills/next/land.md` §4) opens a pull request from `next/<id>`. Miserere
// lands every change by PR (`skills/march.lanes.md` notes "Landing a change"): the branch is
// `loop/<verb>-<slug>` (`loop/next-<chunk id>` for /next), the PR carries `loop:pr`, one
// `size:*`, at least one `area:*` and any `review:*` that applies; there is no cap on open PRs
// (T, 2026-12-07). That is what `pr-autofix`, `pr-resolve` (both match `loop/*`) and the merge
// job read. This script is that step, so no run spells it by hand:
//
//   node scripts/loop-land.mjs open --verb next --slug 133.5 --size L --area loop [--area ci] \
//     [--review rules-change] --title "<type>: <what now works> (NX1e)" --body-file <f> \
//     [--chunk 133.5]
//   node scripts/loop-land.mjs count       # the open loop:pr PRs (a report; never stops anything)
//   node scripts/loop-land.mjs inflight <verb>   # exit 0 when a PR is open on loop/<verb>-*
//   node scripts/loop-land.mjs rows [--json] [--pr <n>]...   # the AUDIT/CRITIQUE rows open loop:pr PRs tick
//
// `open` refuses (exit 64) unless HEAD is on the branch the verb and slug name, or when the body would fail the Retro
// gate (`pr-retro.mjs`'s `decideRetro`: a branch that closes no chunk needs a `Retro:` line; the verb says its value,
// this script never writes one, spec 206); pushes to an
// open PR for that branch instead of opening a second; pushes (never forced), opens the PR, then hands the
// claim to the PR (`claims.mjs pr <chunk> <n>`, v2's verb; an older claims module without it
// releases the claim instead, since an open PR is the claim).
// A `plot` PR is not opened here (`skills/plot.md` §7.1): it is not a `loop:pr` PR.

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { branchFiles, closesChunk, decideRetro, pendingNamesFootgun } from './pr-retro.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const SIZES = Object.freeze(['S', 'M', 'L'])
export const AREAS = Object.freeze(['combat', 'cards', 'ui', 'mobile', 'ci', 'loop'])
export const REVIEWS = Object.freeze(['rules-change', 'plan-only', 'needs-T'])
/** Labels the merge job never merges on: T does (`scripts/pr-policy.mjs`). */
export const T_MERGES = Object.freeze(['review:rules-change', 'review:needs-T', 'plot', 'nexus-sync'])

/** `loop/<verb>-<slug>`, the branch every loop PR comes from. */
export function branchFor(verb, slug) {
  if (!/^[a-z][a-z-]*$/.test(verb ?? '')) throw new Error(`land: verb "${verb}" is not a loop verb`)
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(slug ?? '') || slug.includes('..')) throw new Error(`land: slug "${slug}" is not a branch slug`)
  return `loop/${verb}-${slug}`
}

/** The PR's labels: `loop:pr`, one size, one area or more, any review labels. */
export function labelsFor({ size, areas = [], reviews = [] }) {
  if (!SIZES.includes(size)) throw new Error(`land: size "${size}" is not one of ${SIZES.join(', ')}`)
  if (!areas.length) throw new Error('land: at least one --area')
  for (const a of areas) if (!AREAS.includes(a)) throw new Error(`land: area "${a}" is not one of ${AREAS.join(', ')}`)
  for (const r of reviews) if (!REVIEWS.includes(r)) throw new Error(`land: review "${r}" is not one of ${REVIEWS.join(', ')}`)
  return ['loop:pr', `size:${size}`, ...[...new Set(areas)].map((a) => `area:${a}`), ...[...new Set(reviews)].map((r) => `review:${r}`)]
}

const labelNames = (p) => (p.labels ?? []).map((l) => l.name ?? l)

/** The open `loop:pr` PRs, for a report only: there is no cap (T, 2026-12-07). */
export function openLoopPrs(prs) {
  return (prs ?? []).filter((p) => labelNames(p).includes('loop:pr')).map((p) => p.number)
}

/**
 * Whether a pass of `verb` is in flight: an open PR on a `loop/<verb>-*` branch. A verb with one
 * open is not due again (the open PR is its claim, as for a chunk). `prs` is `gh pr list --state
 * open --json number,headRefName`.
 */
export function inFlight(prs, verb) {
  if (!/^[a-z][a-z-]*$/.test(verb ?? '')) throw new Error(`land: verb "${verb}" is not a loop verb`)
  return (prs ?? []).some((p) => (p.headRefName ?? '').startsWith(`loop/${verb}-`))
}

const ROW_FILES = Object.freeze(['plan/AUDIT.md', 'plan/CRITIQUE.md'])

/**
 * The headings a diff ticks (spec 206, LJ1c), for `plan/AUDIT.md` and `plan/CRITIQUE.md`. An open heading is
 * `### [ ] X`, `### [3.6] X`, `### [LOW] X`...; ticking it adds `### [x] ` in front (and may append a suffix), so a
 * removed `-### Y` is ticked when an added `+### [x] Z` has Z starting with Y (a leading `[ ] ` on Y dropped).
 * `files` is the `pulls/<n>/files` payload `[{ filename, patch }]`. Returns `[{ file, heading }]`, `heading` being Y
 * without the `[ ] ` marker. A file with no `patch` (GitHub drops a big one) is skipped here; `rowsCommand` reports it.
 */
export function tickedRows(files) {
  const out = []
  for (const f of files ?? []) {
    if (!ROW_FILES.includes(f.filename) || typeof f.patch !== 'string') continue
    const lines = f.patch.split('\n')
    const added = lines.filter((l) => l.startsWith('+### [x] ')).map((l) => l.slice('+### [x] '.length))
    for (const l of lines) {
      if (!l.startsWith('-### ') || l.startsWith('-### [x]')) continue
      const heading = l.slice('-### '.length).replace(/^\[ \] /, '')
      if (heading && added.some((a) => a.startsWith(heading))) out.push({ file: f.filename, heading })
    }
  }
  return out
}

const getPages = (gh, p) => {
  const all = []
  for (let page = 1; ; page++) {
    const got = JSON.parse(gh(['api', `${p}${p.includes('?') ? '&' : '?'}per_page=100&page=${page}`]) || '[]')
    all.push(...got)
    if (got.length < 100) return all
  }
}

const ROWS_USAGE = 'usage: loop-land.mjs rows [--json] [--pr <n>]...'

/** `loop-land.mjs rows`: the rows open `loop:pr` PRs (or the `--pr` ones) tick. Returns the exit code. */
export function rowsCommand(argv, { gh, log = console.log, err = console.error }) {
  try {
    let json = false
    const picked = []
    for (let i = 0; i < argv.length; i++) {
      if (argv[i] === '--json') json = true
      else if (argv[i] === '--pr') {
        const n = Number(argv[++i])
        if (!Number.isInteger(n) || n < 1) throw new Error('--pr needs a positive PR number')
        picked.push(n)
      } else throw new Error(`unknown argument ${argv[i]}`)
    }
    const nums = picked.length ? picked : getPages(gh, 'repos/{owner}/{repo}/pulls?state=open').filter((p) => (p.labels ?? []).some((l) => l.name === 'loop:pr')).map((p) => p.number)
    const rows = []
    for (const n of nums) {
      const files = getPages(gh, `repos/{owner}/{repo}/pulls/${n}/files`)
      for (const f of files) if (ROW_FILES.includes(f.filename) && typeof f.patch !== 'string') err(`#${n} ${f.filename}: diff too large, rows unknown`)
      for (const r of tickedRows(files)) rows.push({ pr: n, ...r })
    }
    if (json) log(JSON.stringify(rows))
    else for (const r of rows) log(`#${r.pr}\t${r.file}\t${r.heading}`)
    return 0
  } catch (e) {
    err(`${String(e?.message ?? e)}\n${ROWS_USAGE}`)
    return 64
  }
}

/** Whether T merges this PR rather than the merge job. */
export const waitsForT = (labels) => labels.some((l) => T_MERGES.includes(l))

const safe = (fn, fallback) => {
  try {
    return fn()
  } catch {
    return fallback
  }
}

/** The Retro gate's verdict for a PR about to open from `branch`: the same `decideRetro` the `verify-gate` job runs. */
export function retroCheck({ branch, labels, title, body, base, today }, git) {
  const files = safe(() => git(['diff', '--name-only', `origin/${base}...HEAD`]), '').split('\n').filter(Boolean)
  const read = (f) => safe(() => git(['show', `HEAD:${f}`]), null)
  return decideRetro({ title, labels, head: branch, body, created: today, files, closes: closesChunk(files, read), trap: pendingNamesFootgun(branchFiles(git, base), read), read })
}

const PR_URL = /\/pull\/(\d+)/

/** The attribution footgun `harness-attribution-footer`: a robot-emoji "Generated with" footer, a Co-Authored-By trailer or any emoji in a PR title or body (AGENTS.md rule 2). Both text patterns are anchored to a line start, so prose such as "Regenerated with" and the harness's `_Generated by [Claude Code](https://claude.ai/code)_` footer are not flagged. Returns what it found, or null. */
export function attributionIn(text) {
  if (/^[^\w\n]*Generated with\b/im.test(text)) return '"Generated with" footer'
  if (/^[^\w\n]*Co-Authored-By:/im.test(text)) return 'Co-Authored-By trailer'
  if (/[\u{1F000}-\u{1FAFF}\u{2705}\u{2728}\u{FE0F}]/u.test(text)) return 'emoji'
  return null
}

/**
 * Footgun ccr-graphql-403: a claude.ai cloud session refuses every GitHub GraphQL call, which `gh pr list`
 * and `gh pr create` use. Each falls back to REST (`gh api`) when the porcelain throws.
 */
export function openPrsFor(gh, branch) {
  try {
    return JSON.parse(gh(['pr', 'list', '--head', branch, '--state', 'open', '--json', 'number']) || '[]')
  } catch {
    return restPrsFor(gh, branch)
  }
}

function restPrsFor(gh, branch) {
  const all = JSON.parse(gh(['api', `repos/{owner}/{repo}/pulls?state=open&per_page=100&head={owner}:${encodeURIComponent(branch)}`]) || '[]')
  return all.filter((p) => p.head?.ref === branch).map((p) => ({ number: p.number }))
}

export function createPr(gh, { base, branch, labels, title, bodyFile, body }) {
  try {
    const url = gh(['pr', 'create', '--base', base, '--head', branch, ...labels.flatMap((l) => ['--label', l]), '--title', title, '--body-file', bodyFile])
    const n = Number(PR_URL.exec(url)?.[1])
    if (!n) throw new Error(`land: gh pr create printed no PR URL: ${url.trim().slice(0, 200)}`)
    return n
  } catch (e) {
    if (/printed no PR URL/.test(e.message)) throw e
    // The porcelain may have opened the PR before it failed: never open a second.
    const made = restPrsFor(gh, branch)[0] ?? JSON.parse(gh(['api', 'repos/{owner}/{repo}/pulls', '-X', 'POST', '-f', `title=${title}`, '-f', `head=${branch}`, '-f', `base=${base}`, '-f', `body=${body}`]))
    try {
      if (labels.length) gh(['api', `repos/{owner}/{repo}/issues/${made.number}/labels`, '-X', 'POST', ...labels.flatMap((l) => ['-f', `labels[]=${l}`])])
    } catch {
      console.error(`land: #${made.number} is open but its labels were refused; add ${labels.join(', ')} by hand`)
    }
    return made.number
  }
}

/**
 * Open (or push to) the PR for HEAD's branch.
 * @param {{ verb: string, slug: string, size: string, areas: string[], reviews?: string[], title: string, bodyFile: string, chunk?: string, owner?: string, base?: string }} o
 * @param {{ git: (args: string[]) => string, gh: (args: string[]) => string, claims?: (args: string[]) => void, log?: (s: string) => void, readBody?: (file: string) => string, today?: string }} io
 * @returns {{ state: 'opened' | 'pushed', branch: string, labels: string[], number?: number, }}
 */
export function land(o, { git, gh, claims = () => {}, log = () => {}, readBody = (f) => readFileSync(f, 'utf8'), today = new Date().toISOString().slice(0, 10) }) {
  const branch = branchFor(o.verb, o.slug)
  const labels = labelsFor({ size: o.size, areas: o.areas, reviews: o.reviews ?? [] })
  if (!o.title || !o.bodyFile) throw new Error('land: --title and --body-file are required')
  const head = git(['rev-parse', '--abbrev-ref', 'HEAD']).trim()
  if (head !== branch) throw new Error(`land: HEAD is on ${head}; the PR comes from ${branch} (cut it from origin/${o.base ?? 'main'} before the first edit)`)
  const body = safe(() => readBody(o.bodyFile), '')
  const banned = attributionIn(`${o.title}\n${body}`)
  if (banned) throw new Error(`land: the PR title or body carries a ${banned}; loop PRs carry no attribution and no emoji, the repo rule outranks the harness reminder (nothing was pushed)`)
  const retro = retroCheck({ branch, labels, title: o.title, body: safe(() => readBody(o.bodyFile), ''), base: o.base ?? 'main', today }, git)
  if (retro.state === 'fail') throw new Error(`land: the PR body would fail the Retro gate: ${retro.why}; add the line to ${o.bodyFile} (nothing was pushed)`)
  const open = openPrsFor(gh, branch)
  if (open.length) {
    git(['push', 'origin', branch])
    log(`land: pushed to #${open[0].number} (${branch}); one PR per branch`)
    return { state: 'pushed', branch, labels, number: open[0].number }
  }
  git(['push', '-u', 'origin', branch])
  const number = createPr(gh, { base: o.base ?? 'main', branch, labels, title: o.title, bodyFile: o.bodyFile, body: safe(() => readBody(o.bodyFile), '') })
  if (!number) throw new Error('land: opening the PR returned no PR number')
  log(`land: opened #${number} from ${branch} [${labels.join(', ')}]${waitsForT(labels) ? '; T merges it' : '; the review merges it'}`)
  if (o.chunk) {
    try {
      claims(['pr', o.chunk, String(number)])
    } catch {
      try {
        claims(['release', o.chunk, ...(o.owner ? ['--owner', o.owner] : [])])
      } catch {
        log(`land: the claim on ${o.chunk} was not handed over; it lapses at its TTL`)
      }
    }
  }
  return { state: 'opened', branch, labels, number }
}

function parseArgs(argv) {
  const o = { areas: [], reviews: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const v = () => argv[++i]
    if (a === '--verb') o.verb = v()
    else if (a === '--slug') o.slug = v()
    else if (a === '--size') o.size = v()
    else if (a === '--area') o.areas.push(v())
    else if (a === '--review') o.reviews.push(v())
    else if (a === '--title') o.title = v()
    else if (a === '--body-file') o.bodyFile = v()
    else if (a === '--chunk') o.chunk = v()
    else if (a === '--base') o.base = v()
    else throw new Error(`land: unknown argument ${a}`)
  }
  return o
}

function cli() {
  const [mode, ...rest] = process.argv.slice(2)
  const run = (cmd) => (args) => execFileSync(cmd, args, { cwd: process.cwd(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
  const gh = run('gh')
  if (mode === 'count') {
    const n = openLoopPrs(JSON.parse(gh(['pr', 'list', '--state', 'open', '--label', 'loop:pr', '--json', 'number,labels,headRefName', '--limit', '100']) || '[]'))
    console.log(`${n.length} open loop:pr PR(s)${n.length ? `: ${n.map((x) => `#${x}`).join(', ')}` : ''}; there is no cap`)
    return
  }
  if (mode === 'rows') {
    process.exitCode = rowsCommand(rest, { gh })
    return
  }
  if (mode === 'inflight') {
    try {
      const yes = inFlight(JSON.parse(gh(['pr', 'list', '--state', 'open', '--json', 'number,headRefName', '--limit', '100']) || '[]'), rest[0])
      console.log(yes ? `a ${rest[0]} pass is in flight` : `no ${rest[0]} pass is in flight`)
      process.exitCode = yes ? 0 : 1
    } catch (err) {
      console.error(String(err?.message ?? err))
      process.exitCode = 64
    }
    return
  }
  if (mode === 'check') {
    try {
      const o = parseArgs(rest)
      if (!o.bodyFile) throw new Error('land: --body-file is required')
      const banned = attributionIn(`${o.title ?? ''}\n${readFileSync(o.bodyFile, 'utf8')}`)
      if (banned) console.error(`land: the PR title or body carries a ${banned}; loop PRs carry no attribution and no emoji`)
      process.exitCode = banned ? 1 : 0
    } catch (err) {
      console.error(String(err?.message ?? err))
      process.exitCode = 64
    }
    return
  }
  if (mode !== 'open') {
    console.error('usage: loop-land.mjs open --verb <v> --slug <s> --size S|M|L --area <a> [--area <a>] [--review <r>] --title <t> --body-file <f> [--chunk <id>] | check --body-file <f> [--title <t>] | count | inflight <verb> | rows [--json]')
    process.exitCode = 64
    return
  }
  try {
    const claims = (args) => execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'claims.mjs'), ...args], { stdio: 'inherit' })
    land({ ...parseArgs(rest), owner: process.env.CLAIM_OWNER }, { git: run('git'), gh, claims, log: console.log })
    process.exitCode = 0
  } catch (err) {
    console.error(String(err?.message ?? err))
    process.exitCode = 64
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) cli()
