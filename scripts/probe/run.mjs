#!/usr/bin/env node
// scripts/probe/run.mjs — `npm run probe`: runs each routes.json sentence in
// a headless Claude session and grades what it did (spec 209.12). By hand
// only, about ten model sessions a run: no workflow, loop tick or skill file
// runs it. A probe session gets only Read, Grep, Glob, Skill and
// AskUserQuestion (`--tools`), has Bash, Write, Edit and NotebookEdit denied
// and loads no MCP server (args.mjs), so a mistaken route cannot write.
// Run it from a terminal with no attended session open in this checkout: the
// telemetry hook keeps one per-project state file, and a probe session
// overwrites an attended session's tick start there.
//
//   npm run probe              every sentence
//   npm run probe -- <id> ...  only those ids
//   npm run probe -- --keep    keep each session's telemetry shard
import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { probeArgs } from './args.mjs'
import { grade } from './grade.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const args = process.argv.slice(2)
if (args.includes('--help')) {
  console.log('usage: npm run probe -- [--keep] [route id ...]\nRun from a terminal with no attended session open here: the telemetry hook shares one state file per project.')
  process.exit(0)
}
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
  const run = spawnSync('claude', probeArgs(route.sentence, sessionId), { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 10 * 60 * 1000 })
  const shard = shardOf(sessionId)
  const result = run.error || (run.status !== 0 && !run.stdout)
    ? { id: route.id, pass: false, reason: `session failed: ${run.error?.message ?? run.stderr.trim().slice(0, 200)}` }
    : grade(route, { shard, events: eventsOf(run.stdout) })
  if (!result.pass) failed++
  console.log(`${result.pass ? 'PASS' : 'FAIL'}  ${route.id}${result.reason ? `  ${result.reason}` : ''}`)
}
console.log(`${routes.length - failed}/${routes.length} passed`)
process.exit(failed ? 1 : 0)
