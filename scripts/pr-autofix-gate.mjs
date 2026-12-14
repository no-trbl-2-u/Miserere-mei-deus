#!/usr/bin/env node
// scripts/pr-autofix-gate.mjs
//
// The run-level decision `pr-autofix.yml` makes before it spends a try
// (phase LJ1b, `plan/206-lj1-loop-pr-jam.md` A2). `verify-gate` is a job of
// the `pr-review` workflow, not a workflow of its own, so a red gate shows
// only as a failed `pr-review` run. That run also fails for other jobs (a
// review not-pass, a merge hold), so the fixer looks at the `verify-gate`
// job's own conclusion and fixes only when that job failed. A failed
// `verify-*` run is fixable as it always was.
//
//   node scripts/pr-autofix-gate.mjs --run <id> [--repo owner/name]
//
// Prints `fix` or `skip: <why>` on one line and exits 0 either way. The PR's
// state (open, `loop:pr`, same repo, not stuck, attempts) is the workflow's
// own check and is not read here, so a dry run on a run whose PR has since
// closed still says `fix`.

import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const REVIEW_WORKFLOW = 'pr-review'
export const GATE_JOB = 'verify-gate'

/**
 * @param {{ workflow: string, jobs: { name: string, conclusion: string|null }[] }} run the failed run's workflow name and jobs.
 * @returns {{ fix: boolean, why: string }}
 */
export function decide({ workflow, jobs }) {
  if (workflow !== REVIEW_WORKFLOW) return { fix: true, why: `a failed ${workflow} run` }
  const gate = (jobs ?? []).find((j) => j.name === GATE_JOB)
  if (!gate) return { fix: false, why: `no ${GATE_JOB} job in the run` }
  if (gate.conclusion !== 'failure') return { fix: false, why: `${GATE_JOB} concluded ${gate.conclusion ?? 'pending'}, not failure` }
  return { fix: true, why: `${GATE_JOB} failed` }
}

const gh = (args) => JSON.parse(execFileSync('gh', ['api', ...args], { encoding: 'utf8' }))

export function main(argv) {
  const arg = (flag) => { const i = argv.indexOf(flag); return i === -1 ? undefined : argv[i + 1] }
  const id = arg('--run')
  const repo = arg('--repo') ?? process.env.GH_REPO ?? process.env.GITHUB_REPOSITORY
  if (!id || !repo) { console.error('usage: pr-autofix-gate.mjs --run <id> --repo <owner/name>'); return 2 }
  const run = gh([`repos/${repo}/actions/runs/${id}`])
  const jobs = gh([`repos/${repo}/actions/runs/${id}/jobs`, '--paginate', '--jq', '{jobs: .jobs}']).jobs
  const d = decide({ workflow: run.name, jobs })
  console.log(d.fix ? 'fix' : `skip: ${d.why}`)
  return 0
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)))
