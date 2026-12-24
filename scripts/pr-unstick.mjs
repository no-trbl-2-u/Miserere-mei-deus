#!/usr/bin/env node
// scripts/pr-unstick.mjs
//
// The decision `pr-autofix.yml`'s `unstick` job makes when a verify-* or
// pr-review run completes green on a pull request's branch
// (`plan/212-ps1-stuck-label-clears.md`). A PR labelled `loop:pr-stuck` holds
// the merge job for good; once every check on its current head is green the
// label has nothing left to say, so the job takes it off and has the review
// decide again.
//
//   node scripts/pr-unstick.mjs --run <id> [--repo owner/name]
//
// Prints `unstick <pr> <head-sha>` or `keep: <why>` on one line and exits 0
// either way. The PR and its checks are read through `gh api`; nothing is
// written here, the workflow does the label, the comment and the dispatch.

import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const STUCK_LABEL = 'loop:pr-stuck'
export const PR_LABEL = 'loop:pr'
/** Conclusions that count as green on a completed check run. */
export const GREEN = Object.freeze(['success', 'neutral', 'skipped'])

/**
 * Whether the checks on one head let the label come off. A run that is red,
 * cancelled or never finished is forgiven once a newer run of its name
 * succeeded; one newer than that success still counts.
 * @param {{ name: string, id?: number, status: string, conclusion: string|null }[]} checks the head's check runs.
 * @returns {{ ok: boolean, why: string }}
 */
export function checksGreen(checks) {
  const list = checks ?? []
  if (list.length === 0) return { ok: false, why: 'no check runs on the head' }
  for (const c of list) {
    if (c.status === 'completed' && GREEN.includes(c.conclusion)) continue
    if (list.some((o) => o.name === c.name && (o.id ?? 0) > (c.id ?? 0) && o.status === 'completed' && o.conclusion === 'success')) continue
    if (c.status !== 'completed') return { ok: false, why: `${c.name} is ${c.status}` }
    if (c.conclusion === 'cancelled') return { ok: false, why: `${c.name} was cancelled and nothing replaced it` }
    return { ok: false, why: `${c.name} concluded ${c.conclusion}` }
  }
  return { ok: true, why: 'every check on the head is green' }
}

/**
 * @param {{
 *   repo: string,
 *   run: { head_sha: string, head_branch: string },
 *   pr: { number: number, state: string, head_sha: string, head_repo: string, labels: string[] } | null,
 *   checks: { name: string, id?: number, status: string, conclusion: string|null }[],
 * }} input
 * @returns {{ unstick: boolean, why: string, pr?: number, sha?: string }}
 */
export function decide({ repo, run, pr, checks }) {
  const keep = (why) => ({ unstick: false, why })
  if (run.head_branch === 'main') return keep('main is ci-autofix\'s')
  if (!pr) return keep(`no open PR for ${run.head_branch}`)
  if (pr.state !== 'open') return keep(`PR #${pr.number} is ${pr.state}`)
  if (pr.head_repo !== repo) return keep(`PR #${pr.number} comes from a fork`)
  if (!pr.labels.includes(PR_LABEL)) return keep(`PR #${pr.number} is not labelled ${PR_LABEL}`)
  if (!pr.labels.includes(STUCK_LABEL)) return keep(`PR #${pr.number} is not labelled ${STUCK_LABEL}`)
  if (run.head_sha !== pr.head_sha) return keep(`run is on ${run.head_sha.slice(0, 9)}, PR head is ${pr.head_sha.slice(0, 9)}`)
  const g = checksGreen(checks)
  if (!g.ok) return keep(g.why)
  return { unstick: true, why: g.why, pr: pr.number, sha: pr.head_sha }
}

const gh = (path) => JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8' }))

export function main(argv, { gh: api = gh, log = console.log } = {}) {
  const arg = (flag) => { const i = argv.indexOf(flag); return i === -1 ? undefined : argv[i + 1] }
  const id = arg('--run')
  const repo = arg('--repo') ?? process.env.GH_REPO ?? process.env.GITHUB_REPOSITORY
  if (!id || !repo) { console.error('usage: pr-unstick.mjs --run <id> --repo <owner/name>'); return 2 }
  const run = api(`repos/${repo}/actions/runs/${id}`)
  const owner = repo.split('/')[0]
  const prs = api(`repos/${repo}/pulls?state=open&head=${encodeURIComponent(`${owner}:${run.head_branch}`)}&per_page=10`)
  const p = prs[0]
  const pr = p ? { number: p.number, state: p.state, head_sha: p.head.sha, head_repo: p.head.repo?.full_name ?? '', labels: p.labels.map((l) => l.name) } : null
  const checks = pr && pr.head_sha === run.head_sha
    ? api(`repos/${repo}/commits/${run.head_sha}/check-runs?filter=all&per_page=100`).check_runs
    : []
  const d = decide({ repo, run: { head_sha: run.head_sha, head_branch: run.head_branch }, pr, checks })
  log(d.unstick ? `unstick ${d.pr} ${d.sha}` : `keep: ${d.why}`)
  return 0
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)))
