// scripts/pr-gate.test.mjs — pins `decideGate` in `scripts/pr-gate.mjs`
// (phase RV1a A2, phase LG1b A2): the `verify-gate` decision on recorded
// facts. Green on a mechanics-only PR where `verify-mobile` never ran, red
// when a triggered `verify-*` is red, red on a path no filter owns (named
// with the filter nearest it), nothing to run on a bookkeeping-only diff,
// and a wait while a run is pending.
//
//   node --test scripts/pr-gate.test.mjs

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { parseWorkflowFilter } from './eval/ledger-lib.mjs'
import { RETRY_WINDOW_MINUTES, WAIT_CAP_MINUTES, decideGate, decideTimeout, describe, latestByWorkflow, nearestOwner, patternDir, waitForGate } from './pr-gate.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const WF = path.join(ROOT, '.github/workflows')
// The live filters, so a path moved in or out of a verify-* changes these facts too.
const WORKFLOWS = fs.readdirSync(WF).filter((f) => /^verify-.*\.yml$/.test(f)).sort()
  .map((file) => ({ file, ...parseWorkflowFilter(fs.readFileSync(path.join(WF, file), 'utf8')) }))
  .filter((w) => w.paths !== null)

const run = (file, conclusion, createdAt = '2026-10-16T10:00:00Z') => ({
  path: `.github/workflows/${file}`, status: conclusion ? 'completed' : 'in_progress', conclusion, createdAt,
})

test('the live verify-* filters parse', () => {
  assert.deepEqual(WORKFLOWS.map((w) => w.file), ['verify-art-department.yml', 'verify-drift.yml', 'verify-mechanics.yml', 'verify-mobile.yml', 'verify-prose.yml', 'verify-root.yml'])
  for (const w of WORKFLOWS) assert.ok(w.paths.length > 0, w.file)
})

test('mechanics-only diff, verify-mobile never ran: green', () => {
  const d = decideGate(['axiomancer-mechanics/src/Combat/x.ts'], WORKFLOWS, [run('verify-mechanics.yml', 'success')])
  assert.equal(d.state, 'green')
  assert.deepEqual(d.triggered, ['verify-mechanics.yml'])
  assert.deepEqual(d.unowned, [])
})

test('a red triggered verify-* is red, even while another is still running', () => {
  const files = ['axiomancer-mechanics/src/Combat/x.ts', 'axiomancer-mobile/app/x.tsx']
  const d = decideGate(files, WORKFLOWS, [run('verify-mechanics.yml', 'failure'), run('verify-mobile.yml', null)])
  assert.equal(d.state, 'red')
  assert.deepEqual(d.failed, [{ file: 'verify-mechanics.yml', conclusion: 'failure' }])
  for (const c of ['cancelled', 'timed_out', 'action_required', 'startup_failure']) {
    assert.equal(decideGate(files.slice(0, 1), WORKFLOWS, [run('verify-mechanics.yml', c)]).state, 'red', c)
  }
})

test('an owned path: scripts/ and .github/ are verify-root\'s, so the gate waits on it', () => {
  const files = ['scripts/pr-gate.mjs', '.github/workflows/pr-review.yml', 'skills/march.md', 'AGENTS.md', 'plan/x.md']
  const d = decideGate(files, WORKFLOWS, [])
  assert.deepEqual(d.unowned, [])
  assert.deepEqual(d.triggered, ['verify-root.yml'])
  assert.equal(d.state, 'wait')
  assert.equal(decideGate(files, WORKFLOWS, [run('verify-root.yml', 'success')]).state, 'green')
})

test('an unowned path is red even with every triggered run green, and names no owner when none shares its directory', () => {
  const d = decideGate(['tmp-images/doors/a.png', 'axiomancer-mobile/app/x.tsx'], WORKFLOWS, [run('verify-mobile.yml', 'success')])
  assert.equal(d.state, 'red')
  assert.deepEqual(d.failed, [])
  assert.deepEqual(d.unowned, [{ path: 'tmp-images/doors/a.png', nearest: null }])
  const text = describe(d)
  assert.match(text, /^verify-gate: red/)
  assert.match(text, /`tmp-images\/doors\/a\.png`: no `verify-\*` filter shares its directory/)
})

test('an unowned path names the workflow whose filter is nearest by directory', () => {
  const fixture = [
    { file: 'verify-a.yml', paths: ['axiomancer-mobile/app/**', 'scripts/a.mjs'] },
    { file: 'verify-b.yml', paths: ['axiomancer-mobile/state/presenters/*.copy.ts', '!axiomancer-mobile/state/x/**'] },
  ]
  const d = decideGate(['axiomancer-mobile/state/presenters/x.ts', 'axiomancer-mobile/lib/y.ts', 'scripts/b.mjs', 'new-dir/z.md'], fixture, [])
  assert.equal(d.state, 'red')
  assert.deepEqual(d.unowned.map((u) => [u.path, u.nearest?.file ?? null]), [
    ['axiomancer-mobile/state/presenters/x.ts', 'verify-b.yml'],
    ['axiomancer-mobile/lib/y.ts', 'verify-a.yml'],
    ['scripts/b.mjs', 'verify-a.yml'],
    ['new-dir/z.md', null],
  ])
  assert.match(describe(d), /`axiomancer-mobile\/state\/presenters\/x\.ts`: extend `verify-b\.yml` \(nearest entry by directory: `axiomancer-mobile\/state\/presenters\/\*\.copy\.ts`\)/)
})

test('patternDir and nearestOwner read the literal directory, skipping negations', () => {
  assert.deepEqual(patternDir('axiomancer-mobile/**'), ['axiomancer-mobile'])
  assert.deepEqual(patternDir('axiomancer-mobile/state/presenters/*.copy.ts'), ['axiomancer-mobile', 'state', 'presenters'])
  assert.deepEqual(patternDir('*'), [])
  assert.deepEqual(patternDir('a/*/b/**'), ['a'])
  assert.equal(nearestOwner('x/y/z.md', [{ file: 'verify-n.yml', paths: ['!x/y/**'] }]), null)
  assert.equal(nearestOwner('top.md', [{ file: 'verify-n.yml', paths: ['x/**'] }]), null)
})

test('the live tree: every tracked path is owned or bookkeeping, except the known unowned tmp-images/', () => {
  const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean)
  const unowned = decideGate(tracked, WORKFLOWS, []).unowned.map((u) => u.path.split('/')[0])
  assert.deepEqual([...new Set(unowned)], ['tmp-images'])
})

test('a bookkeeping-only diff: green, no suite to run', () => {
  const d = decideGate(['plan/CRITIQUE.md', 'telemetry/2026-10-16_x.md', 'docs/reports/eval/latest.md'], WORKFLOWS, [])
  assert.equal(d.state, 'green')
  assert.deepEqual(d.unowned, [])
  assert.deepEqual(d.triggered, [])
})

test('a triggered run that is pending or not yet created: wait', () => {
  const files = ['axiomancer-mobile/app/x.tsx']
  assert.equal(decideGate(files, WORKFLOWS, []).state, 'wait')
  const d = decideGate(files, WORKFLOWS, [run('verify-mobile.yml', null)])
  assert.equal(d.state, 'wait')
  assert.deepEqual(d.pending, ['verify-mobile.yml'])
})

test('a re-run replaces the run it repeats', () => {
  const runs = [run('verify-mobile.yml', 'failure', '2026-10-16T10:00:00Z'), run('verify-mobile.yml', 'success', '2026-10-16T11:00:00Z')]
  assert.equal(latestByWorkflow(runs).get('verify-mobile.yml').conclusion, 'success')
  assert.equal(decideGate(['axiomancer-mobile/app/x.tsx'], WORKFLOWS, runs).state, 'green')
  assert.equal(decideGate(['axiomancer-mobile/app/x.tsx'], WORKFLOWS, [...runs].reverse()).state, 'green', 'order-free')
})

test('a skipped run passes; a workflow the diff did not trigger is ignored even when red', () => {
  assert.equal(decideGate(['axiomancer-mobile/app/x.tsx'], WORKFLOWS, [run('verify-mobile.yml', 'skipped')]).state, 'green')
  assert.equal(decideGate(['axiomancer-mobile/app/x.tsx'], WORKFLOWS, [run('verify-mobile.yml', 'success'), run('verify-drift.yml', 'failure')]).state, 'green')
})

test('describe names what the gate waited on, what failed and that no path is unowned', () => {
  const d = decideGate(['axiomancer-mechanics/src/x.ts', 'scripts/a.mjs'], WORKFLOWS, [run('verify-mechanics.yml', 'failure')])
  const text = describe(d)
  assert.match(text, /^verify-gate: red/)
  assert.match(text, /red: verify-mechanics\.yml \(failure\)/)
  assert.match(text, /waiting on: verify-root\.yml/)
  assert.match(text, /unowned paths: none/)
})

test('a verify-* that never finishes is re-run once on the same head, then the gate fails', () => {
  const retried = new Set()
  const d = decideGate(['axiomancer-mechanics/src/x.ts'], WORKFLOWS, [run('verify-mechanics.yml', null)])
  assert.deepEqual(d.pending, ['verify-mechanics.yml'])
  // first timeout: one retry
  const first = decideTimeout(d.pending, retried)
  assert.deepEqual(first, { action: 'retry', files: ['verify-mechanics.yml'] })
  for (const f of first.files) retried.add(f)
  // second timeout on the same workflow: fail
  assert.deepEqual(decideTimeout(d.pending, retried), { action: 'fail', files: [] })
  // a workflow still pending that has not had its retry gets its own
  assert.deepEqual(decideTimeout(['verify-mechanics.yml', 'verify-root.yml'], retried), { action: 'retry', files: ['verify-root.yml'] })
})

test('the verify-gate job may cancel and re-run a hung verify-* run (actions: write)', () => {
  const yml = fs.readFileSync(new URL('../.github/workflows/pr-review.yml', import.meta.url), 'utf8')
  const job = yml.split(/\n  verify-gate:\n/)[1].split(/\n  [a-z-]+:\n/)[0]
  assert.match(job, /\n    permissions:\n(?:      [a-z-]+: [a-z]+\n)*      actions: write\n/)
})

// --- waitForGate: the retry path on a fake clock and fake gh ------------------

const MIN = 60000
/** A harness: `script(now)` gives the runs each poll sees; every cancel, rerun, report and sleep is recorded. */
function harness(script, over = {}) {
  let t = 0
  const calls = { cancel: [], rerun: [], reports: [], sleeps: [], logs: [] }
  const deps = {
    files: ['axiomancer-mechanics/src/x.ts'],
    workflows: WORKFLOWS,
    head: 'abc',
    cap: 45 * MIN,
    retryCap: 10 * MIN,
    interval: 30000,
    listRuns: () => script(t, calls),
    cancel: (id) => calls.cancel.push(id),
    rerun: (id) => calls.rerun.push(id),
    sleep: async (ms) => { calls.sleeps.push(ms); t += ms },
    now: () => t,
    report: (x) => calls.reports.push(x),
    log: (x) => calls.logs.push(x),
    ...over,
  }
  return { deps, calls, clock: () => t }
}
const rootGreen = { id: 9, attempt: 1, path: '.github/workflows/verify-root.yml', status: 'completed', conclusion: 'success', createdAt: '2026-10-16T10:00:00Z' }
const hung = (extra = {}) => ({ id: 7, attempt: 1, path: '.github/workflows/verify-mechanics.yml', status: 'in_progress', conclusion: null, createdAt: '2026-10-16T10:00:00Z', ...extra })

test('waitForGate: a hung run is cancelled and re-run by id once, the re-run attempt is watched and the gate goes green', async () => {
  const h = harness((t, calls) => {
    if (calls.rerun.length === 0) return [rootGreen, hung()]
    // right after the cancel the API still shows the old attempt as cancelled; the re-run is attempt 2
    if (t < 47 * MIN) return [rootGreen, hung({ status: 'completed', conclusion: 'cancelled' })]
    return [rootGreen, hung({ attempt: 2, status: 'completed', conclusion: 'success' })]
  })
  assert.equal(await waitForGate(h.deps), 0)
  assert.deepEqual(h.calls.cancel, [7])
  assert.deepEqual(h.calls.rerun, [7])
  assert.match(h.calls.reports.join('\n'), /verify-mechanics\.yml never finished in 45 minutes.*re-run once/)
  assert.match(h.calls.reports.at(-1), /verify-gate: green/)
})

test('waitForGate: the stale cancelled attempt read right after the cancel never turns the gate red, and the poll sleeps first', async () => {
  const h = harness((t, calls) => (calls.rerun.length === 0 ? [rootGreen, hung()]
    : t < 47 * MIN ? [rootGreen, hung({ status: 'completed', conclusion: 'cancelled' })]
      : [rootGreen, hung({ attempt: 2, status: 'completed', conclusion: 'success' })]))
  await waitForGate(h.deps)
  assert.ok(!h.calls.reports.some((r) => /verify-gate: red/.test(r)), 'no red report')
  // the sleep after the retry step is the interval, not a skipped one
  assert.ok(h.calls.sleeps.includes(15000))
  assert.ok(h.calls.sleeps.filter((ms) => ms === 30000).length >= 89, 'polled every interval through the cap')
})

test('waitForGate: a run that already completed is re-run without a cancel; a path is matched by its file name', async () => {
  const h = harness((t, calls) => {
    // a run the API lists as queued under a nested-looking path still matches `/verify-mechanics.yml`
    if (calls.rerun.length === 0) return [rootGreen, hung({ status: 'queued', path: 'org/repo/.github/workflows/verify-mechanics.yml' })]
    return [rootGreen, hung({ attempt: 2, status: 'completed', conclusion: 'success' })]
  })
  assert.equal(await waitForGate(h.deps), 0)
  assert.deepEqual(h.calls.rerun, [7])
  // a lookalike name must not match
  const h2 = harness(() => [rootGreen, hung({ path: '.github/workflows/not-verify-mechanics.yml' })])
  assert.equal(await waitForGate(h2.deps), 1)
  assert.deepEqual(h2.calls.rerun, [])
})

test('waitForGate: the retry window is its own, shorter one, and a second hang fails with the report', async () => {
  const h = harness((t, calls) => (calls.rerun.length === 0 ? [rootGreen, hung()] : [rootGreen, hung({ attempt: 2 })]))
  assert.equal(await waitForGate(h.deps), 1)
  assert.deepEqual(h.calls.rerun, [7], 'one re-run only')
  assert.deepEqual(h.calls.cancel, [7])
  const total = h.clock()
  assert.ok(total > 55 * MIN && total < 57 * MIN, `total ${total / MIN} min is cap + retry window`)
  assert.match(h.calls.reports.at(-1), /gave up after 45 minutes and a 10-minute window/)
})

test('waitForGate: a workflow whose run never appeared is not re-run and fails on the next timeout', async () => {
  const h = harness(() => [rootGreen])
  assert.equal(await waitForGate(h.deps), 1)
  assert.deepEqual(h.calls.rerun, [])
})

test('waitForGate: a failed re-run is logged and the gate still fails after the window', async () => {
  const h = harness(() => [rootGreen, hung()], { rerun: () => { throw new Error('403 forbidden\nmore') } })
  assert.equal(await waitForGate(h.deps), 1)
  assert.ok(h.calls.logs.some((l) => /could not re-run verify-mechanics\.yml: 403 forbidden$/.test(l)))
})

test('the cap and the one re-run window fit the verify-gate job timeout with margin', () => {
  const yml = fs.readFileSync(new URL('../.github/workflows/pr-review.yml', import.meta.url), 'utf8')
  const job = yml.split(/\n  verify-gate:\n/)[1].split(/\n  [a-z-]+:\n/)[0]
  const limit = Number(job.match(/timeout-minutes: (\d+)/)[1])
  assert.ok(WAIT_CAP_MINUTES + RETRY_WINDOW_MINUTES + 4 <= limit, `${WAIT_CAP_MINUTES}+${RETRY_WINDOW_MINUTES} in ${limit}`)
})
