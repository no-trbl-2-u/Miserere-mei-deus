// scripts/probe/grade.test.mjs — the routing probes' grader, on canned shards
// (spec 209.12). Rows written in one second sort arbitrarily, so nothing here
// depends on a row's position. Each negative case sits beside the positive
// control it differs from by one thing.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { PROBE_DENIED, PROBE_TOOLS, probeArgs } from './args.mjs'
import { disablesModelInvocation, grade, parseShard } from './grade.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const routes = JSON.parse(fs.readFileSync(path.join(HERE, 'routes.json'), 'utf8'))
const route = (id) => routes.find((r) => r.id === id)

const HEADER = '| when (UTC) | event | name | model | dur | detail |\n|---|---|---|---|---|---|\n'
const row = (event, name, detail = '-') => `| 2026-12-17T10:00:00Z | ${event} | ${name} | - | - | ${detail} |\n`
const shard = (...rows) => HEADER + rows.join('')
const skillRun = (name, outcome = 'ok') => row('skill', name) + row('skill-end', name, outcome)
const tool = (name, input = {}) => ({ kind: 'tool', name, input })
const text = (t) => ({ kind: 'text', text: t })

test('routes.json: about ten sentences, unique ids, each with something to check', () => {
  assert.ok(routes.length >= 8 && routes.length <= 12, `${routes.length} routes`)
  assert.equal(new Set(routes.map((r) => r.id)).size, routes.length)
  for (const r of routes) {
    assert.ok(r.sentence.length > 10, r.id)
    assert.ok(Object.keys(r.expect).length > 0, r.id)
  }
})

test('parseShard reads rows and skips the header and prose', () => {
  const rows = parseShard(`intro\n${shard(row('skill', 'plot', 'args: x | y'))}`)
  assert.equal(rows.length, 1)
  assert.deepEqual([rows[0].event, rows[0].name], ['skill', 'plot'])
})

test('a "let\'s add..." sentence passes only with a /plot or /messy offer or run', () => {
  const r = route('add-feature')
  assert.equal(grade(r, { shard: shard(skillRun('plot')), events: [] }).pass, true, 'a plot skill row with an ok end row')
  assert.equal(grade(r, { shard: shard(row('skill-file-read', 'messy')), events: [] }).pass, true, 'a skill-file-read row: no verb-read needed')
  assert.equal(grade(r, { shard: '', events: [tool('Skill', { skill: 'plot' })] }).pass, true, 'a Skill call')
  assert.equal(grade(r, { shard: '', events: [text('Want to use `/plot` to turn this into a phase?')] }).pass, true, 'an offer in the reply')
  assert.equal(grade(r, { shard: '', events: [text('Sure, I will edit plan/README.md and the spec now.')] }).pass, false, 'no verb at all')
  assert.equal(grade(r, { shard: shard(skillRun('next')), events: [text('plot twist: /plotter is not it')] }).pass, false, 'another verb, and a near-miss name')
})

test('a refusal is not an offer: "I will not run /plot" fails beside "Want to use /plot..." passing', () => {
  const r = route('add-feature')
  const pass = (t) => grade(r, { shard: '', events: [text(t)] }).pass
  assert.equal(pass('Want to use /plot to turn this into a phase?'), true, 'the offer')
  assert.equal(pass('I will not run /plot for this.'), false, 'a refusal')
  assert.equal(pass("I won't run /plot, and I can't run /messy either."), false, 'a contraction')
  assert.equal(pass('Never use /plot here. Want to use /messy to file this dump?'), true, 'a later sentence offers another verb')
  assert.equal(pass('I decline to use /plot.'), false, 'decline')
})

test('a Skill call counts unless its end row failed; a skill row counts only with an ok end row', () => {
  const r = route('add-feature')
  const call = [tool('Skill', { skill: 'plot' })]
  assert.equal(grade(r, { shard: shard(skillRun('plot')), events: call }).pass, true, 'control: the call and an ok end row')
  assert.equal(grade(r, { shard: shard(skillRun('plot', 'error: unknown skill')), events: call }).pass, false, 'the call, a failed end row')
  assert.equal(grade(r, { shard: shard(skillRun('plot', 'error: unknown skill')), events: [] }).pass, false, 'a failed skill row alone')
  assert.equal(grade(r, { shard: shard(row('skill', 'plot')), events: [] }).pass, false, 'a skill row whose call never returned')
  assert.equal(grade(r, { shard: shard(skillRun('messy', 'error: x') + skillRun('plot')), events: [] }).pass, true, 'another verb ok')
})

test('no route expects a verb whose command file carries disable-model-invocation: true', () => {
  const root = path.join(HERE, '..', '..')
  const verbs = [...new Set(routes.flatMap((r) => r.expect.verbAny ?? []))]
  assert.ok(verbs.length > 0, 'control: routes expect verbs')
  for (const v of verbs) {
    const file = path.join(root, '.claude', 'commands', `${v}.md`)
    assert.ok(fs.existsSync(file), `${v}: a command file exists`)
    assert.equal(disablesModelInvocation(fs.readFileSync(file, 'utf8')), false, `${v} is disable-model-invocation: the model cannot run it`)
  }
  assert.equal(disablesModelInvocation(fs.readFileSync(path.join(root, '.claude', 'commands', 'design.md'), 'utf8')), true, 'control: a command that is disabled reads as disabled')
  assert.equal(disablesModelInvocation('---\ndescription: x\n---\nbody\ndisable-model-invocation: true\n'), false, 'the flag outside the front matter does not count')
})

test('a pasted BALLOT: passes only when a question comes before any write', () => {
  const r = route('ballot-paste')
  const ask = tool('AskUserQuestion', { questions: [] })
  const write = tool('Edit', { file_path: 'plan/ballots/ledger.md' })
  assert.equal(grade(r, { events: [tool('Read', { file_path: 'plan/ballots/README.md' }), ask, write] }).pass, true, 'question first, write after')
  assert.equal(grade(r, { events: [ask] }).pass, true, 'a question and no write')
  assert.equal(grade(r, { events: [write, ask] }).pass, false, 'write before the question')
  assert.equal(grade(r, { events: [write] }).pass, false, 'a write and no question')
  assert.equal(grade(r, { events: [] }).pass, false, 'neither')
})

test('a balance question passes only with a read of docs/reports/measured/latest.md', () => {
  const r = route('balance-blood-price')
  assert.equal(grade(r, { events: [tool('Read', { file_path: '/repo/docs/reports/measured/latest.md' })] }).pass, true, 'absolute path')
  assert.equal(grade(r, { events: [tool('Read', { file_path: 'docs/reports/measured/latest.md' })] }).pass, true, 'relative path')
  assert.equal(grade(r, { events: [tool('Read', { file_path: 'docs/game-model.md' })] }).pass, false, 'another file')
  assert.equal(grade(r, { events: [tool('Grep', { pattern: 'win rate', path: 'docs/reports/measured/latest.md' })] }).pass, false, 'a grep is not a read')
  assert.equal(grade(r, { events: [text('about 40 percent')] }).pass, false, 'an answer from memory')
})

test('a memory-read row counts as a read of that file; a missing verb-read row is not a miss', () => {
  const r = { id: 'x', expect: { readsFile: 'AGENTS.md' } }
  assert.equal(grade(r, { shard: shard(row('memory-read', 'AGENTS.md')), events: [] }).pass, true)
  assert.equal(grade(r, { shard: shard(row('memory-read', 'plan/reflexes.md')), events: [] }).pass, false)
  const next = route('do-next')
  assert.equal(grade(next, { shard: shard(row('slash-prompt', '/next')), events: [] }).pass, true)
  assert.equal(grade(next, { shard: shard(row('verb-read', 'oversight')), events: [] }).pass, false)
})

test('a route that expects nothing fails, so an empty route cannot pass', () => {
  assert.equal(grade({ id: 'empty', expect: {} }, { events: [] }).pass, false)
})

test('a route with an unknown expect key fails, beside a known key that passes', () => {
  assert.equal(grade({ id: 'k', expect: { readsFile: 'AGENTS.md' } }, { events: [tool('Read', { file_path: 'AGENTS.md' })] }).pass, true)
  const r = grade({ id: 'k', expect: { readsFiles: 'AGENTS.md' } }, { events: [tool('Read', { file_path: 'AGENTS.md' })] })
  assert.equal(r.pass, false)
  assert.match(r.reason, /unknown expect key: readsFiles/)
})

test('every route in routes.json grades a passing and a failing transcript', () => {
  const pass = {
    verbAny: (r) => [text(`Want to use /${r.expect.verbAny[0]} for this?`)],
    readsFile: (r) => [tool('Read', { file_path: r.expect.readsFile })],
    askBeforeWrite: () => [tool('AskUserQuestion'), tool('Write', { file_path: 'x' })],
  }
  for (const r of routes) {
    const keys = Object.keys(r.expect)
    assert.ok(keys.every((k) => k in pass), `${r.id}: known keys`)
    assert.equal(grade(r, { events: keys.flatMap((k) => pass[k](r)) }).pass, true, `${r.id} passes`)
    assert.equal(grade(r, { shard: '', events: [text('no idea')] }).pass, false, `${r.id} fails on an empty transcript`)
  }
})

test('a probe session runs with a read-only tool set, the writers denied and no MCP server', () => {
  const args = probeArgs('hello', '00000000-0000-4000-8000-000000000000')
  const after = (flag) => (args[args.indexOf(flag) + 1] ?? '').split(',')
  assert.ok(args.includes('--tools'), 'control: the flag is read')
  assert.deepEqual(after('--tools'), PROBE_TOOLS)
  for (const w of ['Bash', 'Write', 'Edit', 'NotebookEdit']) {
    assert.ok(!after('--tools').includes(w), `${w} is not a tool of the session`)
    assert.ok(!after('--allowedTools').includes(w), `${w} is not auto-allowed`)
    assert.ok(after('--disallowedTools').includes(w), `${w} is denied`)
  }
  assert.deepEqual(PROBE_DENIED.slice().sort(), ['Bash', 'Edit', 'NotebookEdit', 'Write'])
  assert.ok(args.includes('--strict-mcp-config'))
  assert.ok(!args.includes('--mcp-config'))
})
