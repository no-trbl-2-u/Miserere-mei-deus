// scripts/retro-text.test.mjs — spec 207.2 (A2, A3): the Retro is one text
// (the "Retro" note of skills/march.lanes.md); every verb that opens a pull
// request or writes a pending close points at it by its real path; the token
// list lives there, in plan/pending/README.md and in skills/next.md Step 6
// only. Beside scripts/loop-pr.test.mjs.
//
//   node --test scripts/retro-text.test.mjs

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const LANES = 'skills/march.lanes.md'
const ls = (dir) => fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.md')).map((f) => `${dir}/${f}`)
const verbFiles = [...ls('skills'), ...ls('skills/next'), ...ls('.claude/commands')]

function walk(dir) {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name.endsWith('.md') ? [`${dir}/${e.name}`] : [])
}

/** The "Retro" note: from its `### Retro` heading to the next `###`. */
function retroSection() {
  const t = read(LANES)
  const at = t.indexOf('\n### Retro\n')
  assert.ok(at >= 0, 'skills/march.lanes.md has a "### Retro" note')
  const rest = t.slice(at + 1)
  const end = rest.indexOf('\n### ', 5)
  return rest.slice(0, end < 0 ? undefined : end)
}

test('A2: no file under skills/, .claude/commands/ or plan/ says skills/march.md section 3 "Retro"', () => {
  const bad = [...walk('skills'), ...walk('.claude/commands'), ...walk('plan')]
    // AUDIT.md's rows are history, and plan-prune moves them word for word to the archive.
    .filter((f) => f !== 'plan/207-rc1-retro-chain.md' && !f.startsWith('plan/ballots') && f !== 'plan/AUDIT.md' && f !== 'plan/ARCHIVE-queues.md')
    .filter((f) => /march\.md.{1,3}§3 "Retro"/.test(read(f)))
  assert.deepEqual(bad, [])
})

test('A2: every file that opens a pull request or writes a pending close names the Retro by its real path', () => {
  const opens = /loop-land\.mjs open|gh pr create|open one pull request|plan\/pending\/messy|pending close|`retro:`/
  const missing = verbFiles
    .filter((f) => f !== LANES && opens.test(read(f)))
    .filter((f) => !read(f).includes(LANES))
  assert.deepEqual(missing, [])
})

test('A2: the token list is written in the Retro note, plan/pending/README.md and skills/next.md Step 6 only', () => {
  const list = /needs-t:<slug>/
  const sec = retroSection()
  assert.match(sec, list)
  assert.match(read('plan/pending/README.md'), list)
  const step6 = read('skills/next.md').split('### Step 6')[1].split('\n## ')[0]
  assert.match(step6, list)
  const stray = verbFiles.filter((f) => f !== LANES && f !== 'skills/next.md' && list.test(read(f)))
  assert.deepEqual(stray, [])
  const lanes = read(LANES)
  assert.equal(lanes.split(list).length - 1, sec.split(list).length - 1, 'the lanes file spells the list only in the Retro note')
})

test('A2: skills/next.md Step 6 names every token a close may carry, within its line budget', () => {
  const next = read('skills/next.md')
  const step6 = next.split('### Step 6')[1].split('\n## ')[0]
  for (const tok of ['clean', 'footgun', 'needs-t:<slug>']) assert.ok(step6.includes(tok), tok)
  assert.ok(!step6.includes('lesson:<slug>'), 'the lesson token retired (spec 207.6)')
  assert.ok(next.trimEnd().split('\n').length <= 200, 'skills/next.md stays at its budget')
  const marked = /<!-- miserere:local[^>]*-->[\s\S]*<!-- \/miserere:local -->/
  assert.match(step6, marked, 'Step 6 changes only inside marked local lines')
})

test('A3: /messy and /lane-creator say their pull request body ends with the Retro: line', () => {
  for (const f of ['skills/messy.md', '.claude/commands/lane-creator.md']) {
    const t = read(f)
    assert.match(t, /`Retro:` line/, f)
    assert.ok(t.includes(LANES), f)
  }
})

test('A3: /oversight, /digest, /expand, /triage and /consolidate have a Retro step', () => {
  for (const v of ['oversight', 'digest', 'expand', 'triage', 'consolidate']) {
    const t = read(`skills/${v}.md`)
    assert.match(t, /Retro(, then gate| step|\n)|### Step [\d.]+ — Retro/, v)
    assert.ok(t.includes(LANES), v)
  }
})

test('A3: /iterate and /critique run the Retro before the pull request opens and look again after the watch', () => {
  for (const f of ['skills/iterate.lanes.md', 'skills/critique.md']) {
    const t = read(f)
    assert.match(t, /Retro\s*\n[\s\S]*before the PR is opened/, f)
    assert.match(t, /After the\s+check watch, look again/, f)
  }
})

test('A3: the Retro note names the verbs that exist and no skills/ file names PHASE_CANDIDATES', () => {
  const head = retroSection().split('\n').slice(0, 8).join('\n')
  const names = [...head.matchAll(/`([a-z-]+)`/g)].map((m) => m[1])
  assert.ok(names.length >= 10)
  for (const n of names) {
    assert.ok(fs.existsSync(path.join(ROOT, `skills/${n}.md`)) || fs.existsSync(path.join(ROOT, `.claude/commands/${n}.md`)), n)
  }
  assert.deepEqual(walk('skills').filter((f) => read(f).includes('PHASE_CANDIDATES')), [])
})

test('A8: the Retro files what bit through a pending file, and the Retro note names no retired lessons list', () => {
  const sec = retroSection()
  assert.match(sec, /pending file/)
  assert.match(sec, /`## Footguns` line adds a new one/)
  assert.match(sec, /never writes `plan\/reflexes\.md`/)
  assert.ok(!/plan\/lessons\.md/.test(sec) && !sec.includes('lesson:<slug>` (or') && !/seen N/.test(sec))
  assert.match(sec, /retired on 2026-12-17/)
  const fix = read('skills/review-fix.md').replace(/\s+/g, ' ')
  assert.match(fix, /never write `footgun`/)
  assert.match(fix, /`NEEDS_T: <slug>/)
  assert.ok(!/`lesson:<slug>`, `footgun`/.test(read('plan/pending/README.md')))
})
