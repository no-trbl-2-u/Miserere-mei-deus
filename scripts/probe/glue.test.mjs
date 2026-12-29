// scripts/probe/glue.test.mjs — the probe runner's glue (spec 210.16): the
// stream-json reader on a fixture, the shard reader on a temp directory, and
// the pin that run.mjs starts `claude` only with a list built by `probeArgs`.
// Never runs the probe itself.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { claudeStarts, eventsOf, isProbeArgsCall, shardOf } from './glue.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))

const STREAM = [
  { type: 'system', subtype: 'init', session_id: 's' },
  { type: 'assistant', message: { content: [{ type: 'text', text: 'Routing.' }, { type: 'tool_use', name: 'Skill', input: { skill: 'next' } }] } },
  { type: 'user', message: { content: [{ type: 'tool_result', content: 'ok' }] } },
  { type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Read', input: { file_path: 'a.md' } }, { type: 'thinking', thinking: 'x' }] } },
  { type: 'result', subtype: 'success' },
].map((m) => JSON.stringify(m)).join('\n')

test('eventsOf keeps assistant tool calls and text, in order, and nothing else', () => {
  assert.deepEqual(eventsOf(STREAM), [
    { kind: 'text', text: 'Routing.' },
    { kind: 'tool', name: 'Skill', input: { skill: 'next' } },
    { kind: 'tool', name: 'Read', input: { file_path: 'a.md' } },
  ])
})

test('eventsOf skips lines that are not JSON, blank lines and a null line', () => {
  const noisy = `warning: not json\n\n${STREAM}\nnull\n{"type":"assistant"}\n`
  assert.equal(eventsOf(noisy).length, 3)
  assert.deepEqual(eventsOf(''), [])
})

function tmpShards(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-glue-'))
  for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), body)
  return dir
}

test('shardOf reads only the session\'s shard files and removes them unless kept', () => {
  const dir = tmpShards({
    '2026-12-17_aaa.md': 'mine\n',
    '2026-12-18_aaa.md': 'mine too\n',
    '2026-12-17_bbb.md': 'other session\n',
    '2026-12-17_aaa.md.bak': 'not a shard\n',
    'legacy.md': 'no id\n',
  })
  try {
    assert.equal(shardOf('aaa', { dir, keep: true }), 'mine\n\nmine too\n')
    assert.deepEqual(fs.readdirSync(dir).sort(), ['2026-12-17_aaa.md', '2026-12-17_aaa.md.bak', '2026-12-17_bbb.md', '2026-12-18_aaa.md', 'legacy.md'], 'keep leaves every file')
    assert.equal(shardOf('aaa', { dir }), 'mine\n\nmine too\n')
    assert.deepEqual(fs.readdirSync(dir).sort(), ['2026-12-17_aaa.md.bak', '2026-12-17_bbb.md', 'legacy.md'], 'only the session\'s shards are removed')
    assert.equal(shardOf('aaa', { dir }), '', 'a second read finds nothing')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('shardOf on a missing directory is the empty string', () => {
  assert.equal(shardOf('aaa', { dir: path.join(os.tmpdir(), 'probe-glue-no-such-dir') }), '')
})

// --- the pin: `claude` starts only with probeArgs(...) -----------------------

const RUN = fs.readFileSync(path.join(HERE, 'run.mjs'), 'utf8')

const argsStarts = (src) => claudeStarts(src).map((s) => s.args)
const allBuiltByProbeArgs = (src) => {
  const starts = claudeStarts(src)
  return starts.length > 0 && starts.every((s) => isProbeArgsCall(s.args))
}

test('run.mjs starts claude exactly once, with an argument list built by probeArgs', () => {
  assert.equal(claudeStarts(RUN).length, 1, 'one claude start')
  assert.ok(allBuiltByProbeArgs(RUN), `claude args: ${argsStarts(RUN).join(' | ')}`)
  assert.match(RUN, /import \{ probeArgs \} from '\.\/args\.mjs'/)
})

test('the pin fails a runner that passes a literal array, a local list or a command string', () => {
  const swapped = RUN.replace('probeArgs(route.sentence, sessionId)', "['-p', route.sentence]")
  assert.notEqual(swapped, RUN, 'control: the fixture copy changed')
  assert.ok(!allBuiltByProbeArgs(swapped), 'a literal array fails')
  assert.ok(!allBuiltByProbeArgs(RUN.replace('probeArgs(route.sentence, sessionId)', 'myArgs')), 'a local list fails')
  assert.ok(!allBuiltByProbeArgs("execSync('claude -p hi')"), 'a whole command string fails')
  assert.ok(!allBuiltByProbeArgs(`${RUN}\nspawn("claude", ['-p', 'x'])`), 'a second, unguarded start fails')
  assert.ok(!allBuiltByProbeArgs('// nothing starts claude here'), 'no start at all fails')
  assert.ok(allBuiltByProbeArgs("spawnSync('claude', probeArgs(a, b), {})"), 'control: a guarded start passes')
})

test('the pin sees a second start on one line and anything added to the probeArgs list', () => {
  const two = "spawn('claude', probeArgs(a, b)); spawn('claude', ['-p', 'x'])"
  assert.deepEqual(argsStarts(two), ['probeArgs(a, b)', "['-p', 'x']"])
  assert.ok(!allBuiltByProbeArgs(two))
  assert.ok(!allBuiltByProbeArgs("spawn('claude', probeArgs(a, b).concat(['--x']))"), 'concat fails')
  assert.ok(!allBuiltByProbeArgs("spawn('claude', probeArgs(a) ?? more(b))"), 'a fallback fails')
  assert.ok(!allBuiltByProbeArgs("const BIN = 'claude'\nspawn(BIN, ['-p'])"), 'a named command fails')
  assert.ok(allBuiltByProbeArgs("spawn('claude', probeArgs(f(a), ')'), {})"), 'control: nested parens')
})

test('the pin finds claude given by a path, and no .claude directory', () => {
  for (const command of ["'/usr/bin/claude'", '`${bin}/claude`', "'./claude'", '"/opt/x/claude -p hi"']) {
    assert.deepEqual(claudeStarts(`spawn(${command}, ['-p'])`), [{ command, args: "['-p']" }], command)
  }
  for (const dir of ["'.claude'", "'x/.claude'", "'/home/u/.claude'", "'.claude/settings.json'", "'x/claude/y'", "'x/notclaude'"]) {
    assert.deepEqual(claudeStarts(`join(${dir}, 'a')`), [], dir)
  }
})

test('the pin ignores comments, and a comment opener inside a string hides nothing', () => {
  assert.equal(claudeStarts("/* 'claude' */ x() // spawn('claude')\n/*\n 'claude'\n*/").length, 0)
  const hidden = "const a = 'src/**'; spawn('claude', ['-p']); const b = '**/x'"
  assert.deepEqual(argsStarts(hidden), ["['-p']"])
})
