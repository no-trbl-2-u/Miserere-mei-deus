// guard-test: the SkillOpt shim already enforces its call cap, forced model and fake replies; this pins that behaviour so a later edit cannot lose it
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const SHIM = join(dirname(fileURLToPath(import.meta.url)), 'skillopt', 'claude-shim.sh')

// A fake "real" CLI that writes its argv, one per line, to $ARGV_OUT.
function rig(cap, fake = false) {
  const dir = mkdtempSync(join(tmpdir(), 'shim-'))
  const real = join(dir, 'real-claude')
  writeFileSync(real, '#!/usr/bin/env bash\nprintf "%s\\n" "$@" >"$ARGV_OUT"\n')
  chmodSync(real, 0o755)
  const env = {
    PATH: process.env.PATH,
    SKILLTUNE_COUNTER: join(dir, 'count'),
    SKILLTUNE_CAP: String(cap),
    SKILLTUNE_REAL_CLAUDE: real,
    ARGV_OUT: join(dir, 'argv'),
    ...(fake ? { SKILLTUNE_FAKE: '1' } : {}),
  }
  const run = (...args) => spawnSync('bash', [SHIM, ...args], { env, encoding: 'utf8', input: '' })
  const argv = () => readFileSync(env.ARGV_OUT, 'utf8').trim().split('\n')
  const count = () => readFileSync(env.SKILLTUNE_COUNTER, 'utf8').trim()
  return { run, argv, count }
}

test('the shim runs calls up to the cap, then refuses with exit 97 and no model call', () => {
  const r = rig(2)
  assert.equal(r.run('-p', 'one').status, 0)
  assert.equal(r.run('-p', 'two').status, 0)
  const before = r.argv()
  const refused = r.run('-p', 'three')
  assert.equal(refused.status, 97)
  assert.match(refused.stderr, /cap of 2 model calls reached/)
  assert.equal(r.count(), '2')
  assert.deepEqual(r.argv(), before, 'the refused call never reached the real CLI')
})

test('the shim strips any --model and forces sonnet', () => {
  const a = rig(5)
  a.run('--model', 'opus', '-p', 'x')
  assert.deepEqual(a.argv(), ['-p', 'x', '--model', 'sonnet'])
  const b = rig(5)
  b.run('--model=opus', '-p', 'x')
  assert.deepEqual(b.argv(), ['-p', 'x', '--model', 'sonnet'])
})

test('after `--` the shim leaves the prompt alone and puts the model before it', () => {
  const r = rig(5)
  r.run('-p', '--', '--model', 'prompt text')
  assert.deepEqual(r.argv(), ['-p', '--model', 'sonnet', '--', '--model', 'prompt text'])
})

test('SKILLTUNE_FAKE answers each call kind with no model call, and still counts', () => {
  const r = rig(5, true)
  assert.match(r.run('--output-format', 'json').stdout, /"type":"result"/)
  assert.equal(r.run('--output-format', 'text').stdout.trim(), 'A')
  assert.match(r.run('--output-format', 'text', '--', 'q').stdout, /<answer>/)
  assert.equal(r.count(), '3')
  assert.throws(() => r.argv(), { code: 'ENOENT' }, 'fake mode never reached the real CLI')
})
