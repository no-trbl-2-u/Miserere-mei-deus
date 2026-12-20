#!/usr/bin/env node
// scripts/pr-settle.mjs — settle a merged PR's plan/pending/ files on main (phase NX1e).
// Zero dependencies.
//
// Every change lands by PR, so no checkout here is nexus's owner and nobody runs v2's settle
// at orient (`skills/next/land.md` §1). The merge is the moment instead: `pr-resolve.yml`'s
// scan runs on every push to main, one run at a time, and calls this first
// (`scripts/pr-resolve.mjs scan`; by hand, `node scripts/pr-merge.mjs settle`). In a
// throwaway detached worktree of origin/main it:
//   1. reads the alias of every chunk a pending file closes, from its spec line, and the PR
//      that brought each pending file in (the merge commit's `Merge pull request #N`, or a
//      squash's `(#N)`);
//   2. runs the kit's settle (`scripts/plan/settle.mjs --no-commit`, as the owner) unchanged;
//   3. rewrites each ARCHIVE.md line settle wrote into Miserere's shape:
//      `- <date> · <chunk> (alias: <X>) · <says> · <range> (#<PR>)`, so the alias still
//      resolves once the chunk's line has left its spec;
//   4. runs the plan lint (plan-check) before and after, and refuses a
//      settle that adds a failure;
//   5. commits with settle's message and pushes HEAD to main, never forced; a rejected push
//      fetches and starts again, three times at most.
// Nothing pending is a quiet no-op, so the settle commit's own push settles nothing.
// A settle that needs a hand (settle's exit 2) or turns the lints red pushes nothing and says
// why: the pending files stay, and every reader still counts their closes as closed. A settle
// that lands but skips a file, or holds back the one that would empty a spec (settle's exit 1),
// leaves that file pending and the rest settled. Either is a failure someone has to see:
// settleFailure names it, and `pr-resolve.yml`'s scan goes red on it. reportSettle also names the
// pending files in the step's `settle_stuck` output, and the workflow opens one issue for them
// (spec 209 A8), so a settle that stays stuck for days is seen.
//
//   node scripts/pr-settle.mjs [--dry-run [--ref <rev>]]
//     exit 0 settled or nothing to do, 1 refused or a file left pending, 3 push lost 3x,
//     64 --ref without --dry-run (or without its <rev>).
//     --ref rehearses another commit (a branch's HEAD) in place of origin/main; it never pushes.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { parseSpecChunks, SPEC_FILE } from './plan-sources.mjs'
import { runCheck } from './plan-check.mjs'
import { CLOSE_ID, parsePending, pendingFiles } from './plan/pending.mjs'
import { main as settle } from './plan/settle.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MAX_TRIES = 3
const REF_MISUSE = 'pr-settle: --ref is for a dry run only: node scripts/pr-settle.mjs --dry-run --ref <rev>'

const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

/** Every chunk id → its aliases, from the specs in `root`'s plan/. */
export function chunkAliases(root) {
  const dir = path.join(root, 'plan')
  const out = new Map()
  for (const name of fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => SPEC_FILE.test(n)) : []) {
    for (const c of parseSpecChunks(fs.readFileSync(path.join(dir, name), 'utf8').replace(/\r\n/g, '\n'))) {
      if (c.aliases.length) out.set(c.chunk, c.aliases)
    }
  }
  return out
}

/**
 * The PR that brought `file` onto HEAD's first-parent line: the subject of the first merge
 * there that holds the commit adding it (`Merge pull request #N from …`), or, for a commit on
 * the first-parent line itself, a squash subject's trailing `(#N)`. Null when neither says.
 */
export function prOf(cwd, file) {
  const c = git(['log', '-1', '--diff-filter=A', '--format=%H', '--', file], cwd)
  if (!c) return null
  const firstParent = git(['rev-list', '--first-parent', 'HEAD'], cwd).split('\n')
  if (firstParent.includes(c)) return /\(#(\d+)\)\s*$/.exec(git(['show', '-s', '--format=%s', c], cwd))?.[1] ?? null
  const brought = new Set(git(['rev-list', '--merges', '--ancestry-path', `${c}..HEAD`], cwd).split('\n').filter(Boolean))
  const merge = git(['rev-list', '--first-parent', '--merges', 'HEAD'], cwd).split('\n').filter((h) => brought.has(h)).at(-1)
  if (!merge) return null
  return /^Merge pull request #(\d+)\b/.exec(git(['show', '-s', '--format=%s', merge], cwd))?.[1] ?? /\(#(\d+)\)\s*$/.exec(git(['show', '-s', '--format=%s', merge], cwd))?.[1] ?? null
}

/**
 * ARCHIVE.md as Miserere writes it: each line `added` (settle's, `- <date> · <id> · <says> ·
 * <range>`) gains its chunk's `(alias: …)` after the id and ` (#<PR>)` after the range.
 *
 * @param {string} archive the file after settle.  @param {string[]} added the lines settle appended.
 * @param {Map<string, string[]>} aliases chunk id → aliases.  @param {Map<string, string>} prs chunk id → PR number.
 * @returns {string}
 */
export function shapeArchive(archive, added, aliases, prs) {
  const todo = new Set(added)
  return archive
    .split('\n')
    .map((line) => {
      if (!todo.has(line)) return line
      todo.delete(line)
      const m = /^- (\d{4}-\d{2}-\d{2}) · (\d{2,}\.\w+) · (.*)$/.exec(line)
      if (!m) return line
      const [, date, id, rest] = m
      const alias = aliases.get(id)?.length ? ` (alias: ${aliases.get(id).join(', ')})` : ''
      const pr = prs.get(id) && !/\(#\d+\)\s*$/.test(rest) ? ` (#${prs.get(id)})` : ''
      return `- ${date} · ${id}${alias} · ${rest}${pr}`
    })
    .join('\n')
}

/**
 * A spec with `closed` chunks out of every chunk line's needs. The kit's settle reads a needs
 * clause to the line's end, so it misses an id followed by Miserere's `· alias: …`, and
 * plan-check then refuses the settle for a need no spec lists.
 *
 * @param {string} spec  @param {Set<string>} closed chunk ids.
 * @returns {string}
 */
export function dropClosedNeeds(spec, closed) {
  return spec
    .split('\n')
    .map((line) => {
      const m = /^(- \[ \] \*\*.*· needs )([^·]*?)(\s*·.*)$/.exec(line)
      if (!m) return line
      const needs = m[2].split(/,\s*/).map((s) => s.trim())
      const kept = needs.filter((id) => !closed.has(id))
      return kept.length === needs.length ? line : `${m[1]}${kept.join(', ') || '—'}${m[3]}`
    })
    .join('\n')
}

/**
 * A roadmap with `closed` chunks' Held lines out. The kit's settle tidies only the Asap lane and the
 * table, so a Held line for a chunk a close just settled stays behind and plan-check refuses the
 * settle ("the Held lane names 177.3, which no spec lists"). A Held line headed by closed chunks
 * alone goes whole, with the lines it wraps onto; one that heads other chunks too is left.
 *
 * @param {string} readme  @param {Set<string>} closed chunk ids.
 * @returns {string}
 */
export function dropClosedHeld(readme, closed) {
  const lines = readme.split('\n')
  const out = []
  let held = false
  for (let i = 0; i < lines.length; i++) {
    if (/^\*\*Held\*\*/.test(lines[i])) held = true
    else if (/^(## |\*\*[^*]+\*\*)/.test(lines[i])) held = false
    const head = held ? /^- \*\*([^*]+)\*\*(?: · | |$)/.exec(lines[i]) : null
    if (head && head[1].split(/,\s*|\s+and\s+/).every((x) => closed.has(x))) {
      while (i + 1 < lines.length && /^ {2}\S/.test(lines[i + 1])) i++
      continue
    }
    out.push(lines[i])
  }
  return out.join('\n')
}

/** The plan lints the settle is held to, run in-process on `root`'s plan: failure messages. */
export function planLints(root) {
  const failures = []
  try {
    failures.push(...runCheck({ repoAbs: root }).failures.map((f) => `plan-check: ${f}`))
  } catch (err) {
    failures.push(`plan-check: ${String(err?.message ?? err).split('\n')[0]}`)
  }
  return failures
}

/** Settle's own subject for the files it settled (its 72-character rule). */
export function settleMessage(ids) {
  const message = `plan: settle ${ids.join(', ')}`
  return message.length > 72 ? ['-m', `plan: settle ${ids.length} pending files`, '-m', ids.join(', ')] : ['-m', message]
}

/**
 * One settle attempt in the worktree `wt` (detached at origin/main). Returns what happened;
 * on `settled` HEAD holds the settle commit, ready to push.
 *
 * @param {string} wt  @param {{ lint?: (root: string) => string[], log?: (s: string) => void }} [deps]
 * A refusal by settle itself (a hand, nothing settled, the lints made red) carries `stuck`: the
 * pending files that stay on main because of it (`settleStuck`).
 *
 * @returns {{ state: 'nothing' | 'settled' | 'refused', ids?: string[], left?: string[], held?: string[], stuck?: string[], reason?: string }}
 */
export function settleOnce(wt, { lint = planLints, log = console.log } = {}) {
  const files = pendingFiles(wt)
  if (!files.length) return { state: 'nothing' }
  const aliases = chunkAliases(wt)
  const prs = new Map()
  const idOf = new Map()
  for (const f of files) {
    let id = path.basename(f.file, '.md')
    try {
      id = parsePending(f.text, f.file).close ?? id
    } catch {
      // settle names what is wrong with it
    }
    idOf.set(f.file, id)
    const pr = prOf(wt, f.file)
    if (pr) prs.set(id, pr)
  }
  const before = lint(wt)
  const archiveFile = path.join(wt, 'plan', 'ARCHIVE.md')
  const archiveBefore = fs.existsSync(archiveFile) ? fs.readFileSync(archiveFile, 'utf8').replace(/\r\n/g, '\n') : ''
  const said = []
  const print = console.log
  console.log = (...line) => {
    said.push(line.join(' '))
    print(...line)
  }
  let code
  try {
    code = settle(['--no-commit'], { cwd: wt, owner: true })
  } finally {
    console.log = print
  }
  const all = files.map((f) => f.file)
  if (code === 2) return { state: 'refused', stuck: all, reason: `settle left lines for a hand (exit 2); the pending files stay: ${handLines(said).join('; ')}` }
  if (code !== 0 && code !== 1) return { state: 'refused', reason: `settle exited ${code}` }
  const ids = files.filter((f) => !fs.existsSync(path.join(wt, f.file))).map((f) => idOf.get(f.file))
  const left = files.filter((f) => fs.existsSync(path.join(wt, f.file))).map((f) => f.file)
  const held = heldLines(said)
  if (!ids.length) return { state: 'refused', stuck: left, reason: `settle settled nothing; these stay pending, each skip named above: ${left.join(', ')}${heldClause(held)}` }
  if (fs.existsSync(archiveFile)) {
    const after = fs.readFileSync(archiveFile, 'utf8').replace(/\r\n/g, '\n')
    const seen = new Set(archiveBefore.split('\n'))
    const added = after.split('\n').filter((l) => l && !seen.has(l))
    const shaped = shapeArchive(after, added, aliases, prs)
    if (shaped !== after) {
      fs.writeFileSync(archiveFile, shaped)
      git(['add', '--', 'plan/ARCHIVE.md'], wt)
    }
  }
  const closed = new Set(ids.filter((id) => CLOSE_ID.test(id)))
  const planDir = path.join(wt, 'plan')
  for (const name of fs.readdirSync(planDir).filter((n) => SPEC_FILE.test(n))) {
    const file = path.join(planDir, name)
    const spec = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
    const tidied = dropClosedNeeds(spec, closed)
    if (tidied !== spec) {
      fs.writeFileSync(file, tidied)
      git(['add', '--', `plan/${name}`], wt)
    }
  }
  const readmeFile = path.join(wt, 'plan', 'README.md')
  if (fs.existsSync(readmeFile)) {
    const readme = fs.readFileSync(readmeFile, 'utf8').replace(/\r\n/g, '\n')
    const tidied = dropClosedHeld(readme, closed)
    if (tidied !== readme) {
      fs.writeFileSync(readmeFile, tidied)
      git(['add', '--', 'plan/README.md'], wt)
    }
  }
  const was = new Set(before)
  const worse = lint(wt).filter((f) => !was.has(f))
  if (worse.length) return { state: 'refused', ids, stuck: all, reason: `the settle turns the plan lints red: ${worse[0].slice(0, 300)}` }
  git(['commit', '-q', ...settleMessage(ids)], wt)
  log(`pr-settle: settled ${ids.join(', ')}${prs.size ? ` (PRs ${[...new Set(prs.values())].map((n) => `#${n}`).join(', ')})` : ''}`)
  return { state: 'settled', ids, left, held }
}

/** Settle's lines that stopped it for a hand, shortened to what a reader acts on. */
function handLines(said) {
  return said.flatMap((l) => /^settle: (\S+ still names \S+?):/.exec(l)?.[1] ?? [])
}

/** Settle's lines naming a file it held back, and why. */
function heldLines(said) {
  return said.flatMap((l) => /^settle: (held back .*)$/.exec(l)?.[1] ?? [])
}

const heldClause = (held) => (held?.length ? `; ${held.join('; ')}` : '')

/**
 * What about a settle's result someone has to see, or null when it all went through.
 *
 * @param {{ state: string, ids?: string[], left?: string[], held?: string[], reason?: string }} r
 * @returns {string | null}
 */
export function settleFailure(r) {
  if (r.state === 'refused' || r.state === 'lost') return r.reason
  if (r.state === 'settled' && r.left?.length) return `settled ${r.ids.length} files, but ${r.left.length} stay pending, each skip named in the log: ${r.left.join(', ')}${heldClause(r.held)}`
  return null
}

/**
 * The pending files a settle will not apply (spec 209 A8): those a refusal by settle itself left
 * on main, or those a settle that landed skipped or held back. Empty for anything else: nothing
 * pending, a clean settle, a lost push, a settle that exited with a code of its own.
 *
 * @param {{ state: string, left?: string[], stuck?: string[] }} r
 * @returns {string[]}
 */
export function settleStuck(r) {
  if (r?.state === 'refused') return r.stuck ?? []
  if (r?.state === 'settled') return r.left ?? []
  return []
}

/**
 * Run a settle and report it for a workflow run: an `::error::` annotation on a failure, an
 * error thrown by the settle counting as one. Returns the failure, for the caller's exit code.
 *
 * A settle that will not apply (`settleStuck`) is also reported on its own (spec 209 A8): on
 * Actions, the step outputs `settle_stuck` (the pending files, space-separated) and
 * `settle_reason` (the failure, one line), and a summary line names the files, so
 * `pr-resolve.yml` can open one issue for it. Any other failure (an error, a lost push) leaves
 * both outputs unset. Nothing here changes the failure returned or what settle wrote.
 *
 * @param {() => { state: string, ids?: string[], left?: string[], stuck?: string[], reason?: string }} run
 * @param {(s: string) => void} [log]
 * @param {{ GITHUB_OUTPUT?: string, GITHUB_STEP_SUMMARY?: string }} [env]
 * @returns {string | null}
 */
export function reportSettle(run, log = console.log, env = process.env) {
  let failure
  let stuck = []
  try {
    const r = run()
    if (r.state === 'settled') log(`settle: pushed the settle of ${r.ids.join(', ')}`)
    failure = settleFailure(r)
    if (failure) stuck = settleStuck(r)
  } catch (err) {
    failure = `settle errored: ${String(err?.message ?? err).split('\n')[0]}`
  }
  if (!failure) return failure
  const oneLine = failure.replace(/\s*[\r\n]+\s*/g, ' ')
  log(`::error::pr-settle: ${oneLine}`)
  if (stuck.length) {
    if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, `settle_stuck=${stuck.join(' ')}\nsettle_reason=${oneLine}\n`)
    if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `**Settle will not apply:** ${stuck.map((f) => `\`${f}\``).join(', ')} stay pending on main. ${oneLine}\n\n`)
  }
  return failure
}

/**
 * Settle origin/`branch`'s pending files and push the result, in a throwaway worktree of
 * `root`. `dryRun` reports and pushes nothing. `ref` (dry runs only) rehearses that commit in
 * place of origin/`branch`.
 *
 * @param {{ root?: string, branch?: string, dryRun?: boolean, ref?: string, lint?: (root: string) => string[], log?: (s: string) => void }} [opts]
 * @returns {{ state: 'nothing' | 'settled' | 'refused' | 'lost', ids?: string[], left?: string[], reason?: string }}
 */
export function settleMain({ root = ROOT, branch = 'main', dryRun = false, ref, lint = planLints, log = console.log } = {}) {
  if (ref && !dryRun) throw new Error('pr-settle: --ref is for a dry run only')
  for (let i = 0; i < MAX_TRIES; i++) {
    git(['fetch', '-q', 'origin', branch], root)
    const wt = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-settle-wt-'))
    try {
      git(['worktree', 'add', '-q', '--detach', wt, ref ?? `origin/${branch}`], root)
      const r = settleOnce(wt, { lint, log })
      if (r.state !== 'settled' || dryRun) return r
      try {
        git(['push', '-q', 'origin', `HEAD:${branch}`], wt)
        return r
      } catch (err) {
        log(`pr-settle: push rejected (${String(err?.stderr ?? err?.message ?? err).split('\n')[0]}); fetching and settling again`)
      }
    } finally {
      try {
        git(['worktree', 'remove', '--force', wt], root)
      } catch {
        fs.rmSync(wt, { recursive: true, force: true })
        try {
          git(['worktree', 'prune'], root)
        } catch {
          // a throwaway runner
        }
      }
    }
  }
  return { state: 'lost', reason: `the push to ${branch} was rejected ${MAX_TRIES} times` }
}

function cli() {
  const dryRun = process.argv.includes('--dry-run')
  const at = process.argv.indexOf('--ref')
  const ref = at < 0 ? undefined : process.argv[at + 1]
  if (at >= 0 && (!dryRun || !ref || ref.startsWith('--'))) {
    console.error(REF_MISUSE)
    process.exitCode = 64
    return
  }
  const r = settleMain({ dryRun, ref })
  if (r.state === 'nothing') console.log('pr-settle: nothing pending')
  else if (r.state === 'settled') console.log(`pr-settle: ${dryRun ? '(dry run) would push' : 'pushed'} the settle of ${r.ids.length} files: ${r.ids.join(', ')}`)
  const failure = settleFailure(r)
  if (failure) console.log(`::error::pr-settle: ${failure}`)
  process.exitCode = r.state === 'lost' ? 3 : failure ? 1 : 0
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) cli()
