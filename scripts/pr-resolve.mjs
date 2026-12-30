#!/usr/bin/env node
// scripts/pr-resolve.mjs — keeps open `loop:pr` and `plot` PRs mergeable (Phase R11, D87).
// Zero dependencies. Run by .github/workflows/pr-resolve.yml on every push to
// `main`; modelled on the `hunt` repo's scripts/pr/resolve.mjs.
//
//   node scripts/pr-resolve.mjs scan
//       For each open, same-repo `loop:pr` or `plot` PR GitHub reports CONFLICTING:
//       merge origin/main into its branch. Conflicts only in append-only files
//       (telemetry shards, the plan queues) are settled by a union of
//       rows, then committed and pushed. Any other conflict is aborted and the
//       branch is listed for a Haiku run; the list goes to $GITHUB_OUTPUT as
//       `claude=<json [{pr, branch}]>` (stdout when not on Actions).
//       It also refreshes a mergeable `loop:pr` head that is behind `main` and red on `verify-root`,
//       `verify-gate` or `judge` where `main` is green (`decideRefresh`, spec 195 A3): a merge commit,
//       pushed, once per `main` head. The same goes for a head no review check ever ran on: a PR stacked on
//       another branch gets none, and GitHub's retarget to `main` starts none (`edited` only). `scan --dry-run` prints the picks and merges nothing.
//   node scripts/pr-resolve.mjs prepare --branch <b>
//       Pre-run for that Haiku run: check out <b>, merge origin/main, settle
//       the union files, leave conflict markers in the rest and write their
//       paths to .git/pr-resolve-files.txt for the prompt to name.
//   node scripts/pr-resolve.mjs finish --branch <b>
//       Post-run: fail if any listed file still has a marker, if the resolved
//       files lost the PR's side of a conflict (scripts/merge-losses.mjs), or if
//       a test the PR adds or edits fails on the merged tree; else stage, commit
//       the merge and push <b>. A refusal pushes nothing and says why in one
//       comment on the PR, edited in place.
//   node scripts/pr-resolve.mjs update --branch <b>
//       The update the merge job's tree check makes (phase MD1c): `mergeMain`
//       plus the push, run in a throwaway worktree with this checkout's scripts
//       as the drivers (never the branch's), for a PR whose merged tree is red. Exit 3 (nothing pushed) when the
//       branch was already current or the merge conflicted.
//
// Before the scan it settles main's plan/pending/ files (`settleMain`, scripts/pr-settle.mjs,
// phase NX1e): its one write to `main`, a `plan: settle` commit, pushed and never forced. A settle
// that will not apply names its pending files in the `settle_stuck` output (spec 209 A8).
//
// Never force-pushes, never rebases, and touches `main` only through that settle. A union merge of
// an append-only file can double a row both sides edited (hunt's lesson
// `union-edit-doubles`); `unionMerge` counts each line three ways (base,
// ours, theirs) so an edited row keeps only its edited form. The line order
// comes from git's own three-way merge, so a row one side moved (Pending to
// Done) moves whole; an anchor walk split such rows (lesson
// `union-anchor-split`). plan/AUDIT.md is merged by row instead
// (`mergeAudit`, scripts/audit-merge.mjs), also as the `merge.audit` driver.

import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { mergeAudit } from './audit-merge.mjs'
import { mergeLosses } from './merge-losses.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FILES_LIST = path.join(ROOT, '.git', 'pr-resolve-files.txt')

/**
 * Paths whose conflicts are settled by a union of rows: append-only logs and
 * queues where both sides add rows and neither side's rows may be lost.
 * @param {string} file repo-relative path
 * @returns {boolean}
 */
export function isUnionPath(file) {
  return (
    /^telemetry\/[^/]+\.md$/.test(file) ||
    [
      'plan/AUDIT.md',
      'plan/CRITIQUE.md',
      'plan/CANDIDATES.md',
    ].includes(file)
  )
}

/** Count occurrences of each line. @param {string[]} lines */
function counts(lines) {
  const m = new Map()
  for (const l of lines) m.set(l, (m.get(l) || 0) + 1)
  return m
}

/**
 * How many copies of a line a three-way merge should keep. Each side's
 * change against the base counts once: both adding the same row keeps one
 * copy, one side editing a row (removing its old form) removes it, and
 * independent additions both survive.
 * @param {number} b copies in base  @param {number} o in ours  @param {number} t in theirs
 * @returns {number}
 */
export function keepCount(b, o, t) {
  const dO = o - b
  const dT = t - b
  let keep
  if (dO >= 0 && dT >= 0) keep = b + Math.max(dO, dT)
  else if (dO <= 0 && dT <= 0) keep = b + Math.min(dO, dT)
  else keep = b + dO + dT
  return Math.max(0, keep)
}

/**
 * Union merge of an append-only file: every row either side added survives,
 * no row appears more often than `keepCount` allows, and (for telemetry)
 * table rows stay in timestamp order. Deterministic; its only I/O is the
 * scratch files `mergeFileUnion` hands git.
 * @param {string} base  @param {string} ours  @param {string} theirs
 * @param {{ telemetry?: boolean }} [opts]
 * @returns {string}
 */
export function unionMerge(base, ours, theirs, opts = {}) {
  const cb = counts(base.split('\n'))
  const co = counts(ours.split('\n'))
  const ct = counts(theirs.split('\n'))
  const out = mergeFileUnion(base, ours, theirs).split('\n')

  const keep = (line) => keepCount(cb.get(line) || 0, co.get(line) || 0, ct.get(line) || 0)

  // A clashing hunk keeps both sides, so a row one side closed comes back
  // under its old heading. That heading trims to zero; the body lines it
  // carried are the surplus copies, so they go first.
  const isHead = (l) => /^#{1,6} /.test(l)
  const stranded = new Array(out.length).fill(false)
  for (let i = 0; i < out.length; i += 1) {
    if (!isHead(out[i]) || keep(out[i]) > 0) continue
    for (let j = i + 1; j < out.length && out[j].trim() !== '' && !isHead(out[j]); j += 1) stranded[j] = true
  }
  const total = counts(out)
  const drop = new Array(out.length).fill(false)
  const surplus = new Map()
  for (const [line, n] of total) if (line.trim() !== '' && n > keep(line)) surplus.set(line, n - keep(line))
  for (let i = 0; i < out.length; i += 1) {
    const left = surplus.get(out[i]) || 0
    if (stranded[i] && left > 0) {
      drop[i] = true
      surplus.set(out[i], left - 1)
    }
  }

  // Trim each non-blank line to its three-way count (blank lines are layout).
  const seen = new Map()
  const kept = out.filter((line, i) => {
    if (drop[i]) return false
    if (line.trim() === '') return true
    const n = (seen.get(line) || 0) + 1
    seen.set(line, n)
    return n <= keep(line)
  })

  // Dropped rows leave their blank separators behind; no blank run may grow
  // past the longest either side wrote.
  const longestRun = (text) => Math.max(0, ...(text.match(/\n(\s*\n)+/g) || []).map((m) => m.split('\n').length - 2))
  const maxRun = Math.max(longestRun(ours), longestRun(theirs))
  let run = 0
  const trimmed = kept.filter((line) => {
    run = line.trim() === '' ? run + 1 : 0
    return run <= maxRun
  })

  if (!opts.telemetry) return trimmed.join('\n')
  // Telemetry rows start with an ISO timestamp; keep them sorted in place.
  const isRow = (l) => /^\| \d{4}-\d{2}-\d{2}/.test(l)
  const rows = trimmed.filter(isRow).sort()
  let i = 0
  return trimmed.map((l) => (isRow(l) ? rows[i++] : l)).join('\n')
}

/**
 * Line order for a union merge: `git merge-file --union`, a real diff3, so
 * each side's moves and edits apply where they were made and only clashing
 * hunks keep both sides (ours first). Run in a scratch directory.
 * @param {string} base  @param {string} ours  @param {string} theirs
 * @returns {string}
 */
function mergeFileUnion(base, ours, theirs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-resolve-'))
  try {
    const files = { ours, base, theirs }
    for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text)
    try {
      return execFileSync('git', ['merge-file', '-p', '--union', 'ours', 'base', 'theirs'], {
        cwd: dir,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      })
    } catch (err) {
      // merge-file exits with the conflict count; a positive count still printed the merge
      if (typeof err.status === 'number' && err.status > 0 && typeof err.stdout === 'string') return err.stdout
      throw err
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

/** True when text still carries a git conflict marker. @param {string} text */
export function hasMarker(text) {
  return /^(<{7}|={7}|>{7})( |$)/m.test(text)
}

// --- CLI -----------------------------------------------------------------

function git(args, opts = {}) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', ...opts })
}
function gh(args) {
  return execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8' })
}
function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
}

/** PR labels kept mergeable: the loop's code PRs and `/plot`'s plan PRs. */
export const RESOLVE_LABELS = ['loop:pr', 'plot']

/**
 * The checks a refresh looks at (phase CG1b, spec 195 A3): a head red on one of these that is green on
 * `main` is red only because it forked from an older `main`. `root` is the job id `verify-root` reports as.
 * `pr-autofix` owns the other verify-* checks.
 */
export const REFRESH_CHECKS = ['verify-root', 'root', 'verify-gate', 'judge']

/** Minutes a head waits before "no check on it" is believed: a PR opened a moment ago has none yet either. */
export const UNCHECKED_AFTER_MIN = 10

/**
 * Whether no review check ever started on a head (a PR retargeted to `main` after its base merged). Pure.
 * An unfinished check counts as started: its name is in the map with a null conclusion.
 * @param {{ baseRefName?: string, headAge?: number, headChecks: Record<string, string|null> }} pr
 * @returns {boolean} false while the PR still points at another branch, or its head age (`headAgeMinutes`) is under UNCHECKED_AFTER_MIN.
 */
export function neverChecked({ baseRefName, headAge = 0, headChecks }) {
  return baseRefName === 'main' && headAge >= UNCHECKED_AFTER_MIN && !('judge' in headChecks) && !('verify-gate' in headChecks)
}

/** Check conclusions that count as red. */
const RED_CONCLUSIONS = ['failure', 'timed_out', 'cancelled', 'startup_failure']

/**
 * Whether the scan merges `main` into one open PR's head (phase CG1b, A3). Pure.
 *
 * A refresh happens only for a `loop:pr` PR that merges cleanly, whose head does not yet contain the
 * current `main` head, and that is red on a REFRESH_CHECKS check which is green on `main`, or was never
 * checked at all (`neverChecked`: the merge commit's push starts its checks). A head that
 * already contains `main` was refreshed for it (the merge commit is the record), so a PR red on its own
 * change is merged at most once per `main` head. A `plot` PR and a CONFLICTING one are left alone (T merges
 * plot PRs, D101; the conflict path settles the other).
 *
 * @param {{ labels: string[], mergeable: string, behind: boolean, headChecks: Record<string, string|null>, mainChecks: Record<string, string|null>, baseRefName?: string, headAge?: number }} pr
 *   check maps are check name to latest conclusion (null while unfinished); `behind` is true when `origin/main` is not an ancestor of the head;
 *   `headAge` is `headAgeMinutes`: minutes since the head was committed, its branch pushed or the PR opened, whichever is latest.
 * @returns {{ refresh: boolean, reason: string, checks: string[] }} the verdict, why, and the red checks `main` has green.
 * @example decideRefresh({ labels: ['plot'], mergeable: 'MERGEABLE', behind: true, headChecks: {}, mainChecks: {} }).reason // 'plot'
 */
export function decideRefresh({ labels, mergeable, behind, headChecks, mainChecks, baseRefName, headAge }) {
  const no = (reason) => ({ refresh: false, reason, checks: [] })
  if (labels.includes('plot')) return no('plot')
  if (!labels.includes('loop:pr')) return no('not-loop')
  if (mergeable === 'CONFLICTING') return no('conflict')
  if (!behind) return no('current')
  if (neverChecked({ baseRefName, headAge, headChecks })) return { refresh: true, reason: 'never-checked', checks: [] }
  const red = REFRESH_CHECKS.filter((c) => RED_CONCLUSIONS.includes(headChecks[c]))
  if (red.length === 0) return no('not-red')
  const checks = red.filter((c) => mainChecks[c] === 'success')
  if (checks.length === 0) return no('red-on-main')
  return { refresh: true, reason: 'refresh', checks }
}

/**
 * Latest conclusion per check name from check-run rows (`status`, `conclusion`, `name`, `started_at`).
 * @param {{ name: string, status: string, conclusion: string|null, started_at?: string }[]} runs
 * @returns {Record<string, string|null>} null while a check has not completed.
 */
export function conclusionsFromRuns(runs) {
  const latest = new Map()
  for (const r of runs) {
    const had = latest.get(r.name)
    if (!had || (r.started_at ?? '') > (had.started_at ?? '')) latest.set(r.name, r)
  }
  return Object.fromEntries([...latest].map(([name, r]) => [name, r.status === 'completed' ? r.conclusion : null]))
}

/** Latest conclusion per check name on a commit. @param {string} sha @returns {Record<string, string|null>} */
function checkConclusions(sha) {
  const repo = process.env.GH_REPO
  return conclusionsFromRuns(
    JSON.parse(gh(['api', '--paginate', '--slurp', `repos/${repo}/commits/${sha}/check-runs?per_page=100`]))
      .flatMap((page) => page.check_runs),
  )
}

/**
 * What `main` is taken to have for each REFRESH_CHECKS check. `main`'s own head never carries `verify-gate`
 * or `judge` (they run on pull requests only) and its `verify-root` is still running when a push to `main`
 * starts the scan, so the signal is the conclusion of the latest COMPLETED `verify-root` run on `main`: one
 * answer for every refresh check ("`main` itself builds and tests green").
 * @param {string|null} rootConclusion the latest completed verify-root run's conclusion on main, null when there is none.
 * @returns {Record<string, string|null>}
 */
export function mainChecksFrom(rootConclusion) {
  return Object.fromEntries(REFRESH_CHECKS.map((c) => [c, rootConclusion ?? null]))
}

/** The latest completed `verify-root` run on main. @returns {string|null} its conclusion. */
function mainRootConclusion() {
  const repo = process.env.GH_REPO
  const runs = JSON.parse(gh(['api', `repos/${repo}/actions/workflows/verify-root.yml/runs?branch=main&status=completed&per_page=1`]))?.workflow_runs ?? []
  return runs[0]?.conclusion ?? null
}

/**
 * One open PR's turn in the scan's refresh path (phase CG1b, A3): decide, then (unless a dry run) merge main
 * into its head in an isolated worktree and push. Injected `deps` keep git and GitHub out of the logic.
 *
 * @param {{ number: number, headRefName: string, headRefOid: string, mergeable: string, baseRefName?: string, createdAt?: string, labels?: { name: string }[] }} pr
 * @param {{ fetch: (branch: string) => void, behind: (branch: string) => boolean, headAge: (branch: string, createdAt?: string) => number, checks: (sha: string) => Record<string, string|null>, mainChecks: () => Record<string, string|null>, update: (branch: string) => { state: string, head?: string, rest?: string[] }, dryRun: boolean, log: (line: string) => void }} deps
 * @returns {{ refresh: boolean, reason: string, state?: string }} what happened.
 */
export function refreshPr(pr, deps) {
  const branch = pr.headRefName
  const labels = (pr.labels ?? []).map((l) => l.name)
  deps.fetch(branch)
  const behind = deps.behind(branch)
  const d = decideRefresh({
    labels, mergeable: pr.mergeable, behind, baseRefName: pr.baseRefName,
    headAge: behind ? deps.headAge(branch, pr.createdAt) : 0,
    headChecks: behind && labels.includes('loop:pr') ? deps.checks(pr.headRefOid) : {},
    mainChecks: deps.mainChecks(),
  })
  if (!d.refresh) return { refresh: false, reason: d.reason }
  const why = d.reason === 'never-checked' ? 'no review check ever ran on this head' : `${d.checks.join(', ')} red here, main's latest verify-root green`
  if (deps.dryRun) {
    deps.log(`#${pr.number} ${branch}: would refresh (${why})`)
    return { refresh: true, reason: 'dry-run' }
  }
  const r = deps.update(branch)
  if (r.state === 'updated') deps.log(`#${pr.number} ${branch}: refreshed from main (${why})`)
  else if (r.state === 'conflict') deps.log(`#${pr.number} ${branch}: refresh conflicted, left to the conflict path`)
  else deps.log(`#${pr.number} ${branch}: refresh found the head already current`)
  return { refresh: true, reason: 'refresh', state: r.state }
}

/** The `gh pr list --json` fields a resolvable PR is read with; the refresh scan needs `baseRefName`, `headRefOid` and `createdAt`. */
export const RESOLVE_PR_FIELDS = 'number,headRefName,headRefOid,baseRefName,mergeable,isCrossRepository,labels,createdAt'

/**
 * How long a head has been up for review checks to start: the minutes since the newest of its commit time, its
 * branch's last push and the PR's opening. So an old commit just pushed, or a PR just opened on an old branch,
 * reads young, and a comment or a label (which move the PR's `updatedAt`) changes nothing. A missing or
 * unparsable time is left out.
 * @param {{ committed: string|number, pushedAt?: string|null, createdAt?: string }} times `committed` in Unix seconds (`git log --format=%ct`), the others ISO.
 * @param {number} [nowMs]
 * @returns {number} minutes
 * @example headAgeMinutes({ committed: 0, pushedAt: '1970-01-01T00:50:00Z' }, 3600_000) // 10
 */
export function headAgeMinutes({ committed, pushedAt, createdAt }, nowMs = Date.now()) {
  const times = [Number(committed) * 1000, Date.parse(pushedAt ?? ''), Date.parse(createdAt ?? '')].filter((t) => !Number.isNaN(t))
  return (nowMs - Math.max(...times)) / 60_000
}

/**
 * When `branch` was last pushed, from GitHub's repository activity log (`gh pr list` has no push time).
 * @param {string} branch
 * @returns {string|null} ISO time, or null when the log has no entry or cannot be read; the commit time then stands alone.
 */
function lastPushAt(branch) {
  try {
    const ref = encodeURIComponent(`refs/heads/${branch}`)
    return JSON.parse(gh(['api', `repos/${process.env.GH_REPO}/activity?ref=${ref}&per_page=1`]))[0]?.timestamp ?? null
  } catch (err) {
    console.log(`${branch}: no push time (${err.message.split('\n')[0]}), using the commit's`)
    return null
  }
}

/** Open same-repo PRs under any RESOLVE_LABELS label (gh ANDs repeated --label). */
function listResolvable() {
  const seen = new Map()
  for (const label of RESOLVE_LABELS) {
    const prs = JSON.parse(
      gh(['pr', 'list', '--state', 'open', '--label', label,
        '--json', RESOLVE_PR_FIELDS]),
    )
    for (const p of prs) if (!p.isCrossRepository) seen.set(p.number, p)
  }
  return [...seen.values()]
}

/** Open same-repo loop:pr and plot PRs with a settled mergeable state. */
function openLoopPrs() {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const prs = listResolvable()
    if (!prs.some((p) => p.mergeable === 'UNKNOWN')) return prs
    sleep(10_000) // GitHub computes mergeability lazily after a push
  }
  return listResolvable()
}

function stage(n, file, cwd = ROOT) {
  try {
    return git(['show', `:${n}:${file}`], { cwd })
  } catch {
    return '' // added on one side only
  }
}

/**
 * The slug-aware merge drivers `.gitattributes` names. The SessionStart hook
 * registers them for a Claude session; a workflow runner never runs that
 * hook, so without this a merge here falls back to a line merge and the union
 * below keeps both sides' bumps of one NEEDS_T row as two rows (footgun
 * `lessons-merge-dup-slug`).
 */
export const MERGE_DRIVERS = [
  { key: 'lessons', name: 'plan/NEEDS_T.md by slug', driver: 'node scripts/lessons-merge.mjs %O %A %B %P' },
  { key: 'audit', name: 'plan/AUDIT.md by row', driver: 'node scripts/audit-merge.mjs %O %A %B %P' },
]

/**
 * The driver command with its script path made absolute under `scriptsRoot`
 * (a checkout of main), so a merge in another worktree runs main's driver and
 * never the branch's copy.
 * @param {string} driver a MERGE_DRIVERS command  @param {string} scriptsRoot
 * @returns {string}
 */
export function driverCommand(driver, scriptsRoot) {
  return driver.replace(/^node (scripts\/\S+)/, (_, rel) => `node "${path.join(scriptsRoot, rel)}"`)
}

/**
 * Register MERGE_DRIVERS in the repo at `cwd` (idempotent). With `scriptsRoot`
 * the commands point at that checkout's scripts by absolute path.
 * @param {string} [cwd]  @param {string | null} [scriptsRoot]
 */
export function registerMergeDrivers(cwd = ROOT, scriptsRoot = null) {
  for (const d of MERGE_DRIVERS) {
    execFileSync('git', ['config', `merge.${d.key}.name`, d.name], { cwd })
    execFileSync('git', ['config', `merge.${d.key}.driver`, scriptsRoot ? driverCommand(d.driver, scriptsRoot) : d.driver], { cwd })
  }
}

/**
 * Merge origin/main into `branch` in the repository at `cwd`; settle union
 * files. A clean merge is already committed here.
 * @param {string} branch  @param {string} [cwd] repository directory (default the repo root)
 * @param {string | null} [scriptsRoot] a checkout of main whose scripts run the drivers, by absolute path; `cwd` then only sees plain git
 * @returns {{ merged: boolean, rest: string[] }}
 */
export function mergeMain(branch, cwd = ROOT, scriptsRoot = null) {
  registerMergeDrivers(cwd, scriptsRoot)
  git(['fetch', 'origin', 'main', branch], { cwd })
  git(['switch', '-C', branch, `origin/${branch}`], { cwd })
  let clean = true
  try {
    git(['merge', '--no-edit', 'origin/main'], { cwd, stdio: 'pipe' })
  } catch {
    clean = false // conflicts: fall through
  }
  if (clean) return { merged: true, rest: [] }
  const conflicted = git(['diff', '--name-only', '--diff-filter=U'], { cwd })
    .split('\n').filter(Boolean)
  const rest = []
  for (const file of conflicted) {
    if (!isUnionPath(file)) {
      rest.push(file)
      continue
    }
    // AUDIT.md merges by row (scripts/audit-merge.mjs): a line union glued a
    // closed row to the next header when both sides moved rows to Done.
    const merged = file === 'plan/AUDIT.md'
      ? mergeAudit(stage(1, file, cwd), stage(2, file, cwd), stage(3, file, cwd))
      : unionMerge(stage(1, file, cwd), stage(2, file, cwd), stage(3, file, cwd), {
        telemetry: file.startsWith('telemetry/'),
      })
    fs.writeFileSync(path.join(cwd, file), merged)
    git(['add', '--', file], { cwd })
  }
  return { merged: false, rest }
}

/**
 * Bring `branch` up to date with origin/main (the merge drivers registered,
 * union files settled, Status re-derived) and push it (phase MD1c). Pass a
 * `scriptsRoot` and a `cwd` that is not it, or the branch's own scripts run as
 * the drivers; `updateBranchIsolated` does that. Never a
 * force, never `main`; a conflict the drivers and the union cannot settle is
 * aborted and the branch is left as it was.
 * @param {string} branch  @param {string} [cwd] repository directory
 * @param {(head: string) => void} [beforePush] called with the new head just before the push, so a marker can name it first
 * @param {string | null} [scriptsRoot] a checkout of main to run drivers and scripts from (see mergeMain)
 * @returns {{ state: 'updated' | 'current' | 'conflict', head?: string, rest?: string[] }}
 */
export function updateBranch(branch, cwd = ROOT, beforePush, scriptsRoot = null) {
  if (!branch || branch === 'main') throw new Error('updateBranch: a PR branch is required, never main')
  try {
    const { merged, rest } = mergeMain(branch, cwd, scriptsRoot)
    if (!merged) {
      if (rest.length > 0) {
        git(['merge', '--abort'], { cwd })
        return { state: 'conflict', rest }
      }
      git(['commit', '--no-edit'], { cwd })
    }
  } catch (err) {
    // A half-done merge would block the next branch's `git switch -C`.
    const midMerge = spawnSync('git', ['rev-parse', '-q', '--verify', 'MERGE_HEAD'], { cwd }).status === 0
    if (midMerge) spawnSync('git', ['merge', '--abort'], { cwd })
    throw err
  }
  const head = git(['rev-parse', 'HEAD'], { cwd }).trim()
  if (head === git(['rev-parse', `origin/${branch}`], { cwd }).trim()) return { state: 'current', head }
  beforePush?.(head)
  git(['push', 'origin', `HEAD:${branch}`], { cwd })
  return { state: 'updated', head }
}

/**
 * `updateBranch` in a throwaway detached worktree of `root`, with `root`'s
 * scripts as the merge drivers and the Status re-derive. `root` is a checkout
 * of main that is never switched, so the PR branch's own copies of those
 * scripts never run. The real call sites are the merge job's in-process
 * `treeCheck` (scripts/pr-merge.mjs) and the `update` mode below.
 * @param {string} branch  @param {(head: string) => void} [beforePush]
 * @param {string} [root] the checkout of main whose scripts run
 * @returns {{ state: 'updated' | 'current' | 'conflict', head?: string, rest?: string[] }}
 */
export function updateBranchIsolated(branch, beforePush, root = ROOT) {
  const wt = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-update-wt-'))
  try {
    git(['worktree', 'add', '-q', '--detach', wt, 'origin/main'], { cwd: root })
    return updateBranch(branch, wt, beforePush, root)
  } finally {
    fs.rmSync(wt, { recursive: true, force: true })
    try {
      git(['worktree', 'prune'], { cwd: root })
    } catch {
      // a throwaway runner
    }
  }
}

/**
 * What is wrong with one file the agent resolved, read against the merge stages still in the index
 * (so before `git add`). Main's side going missing is a warning and not a problem: it shows in the PR's diff
 * against main, where the review reads it. The PR's own side going missing shows nowhere.
 * @param {string} file repo-relative path  @param {string} [cwd] the repository mid-merge
 * @returns {{ problems: string[], warnings: string[] }}
 */
function fileProblems(file, cwd = ROOT) {
  const stages = new Set(git(['ls-files', '-u', '--', file], { cwd }).split('\n').filter(Boolean).map((l) => Number(l.split(/\s+/)[2])))
  if (!stages.has(2) || !stages.has(3)) {
    return { problems: [`- \`${file}\`: ${stages.has(3) ? 'this PR' : 'main'} deleted it and the other side changed it, which this step cannot settle`], warnings: [] }
  }
  const resolved = fs.readFileSync(path.join(cwd, file), 'utf8')
  if (hasMarker(resolved)) return { problems: [`- \`${file}\`: a conflict marker is left`], warnings: [] }
  const say = (l) => `- \`${file}\`, conflict ${l.hunk}: ${l.side === 'ours' ? 'this PR' : 'main'}'s side is gone\n${l.lines.slice(0, 3).map((t) => `      ${t.slice(0, 160)}`).join('\n')}`
  const lost = mergeLosses({ base: stage(1, file, cwd), ours: stage(2, file, cwd), theirs: stage(3, file, cwd), resolved })
  return { problems: lost.filter((l) => l.side === 'ours').map(say), warnings: lost.filter((l) => l.side === 'theirs').map(say) }
}

/** Minutes the PR's own tests may take before the push goes ahead without them; its checks run them again. */
const TESTS_MINUTES = 8

/**
 * The test runs for the PR's own tests, one per runner. Pure.
 * @param {string[]} changed repo-relative paths the PR adds or edits  @param {(file: string) => { runner: string, cwd: string } | null} runnerFor
 * @returns {{ label: string, argv: string[], cwd: string, runner: string }[]}
 */
export function ownTestRuns(changed, runnerFor) {
  const groups = new Map()
  for (const file of changed) {
    const r = runnerFor(file)
    if (!r) continue
    const key = `${r.runner}:${r.cwd}`
    if (!groups.has(key)) groups.set(key, { ...r, files: [] })
    groups.get(key).files.push(r.cwd ? file.slice(r.cwd.length + 1) : file)
  }
  const command = { node: ['node', '--test'], jest: ['npx', '--no-install', 'jest', '--ci', '--runTestsByPath'], vitest: ['npx', '--no-install', 'vitest', 'run'] }
  return [...groups.values()].map((g) => ({ label: `${g.runner} ${g.files.join(' ')}`, argv: [...command[g.runner], ...g.files], cwd: g.cwd, runner: g.runner }))
}

/**
 * Run the tests this PR adds or edits on the merged tree, with no token in reach of them.
 * @param {string} branch
 * @returns {Promise<string[]>} one problem per red run.
 */
async function ownTestProblems(branch) {
  const { runnerFor } = await import('./eval/parent-replay-lib.mjs')
  const { runProof } = await import('./pr-judge.mjs')
  const changed = git(['diff', '--name-only', '--diff-filter=AMR', `origin/main...origin/${branch}`]).split('\n')
    .filter((f) => f && fs.existsSync(path.join(ROOT, f)))
  const held = Object.entries(process.env).filter(([k]) => /TOKEN|SECRET|PASSWORD|WEBHOOK|_PAT$|_KEY$|^NOTIFY_/i.test(k))
  for (const [k] of held) delete process.env[k]
  const until = Date.now() + TESTS_MINUTES * 60_000
  const problems = []
  try {
    for (const run of ownTestRuns(changed, runnerFor)) {
      if (run.runner !== 'node' && !fs.existsSync(path.join(ROOT, 'node_modules'))) {
        console.log(`pr-resolve: not run, no node_modules: ${run.label}`)
        continue
      }
      const r = await runProof(run, { root: ROOT, timeoutMs: Math.max(1000, until - Date.now()) })
      console.log(`pr-resolve: ${r.ok ? 'passed' : r.timedOut ? 'out of time, left to the checks' : 'FAILED'}: ${run.label}`)
      if (r.ok || r.timedOut) continue
      console.error(r.tail)
      problems.push(`- a test this PR adds or edits fails on the merged tree: \`${run.label}\``)
    }
  } finally {
    for (const [k, v] of held) process.env[k] = v
  }
  return problems
}

/**
 * Why the resolved merge must not be pushed: the files first, then (only when they are sound) the PR's own tests.
 * Stages each sound file.
 * @param {string[]} files  @param {string} branch
 * @returns {Promise<string[]>} empty when the merge can go.
 */
async function resolveProblems(files, branch) {
  const checked = files.map((f) => fileProblems(f))
  for (const w of checked.flatMap((c) => c.warnings)) console.log(`::warning::${w.replace(/\n\s*/g, ' | ')}`)
  const problems = checked.flatMap((c) => c.problems)
  if (problems.length > 0) return problems
  for (const file of files) git(['add', '--', file])
  return ownTestProblems(branch)
}

/** The marker of the one comment a refused merge keeps on its PR. */
export const REFUSED_MARKER = '<!-- pr-resolve:refused -->'

/** The refusal comment's body. Pure. @param {string} branch  @param {string[]} problems  @param {string} runUrl */
export function refusalBody(branch, problems, runUrl) {
  return [REFUSED_MARKER, `## The merge bot did not push its merge of \`main\` into \`${branch}\``, '', ...problems, '',
    `Nothing on the branch changed. Merge \`main\` into it by hand and keep both sides, or let the next push to \`main\` try again.${runUrl ? ` Run: ${runUrl}` : ''}`].join('\n')
}

/** Write the refusal on the branch's open PR, one comment edited in place. A failure here is only logged. */
function reportRefusal(branch, problems) {
  const repo = process.env.GH_REPO
  const { GITHUB_SERVER_URL: server, GITHUB_REPOSITORY: here, GITHUB_RUN_ID: run } = process.env
  const body = refusalBody(branch, problems, run ? `${server}/${here}/actions/runs/${run}` : '')
  try {
    const pr = JSON.parse(gh(['pr', 'list', '--repo', repo, '--state', 'open', '--head', branch, '--json', 'number']))[0]?.number
    if (!pr) return
    const had = JSON.parse(gh(['api', '--paginate', '--slurp', `repos/${repo}/issues/${pr}/comments?per_page=100`])).flat()
      .find((c) => c.body?.startsWith(REFUSED_MARKER))
    if (had) gh(['api', '-X', 'PATCH', `repos/${repo}/issues/comments/${had.id}`, '--raw-field', `body=${body}`])
    else gh(['api', '-X', 'POST', `repos/${repo}/issues/${pr}/comments`, '--raw-field', `body=${body}`])
  } catch (err) {
    console.log(`::warning::the refusal comment failed: ${err.message.split('\n')[0]}`)
  }
}

function commitAndPush(branch) {
  git(['commit', '--no-edit'])
  git(['push', 'origin', `HEAD:${branch}`])
}

function arg(name) {
  const i = process.argv.indexOf(name)
  return i === -1 ? undefined : process.argv[i + 1]
}

async function main() {
  const mode = process.argv[2]
  if (mode === 'scan') {
    // Settle first (phase NX1e): the push that started this run may be a merged PR whose
    // plan/pending/ files fold into the plan now. Never in the way of the scan, which runs to its
    // end, but a settle that refuses, errors or leaves a file pending fails this step, so the run
    // goes red; the pending files keep counting as closed until a later push settles. A settle
    // that will not apply also sets the step's `settle_stuck` output (the pending files) and a
    // summary line, for the workflow's issue step (reportSettle, spec 209 A8); written here,
    // before the scan, so a scan that later fails on a merge still carries it, and a scan that
    // fails for any other reason never sets it.
    // Imported here, not at the top: the other modes (and the merge job, which imports this
    // file) need none of the plan scripts it loads.
    const { settleMain, reportSettle } = await import('./pr-settle.mjs')
    if (reportSettle(() => settleMain({ root: ROOT }))) process.exitCode = 1
    const needClaude = []
    const dryRun = process.argv.includes('--dry-run')
    let mainChecks = null
    const refreshDeps = {
      fetch: (branch) => git(['fetch', 'origin', 'main', branch]),
      behind: (branch) => spawnSync('git', ['merge-base', '--is-ancestor', 'origin/main', `origin/${branch}`], { cwd: ROOT }).status !== 0,
      headAge: (branch, createdAt) => headAgeMinutes({ committed: git(['log', '-1', '--format=%ct', `origin/${branch}`]), pushedAt: lastPushAt(branch), createdAt }),
      checks: checkConclusions,
      mainChecks: () => (mainChecks ??= mainChecksFrom(mainRootConclusion())),
      update: (branch) => updateBranchIsolated(branch),
      dryRun,
      log: (line) => console.log(line),
    }
    for (const pr of openLoopPrs()) {
      const branch = pr.headRefName
      if (pr.mergeable !== 'CONFLICTING') {
        // A3: a head red on an old main's inherited failure, or never checked, is refreshed (a merge commit, never a force).
        try {
          refreshPr(pr, refreshDeps)
        } catch (err) {
          console.log(`#${pr.number} ${branch}: refresh skipped (${err.message.split('\n')[0]})`)
        }
        continue
      }
      if (dryRun) { console.log(`#${pr.number} ${branch}: conflicting (dry run)`); continue }
      const { merged, rest } = mergeMain(branch)
      if (merged) {
        git(['push', 'origin', `HEAD:${branch}`])
        console.log(`#${pr.number} ${branch}: merged main cleanly`)
      } else if (rest.length === 0) {
        commitAndPush(branch)
        console.log(`#${pr.number} ${branch}: settled by union`)
      } else {
        git(['merge', '--abort'])
        needClaude.push({ pr: pr.number, branch })
        console.log(`#${pr.number} ${branch}: needs a Haiku resolve (${rest.join(', ')})`)
      }
    }
    git(['switch', 'main'])
    const line = `claude=${JSON.stringify(needClaude)}`
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${line}\n`)
    else console.log(line)
    return
  }
  const branch = arg('--branch')
  if (!branch || branch === 'main') {
    console.error('pr-resolve: --branch <loop/*> is required and must not be main')
    process.exit(2)
  }
  if (mode === 'prepare') {
    const { merged, rest } = mergeMain(branch)
    fs.writeFileSync(FILES_LIST, rest.join('\n'))
    console.log(merged ? 'merged cleanly' : `conflicted: ${rest.join(', ') || '(union only)'}`)
    return
  }
  if (mode === 'finish') {
    const files = fs.existsSync(FILES_LIST)
      ? fs.readFileSync(FILES_LIST, 'utf8').split('\n').filter(Boolean)
      : []
    const problems = files.length ? await resolveProblems(files, branch) : []
    if (problems.length > 0) {
      console.error(`pr-resolve: the merge of main into ${branch} is not pushed:\n${problems.join('\n')}`)
      reportRefusal(branch, problems)
      process.exit(1)
    }
    const midMerge = fs.existsSync(path.join(ROOT, '.git', 'MERGE_HEAD'))
    if (midMerge) commitAndPush(branch)
    else git(['push', 'origin', `HEAD:${branch}`])
    return
  }
  if (mode === 'update') {
    const r = updateBranchIsolated(branch)
    console.log(r.state === 'conflict' ? `conflict: ${r.rest.join(', ')}` : `${r.state} ${r.head}`)
    if (r.state !== 'updated') process.exit(3)
    return
  }
  console.error('usage: pr-resolve.mjs scan | prepare --branch <b> | finish --branch <b> | update --branch <b>')
  process.exit(2)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
}
