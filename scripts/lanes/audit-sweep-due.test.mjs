// Hermetic tests for the audit-sweep lane (spec 340, A8 and A9): a fixture queue, an injected GitHub and a
// fixed clock; no git, no network.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { SWEEP_FLOOR } from '../audit-sweep.mjs'
import { lanesOff, main as lanes, parseLanes } from '../plan/lanes.mjs'
import { main, sweepBranch, sweepPrs } from './audit-sweep-due.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SCRIPT = 'scripts/lanes/audit-sweep-due.mjs'
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8')
const now = () => new Date('2026-12-26T23:30:00-05:00') // the 27th in UTC
const BRANCH = 'loop/iterate-sweep-2026-12-27'

const title = (i) => `[tests] \`f${i}.mjs:1\`: finding ${i} (PR #${2400 + i} review, 2026-12-20)`
const queue = (n) => ['## Pending', '', ...Array.from({ length: n }, (_, i) => `### [ ] ${title(i)}\n- category: tests\n- detail: \`scripts/f${i}.mjs:1\`\n`)].join('\n')

/** Runs the script's main over `rows` rows with `prs` as GitHub's answer; `{ code, out, asked }`. */
function run({ rows, prs = [], ticked = [] }) {
  const out = []
  const asked = []
  const gh = (args) => {
    asked.push(args[1])
    if (prs instanceof Error) throw prs
    return JSON.stringify(prs)
  }
  const code = main({ read: () => queue(rows), gh, ticked: () => ticked, now, log: (s) => out.push(s) })
  return { code, out: out.join('\n'), asked }
}

test('A8: six rows and no sweep PR today is due (exit 0)', () => {
  assert.equal(SWEEP_FLOOR, 6)
  const r = run({ rows: 6 })
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /^due: 6 rows/)
  assert.deepEqual(r.asked, [`repos/{owner}/{repo}/pulls?state=all&per_page=100&head={owner}:${encodeURIComponent(BRANCH)}`], 'every state, the UTC day\'s branch')
})

test('A8: five rows is not due (exit 1), and GitHub is not asked', () => {
  const r = run({ rows: 5 })
  assert.equal(r.code, 1)
  assert.match(r.out, /^not due: 5 rows to pick, under the floor of 6/)
  assert.deepEqual(r.asked, [])
})

test('A8: a sweep PR from today in any state is not due (exit 1)', () => {
  for (const pr of [{ state: 'open' }, { state: 'closed', merged_at: '2026-12-27T01:00:00Z' }, { state: 'closed', merged_at: null }]) {
    const r = run({ rows: 12, prs: [{ ...pr, head: { ref: BRANCH } }] })
    assert.equal(r.code, 1, JSON.stringify(pr))
    assert.match(r.out, /already has a pull request/)
  }
})

test('A8: a PR from another day\'s sweep, or from a longer branch name, does not count', () => {
  const others = ['loop/iterate-sweep-2026-12-26', `${BRANCH}-again`].map((ref) => ({ state: 'closed', head: { ref } }))
  assert.equal(run({ rows: 6, prs: others }).code, 0)
})

test('a row an open PR ticks leaves the count', () => {
  const r = run({ rows: 6, ticked: [title(0)] })
  assert.equal(r.code, 1)
  assert.match(r.out, /5 rows to pick/)
})

test('when GitHub does not answer the lane is not due, whether it throws or answers no list', () => {
  const r = run({ rows: 12, prs: new Error('HTTP 502\nmore') })
  assert.equal(r.code, 1)
  assert.match(r.out, /GitHub did not say .*HTTP 502$/)
  assert.equal(run({ rows: 12, prs: { message: 'Not Found' } }).code, 1)
  assert.throws(() => sweepPrs(BRANCH, () => ''))
})

test('the script exits with what main decided: 1 on a machine with no gh', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, SCRIPT)], { encoding: 'utf8', env: { ...process.env, PATH: '', Path: '' } })
  assert.equal(r.status, 1, r.stderr)
  assert.match(r.stdout, /^not due: /)
})

test('the branch it looks for is the one the sweep lands from', () => {
  assert.equal(sweepBranch('2026-12-27'), BRANCH)
  assert.match(read('skills/iterate.lanes.md'), /git switch -c loop\/iterate-sweep-<date> origin\/main/)
})

/** `march pre` over the real lanes file and `bearings`, the `when` scripts answering `code`; so T turning the lane off fails nothing here. */
async function listed({ bearings = '', code = 0, asap = 'none' } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), 'audit-sweep-lane-'))
  try {
    for (const d of ['skills', 'plan']) mkdirSync(path.join(root, d))
    writeFileSync(path.join(root, 'skills/march.lanes.md'), read('skills/march.lanes.md'))
    writeFileSync(path.join(root, 'plan/bearings.md'), bearings)
    const out = []
    const ran = []
    await lanes(['march', 'pre', '--asap', asap], { root, log: (s) => out.push(s), check: (p) => (ran.push(p), code) })
    return { out: out.join('\n'), ran }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('A9: march pre lists the lane, and it runs only when its script exits 0', async () => {
  const lane = parseLanes(read('skills/march.lanes.md'), 'march').lanes.find((l) => l.name === 'audit-sweep')
  assert.ok(lane, 'skills/march.lanes.md holds the lane')
  assert.deepEqual([lane.hook, lane.when, lane.return], ['pre', `script ${SCRIPT}`, 'end-tick'])
  assert.match(lane.run, /`\/iterate sweep`/)
  assert.doesNotMatch(lane.run, /\/(plot|messy|pilot|heads-down)\b/)
  const due = await listed()
  assert.match(due.out, /^run audit-sweep · .*return: end-tick$/m)
  assert.ok(due.ran.includes(SCRIPT))
  assert.match((await listed({ code: 1 })).out, /^skip audit-sweep · when: script .*\(exit 1\)$/m)
})

test('A9: it yields to a ready Asap chunk', async () => {
  assert.match((await listed({ asap: 'ready' })).out, /^skip audit-sweep · yields to the Asap lane$/m)
})

test('A9: `Lanes off: audit-sweep` in the bearings drops it', async () => {
  const { out, ran } = await listed({ bearings: '## Loop knobs\n\n- Lanes off: audit-sweep\n' })
  assert.match(out, /^skip audit-sweep · off \(Lanes off in plan\/bearings\.md\)$/m)
  assert.equal(ran.includes(SCRIPT), false)
})

test('the bearings knob line names the switch without throwing it', () => {
  const line = /- AUDIT sweep: on\.[^]*?(?=\n- )/.exec(read('plan/bearings.md'))?.[0]
  assert.match(line ?? '', /`Lanes off: audit-sweep`/)
  assert.equal(lanesOff(line).size, 0)
})

test('the sweep lane lands from the branch the march lane looks for, and under an area loop-land accepts', async () => {
  const lane = readFileSync(path.join(ROOT, 'skills/iterate.lanes.md'), 'utf8')
  assert.match(lane, /git switch -c loop\/iterate-sweep-<date> origin\/main/)
  assert.match(lane, /the date being the UTC day\s+\(`date -u \+%F`\)/)
  assert.equal(sweepBranch('2026-12-26'), 'loop/iterate-sweep-2026-12-26')
  assert.match(lane, /--slug sweep-<date>[\s\S]*--area <landArea>/)
  const { LAND_AREA } = await import('../audit-sweep.mjs')
  const { AREAS } = await import('../loop-land.mjs')
  for (const [from, to] of Object.entries(LAND_AREA)) assert.ok(AREAS.includes(to), `${from} lands under ${to}`)
  assert.deepEqual(Object.keys(LAND_AREA).sort(), ['engine', 'loop', 'mobile', 'other'])
})
