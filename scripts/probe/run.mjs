#!/usr/bin/env node
// scripts/probe/run.mjs — `npm run probe`: runs each routes.json sentence in
// a headless Claude session and grades what it did (spec 209.12). By hand
// only, about ten model sessions a run: no workflow, loop tick or skill file
// runs it. Writes are not allowed in a probe session (only reads, Skill and
// AskUserQuestion), so a mistaken route cannot change the tree.
//
//   npm run probe              every sentence
//   npm run probe -- <id> ...  only those ids
//   npm run probe -- --keep    keep each session's telemetry shard
import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { grade } from './grade.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const args = process.argv.slice(2)
const keep = args.includes('--keep')
const only = args.filter((a) => !a.startsWith('--'))
const routes = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/probe/routes.json'), 'utf8')).filter((r) => !only.length || only.includes(r.id))
if (!routes.length) {
  console.error(`no route matches: ${only.join(' ')}`)
  process.exit(2)
}

function eventsOf(stdout) {
  const events = []
  for (const line of stdout.split('\n')) {
    let msg
    try { msg = JSON.parse(line) } catch { continue }
    if (msg.type !== 'assistant') continue
    for (const b of msg.message?.content ?? []) {
      if (b.type === 'tool_use') events.push({ kind: 'tool', name: b.name, input: b.input })
      else if (b.type === 'text') events.push({ kind: 'text', text: b.text })
    }
  }
  return events
}

function shardOf(sessionId) {
  const dir = path.join(ROOT, 'telemetry')
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(`_${sessionId}.md`)) : []
  const text = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n')
  if (!keep) for (const f of files) fs.rmSync(path.join(dir, f))
  return text
}

let failed = 0
for (const route of routes) {
  const sessionId = randomUUID()
  const run = spawnSync('claude', [
    '-p', route.sentence,
    '--session-id', sessionId,
    '--output-format', 'stream-json', '--verbose',
    '--allowedTools', 'Read,Grep,Glob,Skill,AskUserQuestion',
    '--max-turns', '8',
  ], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 10 * 60 * 1000 })
  const result = run.error || (run.status !== 0 && !run.stdout)
    ? { id: route.id, pass: false, reason: `session failed: ${run.error?.message ?? run.stderr.trim().slice(0, 200)}` }
    : grade(route, { shard: shardOf(sessionId), events: eventsOf(run.stdout) })
  if (!result.pass) failed++
  console.log(`${result.pass ? 'PASS' : 'FAIL'}  ${route.id}${result.reason ? `  ${result.reason}` : ''}`)
}
console.log(`${routes.length - failed}/${routes.length} passed`)
process.exit(failed ? 1 : 0)
