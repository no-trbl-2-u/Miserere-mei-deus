// node --test scripts/pr-unstick.test.mjs
import assert from 'node:assert/strict'
import test from 'node:test'

import { checksGreen, decide, main } from './pr-unstick.mjs'

const REPO = 'no-trbl-2-u/Miserere-mei-deus'
const ok = (name, id) => ({ name, id, status: 'completed', conclusion: 'success' })

// Check runs as recorded for #2029 and #2032 (hand-built from the PRs' check lists).
const CHECKS_2029_GREEN = [ok('verify-mobile', 101), ok('verify-prose', 102), ok('verify-gate', 103), ok('review', 104)]
const CHECKS_2029_OLD = [
  { name: 'verify-mobile', id: 90, status: 'completed', conclusion: 'failure' },
  ok('verify-prose', 91),
]
const CHECKS_2032_GREEN = [ok('verify-mechanics', 201), ok('verify-prose', 202), ok('verify-gate', 203)]

const pr = (over = {}) => ({ number: 2029, state: 'open', head_sha: '6d4b68400', head_repo: REPO, labels: ['loop:pr', 'loop:pr-stuck'], ...over })
const input = (over = {}) => ({ repo: REPO, run: { head_sha: '6d4b68400', head_branch: 'loop/next-99.31' }, pr: pr(), checks: CHECKS_2029_GREEN, ...over })

test('A1: #2029 at 6d4b68400 and #2032 at 59ba8310d unstick', () => {
  const a = decide(input())
  assert.equal(a.unstick, true)
  assert.equal(a.pr, 2029)
  assert.equal(a.sha, '6d4b68400')
  const b = decide(input({
    run: { head_sha: '59ba8310d', head_branch: 'loop/next-99.32' },
    pr: pr({ number: 2032, head_sha: '59ba8310d' }),
    checks: CHECKS_2032_GREEN,
  }))
  assert.equal(b.unstick, true)
  assert.equal(b.pr, 2032)
})

test('A2: a run on an older head keeps the label (#2029 at fefec1aa5)', () => {
  const d = decide(input({ run: { head_sha: 'fefec1aa5', head_branch: 'loop/next-99.31' }, checks: CHECKS_2029_OLD }))
  assert.equal(d.unstick, false)
  assert.match(d.why, /fefec1aa5/)
})

test('A2: red, running and action_required checks keep the label', () => {
  for (const [status, conclusion] of [['completed', 'failure'], ['in_progress', null], ['queued', null], ['completed', 'action_required'], ['completed', 'timed_out']]) {
    const d = decide(input({ checks: [...CHECKS_2029_GREEN, { name: 'x', id: 5, status, conclusion }] }))
    assert.equal(d.unstick, false, `${status}/${conclusion}`)
    assert.ok(d.why.length > 0)
  }
})

test('A2: no stuck label, a fork, a non-loop PR, main, no PR, a closed PR all keep', () => {
  assert.equal(decide(input({ pr: pr({ labels: ['loop:pr'] }) })).unstick, false)
  assert.equal(decide(input({ pr: pr({ head_repo: 'someone/fork' }) })).unstick, false)
  assert.equal(decide(input({ pr: pr({ labels: ['loop:pr-stuck'] }) })).unstick, false)
  assert.equal(decide(input({ run: { head_sha: '6d4b68400', head_branch: 'main' } })).unstick, false)
  assert.equal(decide(input({ pr: null })).unstick, false)
  assert.equal(decide(input({ pr: pr({ state: 'closed' }) })).unstick, false)
})

test('A2: a cancelled check replaced by a later same-name success does not block; one nothing replaced does', () => {
  const cancelled = { name: 'verify-mobile', id: 50, status: 'completed', conclusion: 'cancelled' }
  assert.equal(checksGreen([cancelled, ok('verify-mobile', 60)]).ok, true)
  assert.equal(checksGreen([cancelled, ok('verify-mobile', 40)]).ok, false)
  assert.equal(checksGreen([cancelled, ok('verify-prose', 60)]).ok, false)
  assert.equal(decide(input({ checks: [cancelled] })).unstick, false)
})

test('a red or orphaned run replaced by a later same-name success does not block; a newer one does', () => {
  for (const [status, conclusion] of [['completed', 'failure'], ['completed', 'timed_out'], ['in_progress', null], ['queued', null]]) {
    const old = { name: 'verify-mobile', id: 50, status, conclusion }
    assert.equal(checksGreen([old, ok('verify-mobile', 60)]).ok, true, `${status}/${conclusion}`)
    assert.equal(checksGreen([old, ok('verify-mobile', 40)]).ok, false, `${status}/${conclusion} is the newest`)
    assert.equal(checksGreen([old, ok('verify-prose', 60)]).ok, false, `${status}/${conclusion}, another name`)
  }
})

test('no check runs at all keeps', () => {
  assert.equal(checksGreen([]).ok, false)
})

test('main reads the run, the PR and the head checks and prints the verdict', () => {
  const calls = []
  const api = (p) => {
    calls.push(p)
    if (p.includes('/actions/runs/')) return { head_sha: '6d4b68400', head_branch: 'loop/next-99.31' }
    if (p.includes('/pulls?')) return [{ number: 2029, state: 'open', head: { sha: '6d4b68400', repo: { full_name: REPO } }, labels: [{ name: 'loop:pr' }, { name: 'loop:pr-stuck' }] }]
    return { check_runs: CHECKS_2029_GREEN }
  }
  const out = []
  assert.equal(main(['--run', '1', '--repo', REPO], { gh: api, log: (l) => out.push(l) }), 0)
  assert.deepEqual(out, ['unstick 2029 6d4b68400'])
  assert.equal(main([], { gh: api, log: () => {} }), 2)
})
