#!/usr/bin/env node
// scripts/pr-retro.mjs: a same-repo PR that closes no chunk says how its Retro went (spec 203, RT1c).
//
// A chunk's pending close carries `retro:` and plan-check enforces it (scripts/plan/retro-local.mjs). The PRs that close
// no chunk (iterate, critique, plot) have no pending close to carry it, so their body carries a `Retro:` line
// with the same values (`clean`, or `footgun`, `needs-t:<slug>`; `lesson:<slug>` retired on LESSON_RETIRED_FROM, spec 207 RC1f). This step reads that line on every
// `loop:pr` and `plot` PR created on or after `retroFrom`, and on every same-repo PR (whatever its labels) created on or
// after `RETRO_ALL_FROM` (spec 207, A4); a PR that closes a chunk passes (plan-check holds its close to
// `retro:`), and so do a `nexus-sync` PR and one that only adds telemetry. A PR counts as closing a chunk when it adds a
// pending close dated on or after `retroFrom` (plan-check requires its `retro:`) or one that already carries `retro:`
// whatever its date; a backdated close with no `retro:` is held to nothing, so the PR's own line stands in for it.
// A `lesson:<slug>` (before it retired) or `needs-t:<slug>` in the body must name a row that exists on the PR head (or the
// working tree for `--body-file`), as it must in a close. From LESSON_RETIRED_FROM a body that says `footgun` must come
// with a pending file in the same PR that names one (a `footguns:` sighting or a `## Footguns` line).
//
//   node scripts/pr-retro.mjs --pr <n> [--head <sha>]      # the pr-review.yml step
//   node scripts/pr-retro.mjs --body-file <path>           # check a body before opening the PR
//   node scripts/pr-retro.mjs --dry-run [--count 20]       # which of the last merged PRs would have failed
//
// The decision (`decideRetro`) is pure; only `main` reads git and GitHub.

import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { LESSON_RETIRED_FROM, RETRO_ALL_FROM, RETRO_FROM, retroError, retroTokens, slugErrors } from './plan/retro-local.mjs'
import { SYNC_HEAD, SYNC_LABEL, SYNC_TITLE } from './pr-policy.mjs'

/** The first `Retro:` line of a PR body, its value trimmed, or null. */
export function retroLine(body) {
  const m = /^[ \t]*(?:[-*][ \t]+)?\**Retro:\**[ \t]*(.*?)[ \t]*$/im.exec(String(body ?? '').replace(/\r\n/g, '\n'))
  return m ? m[1].replace(/[`*]/g, '').trim() : null
}

const isPendingClose = (path) => /^plan\/pending\/[^/]+\.md$/.test(path) && !/\/README\.md$/.test(path)

/** Whether a pending file's text names a footgun: a `footguns:` sighting (not `none`) or a `## Footguns` line. */
export function namesFootgun(text) {
  const t = String(text ?? '').replace(/\r\n/g, '\n')
  const fm = /^---\n([\s\S]*?)\n---/.exec(t)?.[1] ?? ''
  if (/^footguns:[ \t]*(?!none\b)[a-z0-9]/im.test(fm)) return true
  return /^## Footguns[ \t]*\n(?:(?!## )[^\n]*\n)*?- \*\*[a-z0-9-]+\*\* · /m.test(t.replace(/\n?$/, '\n'))
}

/**
 * The paths this branch adds or changes: against `origin/<base>` (when it exists), staged and untracked. `git(args)`
 * returns the command's stdout and throws on failure. With no `origin/<base>` only the staged and untracked files count.
 */
export function branchFiles(git, base = 'main') {
  const lines = (args) => {
    try {
      return git(args).split('\n').filter(Boolean)
    } catch {
      return []
    }
  }
  return [...new Set([...lines(['diff', '--name-only', '--diff-filter=AM', `origin/${base}...HEAD`]), ...lines(['diff', '--cached', '--name-only']), ...lines(['ls-files', '--others', '--exclude-standard'])])]
}

/** Whether any pending file among `files` names a footgun, given `read(path)` for its text. */
export function pendingNamesFootgun(files, read) {
  return files.filter(isPendingClose).some((f) => namesFootgun(read(f)))
}

/**
 * Whether a PR must carry a `Retro:` line, and whether it does.
 *
 * @param {{ title?: string, labels?: string[], head?: string, body?: string, created?: string, files: string[], closes?: boolean, trap?: boolean, read?: (path: string) => string | null }} pr
 *   `created` is the day the PR was opened (YYYY-MM-DD); `files` its changed paths; `closes` whether one of its pending
 *   files closes a chunk (main reads them at the head); `read` gives a repo file's text at the head, so a body's
 *   `lesson:` and `needs-t:` slugs are checked against it (left out, only the grammar is checked); `trap` whether one of
 *   its pending files names a footgun (a body saying `footgun` needs it from LESSON_RETIRED_FROM).
 * @returns {{ state: 'pass'|'fail'|'exempt', why: string }}
 */
export function decideRetro(pr) {
  const labels = pr.labels ?? []
  const title = pr.title ?? ''
  const plot = labels.includes('plot') || /^plot\b/i.test(title)
  const everyPr = (pr.created ?? '9999-12-31') >= RETRO_ALL_FROM
  if (!everyPr && !labels.includes('loop:pr') && !plot) return { state: 'exempt', why: `not a loop:pr or plot PR (every PR is held to it from ${RETRO_ALL_FROM})` }
  if (labels.includes(SYNC_LABEL) || SYNC_HEAD.test(pr.head ?? '') || SYNC_TITLE.test(title)) return { state: 'exempt', why: 'a nexus-sync PR' }
  if (pr.files.length && pr.files.every((f) => f.startsWith('telemetry/'))) return { state: 'exempt', why: 'only telemetry changes' }
  if ((pr.created ?? '9999-12-31') < RETRO_FROM) return { state: 'exempt', why: `opened before ${RETRO_FROM}` }
  if (pr.closes) return { state: 'pass', why: 'closes a chunk: its pending close carries retro: (plan-check)' }
  const value = retroLine(pr.body)
  if (value === null) return { state: 'fail', why: 'closes no chunk and its body has no "Retro:" line (add the line to the PR body, e.g. Retro: clean, or footgun, needs-t:<slug>; a body edit starts no run, so re-run the check: gh api -X POST repos/<owner>/<repo>/actions/runs/<id>/rerun-failed-jobs)' }
  const day = pr.created ?? '9999-12-31'
  const bad = retroError(value, day)
  if (bad) return { state: 'fail', why: `its "Retro:" line ${bad}` }
  if (day >= LESSON_RETIRED_FROM && (retroTokens(value) ?? []).includes('footgun') && !pr.trap) {
    return { state: 'fail', why: 'its "Retro:" line says footgun but the PR adds no plan/pending/<slug>.md that names one (a "footguns:" sighting or a "## Footguns" line); add the file, or say clean' }
  }
  const missing = pr.read ? slugErrors(retroTokens(value) ?? [], pr.read) : []
  if (missing.length) return { state: 'fail', why: `its "Retro:" line names ${missing.join('; ')}` }
  return { state: 'pass', why: `Retro: ${value}` }
}

/** Whether any added pending file in `files` is a chunk close, given `read(path)` for its text at the head. */
export function closesChunk(files, read) {
  return files.filter(isPendingClose).some((f) => {
    const text = read(f) ?? ''
    const date = /^date:[ \t]*(\d{4}-\d\d-\d\d)/m.exec(text)?.[1] ?? ''
    // A backdated close with no retro: is held to nothing by plan-check, so it cannot stand in for the PR's own line.
    return /^close:[ \t]*\S/m.test(text) && (date >= RETRO_FROM || /^retro:[ \t]*\S/m.test(text))
  })
}

// --- I/O ----------------------------------------------------------------------

const ROOT = process.env.PR_RETRO_ROOT ?? resolve(dirname(fileURLToPath(import.meta.url)), '..')
const repo = () => process.env.GH_REPO || 'no-trbl-2-u/Miserere-mei-deus'

function arg(name) {
  const i = process.argv.indexOf(name)
  return i > 0 ? process.argv[i + 1] : undefined
}

function gh(args) {
  return execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
}

function report(text) {
  console.log(text)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n\n`)
}

function liveDecision(pr, head) {
  const meta = JSON.parse(gh(['pr', 'view', String(pr), '--repo', repo(), '--json', 'title,labels,body,createdAt,headRefName']))
  const files = JSON.parse(gh(['api', '--paginate', `repos/${repo()}/pulls/${pr}/files?per_page=100`, '--jq', '[.[].filename]']).replace(/\]\s*\[/g, ','))
  const read = (f) => {
    try {
      return execFileSync('git', ['show', `${head}:${f}`], { cwd: ROOT, encoding: 'utf8' })
    } catch {
      return null
    }
  }
  return decideRetro({ title: meta.title, labels: meta.labels.map((l) => l.name), head: meta.headRefName, body: meta.body, created: meta.createdAt.slice(0, 10), files, closes: closesChunk(files, read), trap: pendingNamesFootgun(files, read), read })
}

function dryRun(count) {
  const rows = JSON.parse(gh(['api', `repos/${repo()}/pulls?state=closed&per_page=100`, '--jq', '[.[] | select(.merged_at != null) | {n: .number, title, body, labels: [.labels[].name], head: .head.ref, created: .created_at[0:10]}]']))
  const picked = rows.slice(0, count)
  const out = []
  for (const r of picked) {
    const files = JSON.parse(gh(['api', '--paginate', `repos/${repo()}/pulls/${r.n}/files?per_page=100`, '--jq', '[.[].filename]']).replace(/\]\s*\[/g, ','))
    const closes = files.some(isPendingClose) // the close's text is gone from the head by now; any pending file stands in
    const d = decideRetro({ ...r, files, closes, trap: true, created: RETRO_ALL_FROM })
    out.push(`#${r.n} ${d.state}: ${r.title.slice(0, 60)} (${d.why})`)
  }
  const failing = out.filter((l) => / fail: /.test(l)).length
  report(`pr-retro dry run over the last ${picked.length} merged PRs, judged as if opened on ${RETRO_ALL_FROM}: ${failing} would fail\n${out.join('\n')}`)
}

function main() {
  const pr = arg('--pr')
  const bodyFile = arg('--body-file')
  if (process.argv.includes('--dry-run')) return dryRun(Number(arg('--count') ?? 20))
  if (bodyFile) {
    const value = retroLine(readFileSync(bodyFile, 'utf8'))
    const local = (f) => {
      try {
        return readFileSync(resolve(ROOT, f), 'utf8')
      } catch {
        return null
      }
    }
    const today = process.env.PR_RETRO_TODAY ?? new Date().toISOString().slice(0, 10)
    const grammar = value === null ? null : retroError(value, today)
    const missing = value === null || grammar ? [] : slugErrors(retroTokens(value) ?? [], local)
    const trapless = value !== null && !grammar && today >= LESSON_RETIRED_FROM && (retroTokens(value) ?? []).includes('footgun') && !pendingNamesFootgun(branchFiles((a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })), local)
    const bad = value === null ? 'has no "Retro:" line' : (grammar ?? (missing.length ? `names ${missing.join('; ')}` : trapless ? 'says footgun but this branch adds no plan/pending/<slug>.md that names one' : null))
    report(bad ? `pr-retro: the body ${bad}` : `pr-retro: Retro: ${value}`)
    process.exit(bad ? 1 : 0)
  }
  if (!pr) {
    console.error('usage: pr-retro.mjs --pr <n> [--head <sha>] | --body-file <path> | --dry-run [--count N]')
    process.exit(2)
  }
  const d = liveDecision(pr, arg('--head') ?? 'HEAD')
  report(`pr-retro: ${d.state}: ${d.why}`)
  if (d.state === 'fail') process.exit(1)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
