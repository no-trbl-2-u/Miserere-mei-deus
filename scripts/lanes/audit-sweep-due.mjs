#!/usr/bin/env node
// scripts/lanes/audit-sweep-due.mjs: the `when` of /march's audit-sweep lane (spec 340, chunk 340.3).
// Zero dependencies.
//
//   node scripts/lanes/audit-sweep-due.mjs      # exit 0: this tick sweeps; exit 1: it does not
//
// Due when both hold: no pull request, open, merged or closed, comes from today's (UTC)
// `loop/iterate-sweep-<date>` branch, and `audit-sweep.mjs pick` finds at least SWEEP_FLOOR rows. The row
// count without the open pull requests is read first, so a short queue asks GitHub nothing. When GitHub
// cannot answer it is not due: a sweep lands by pull request, so it could not finish, and a second one
// could start on a day that already had its own.

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { SWEEP_FLOOR, openTickedFromGh, pick } from '../audit-sweep.mjs'
import { branchFor } from '../loop-land.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

/** The branch a day's sweep lands from (`skills/iterate.lanes.md`, "Sweep mode" step 8). */
export const sweepBranch = (today) => branchFor('iterate', `sweep-${today}`)

/** How many pull requests, in any state, come from `branch`. REST, not `gh pr list`: a cloud session refuses GraphQL. */
export function sweepPrs(branch, gh) {
  const prs = JSON.parse(gh(['api', `repos/{owner}/{repo}/pulls?state=all&per_page=100&head={owner}:${encodeURIComponent(branch)}`]))
  if (!Array.isArray(prs)) throw new Error('GitHub answered no list of pull requests')
  return prs.filter((p) => p.head?.ref === branch).length
}

/** `{ due, why }` for one day: `prs(branch)` counts its pull requests, `ticked()` lists the headings open ones tick. */
export function sweepDue({ audit, today, prs, ticked }) {
  const few = (n) => ({ due: false, why: `${n} rows to pick, under the floor of ${SWEEP_FLOOR}` })
  const all = pick(audit, { today }).rows.length
  if (all < SWEEP_FLOOR) return few(all)
  const branch = sweepBranch(today)
  let ran
  try {
    ran = prs(branch)
  } catch (e) {
    return { due: false, why: `GitHub did not say whether ${branch} has a pull request: ${String(e?.message ?? e).split('\n')[0]}` }
  }
  if (ran > 0) return { due: false, why: `today's sweep already has a pull request (${branch})` }
  const rows = pick(audit, { today, openTicked: ticked() }).rows.length
  return rows < SWEEP_FLOOR ? few(rows) : { due: true, why: `${rows} rows to pick and no sweep yet today` }
}

/** The CLI, with its effects injectable. Returns the exit code. */
export function main({
  read = () => readFileSync(path.join(ROOT, 'plan/AUDIT.md'), 'utf8'),
  gh = (args) => execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }),
  ticked = openTickedFromGh,
  now = () => new Date(),
  log = console.log,
} = {}) {
  const { due, why } = sweepDue({ audit: read(), today: now().toISOString().slice(0, 10), prs: (b) => sweepPrs(b, gh), ticked })
  log(`${due ? 'due' : 'not due'}: ${why}`)
  return due ? 0 : 1
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main()
