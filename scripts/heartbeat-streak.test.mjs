// scripts/heartbeat-streak.test.mjs: runs the shell of the heartbeat's red-streak step (the local block in
// `.github/workflows/heartbeat.yml`) against a stub `gh` first on PATH, the way `scripts/pr-retro.test.mjs` stubs one.
// Three failed runs and no open issue make one `gh issue create`; two failed runs, or an open issue, make none.
//
//   node --test scripts/heartbeat-streak.test.mjs
//
// guard-test: the red-streak step already behaves this way in heartbeat.yml; this pins its three-red, two-red and open-issue outcomes.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const STEP = 'Alarm if a watched workflow is red three runs in a row'

function stepShell() {
  const lines = fs.readFileSync(path.join(ROOT, '.github/workflows/heartbeat.yml'), 'utf8').split('\n')
  const at = lines.findIndex((l) => l.trim() === `- name: ${STEP}`)
  assert.ok(at >= 0, 'the red-streak step is in heartbeat.yml')
  const run = lines.findIndex((l, i) => i > at && /^\s+run: \|\s*$/.test(l))
  assert.ok(run > at, 'the step has a block run:')
  const indent = lines[run + 1].match(/^\s*/)[0].length
  const body = []
  for (let i = run + 1; i < lines.length; i++) {
    if (lines[i].trim() !== '' && lines[i].match(/^\s*/)[0].length < indent) break
    body.push(lines[i].slice(indent))
  }
  return body.join('\n')
}

// The stub answers what the step's `--jq` would have printed: the red count for `run list`, the open-issue count for
// `issue list`, and logs every `issue create` argument vector on its own line.
const STUB = `#!/bin/sh
case "$1 $2" in
  "repo view") echo main ;;
  "run list") echo "$STUB_REDS" ;;
  "issue list") echo "$STUB_OPEN" ;;
  "issue create") printf '%s\\n' "$*" >> "$STUB_LOG" ;;
  *) echo "unexpected gh call: $*" >&2; exit 9 ;;
esac
`

function run({ reds, open, streak = 'pr-resolve' }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'heartbeat-streak-'))
  try {
    const bin = path.join(dir, 'bin')
    fs.mkdirSync(bin)
    fs.writeFileSync(path.join(bin, 'gh'), STUB, { mode: 0o755 })
    const script = path.join(dir, 'step.sh')
    fs.writeFileSync(script, stepShell())
    const log = path.join(dir, 'creates.log')
    const r = spawnSync('bash', ['-e', script], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, STREAK: streak, STUB_REDS: String(reds), STUB_OPEN: String(open), STUB_LOG: log },
    })
    const creates = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').split('\n').filter(Boolean) : []
    return { code: r.status, out: r.stdout + r.stderr, creates }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

test('three failed runs and no open issue make exactly one gh issue create', () => {
  const r = run({ reds: 3, open: 0 })
  assert.equal(r.code, 0, r.out)
  assert.equal(r.creates.length, 1)
  assert.match(r.creates[0], /^issue create --title Heartbeat: pr-resolve red 3 runs in a row --body /)
})

test('two failed runs make no gh issue create', () => {
  const r = run({ reds: 2, open: 0 })
  assert.equal(r.code, 0, r.out)
  assert.deepEqual(r.creates, [])
  assert.match(r.out, /pr-resolve: 2 of its newest 3 completed push runs on main are red/)
})

test('an open issue with that title makes no gh issue create', () => {
  const r = run({ reds: 3, open: 1 })
  assert.equal(r.code, 0, r.out)
  assert.deepEqual(r.creates, [])
})

test('each watched workflow in the streak list gets its own issue', () => {
  const r = run({ reds: 3, open: 0, streak: 'pr-resolve march' })
  assert.equal(r.creates.length, 2)
  assert.match(r.creates[1], /Heartbeat: march red 3 runs in a row/)
})
