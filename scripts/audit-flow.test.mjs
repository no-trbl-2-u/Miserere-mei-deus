// Tests for scripts/audit-flow.mjs (spec 340, A13 and A14): a scratch repository with a known history and a
// pinned clock.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { pathToFileURL } from 'node:url'

import { NOT_DRAINING_OPEN, WINDOW_DAYS, flow, flowLine, kindOf, main, notDraining, rowsOf } from './audit-flow.mjs'
import { parseEntry } from './devlog-entry.mjs'

const NOW = Date.parse('2026-12-26T08:47:00Z')
const dirs = []
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })))
const scratch = () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'audit-flow-'))
  dirs.push(dir)
  return dir
}

const med = (n) => `[tests] \`f${n}.mjs:1\`: finding ${n} (PR #${2000 + n} review, 2026-12-20)`
const drift = '[content] measured drift: 3 cells moved, aaaaaaa to bbbbbbb'
const other = '[debt] a loose end (session abc, 2026-12-21)'
const audit = (open, ticked = []) => ['# Audit', '', '## Pending', '', ...open.map((h) => `### [ ] ${h}\n- category: x\n`), '## Done', '', ...ticked.map((h) => `### [x] ${h}\n- category: x\n`)].join('\n')
const archive = (...ticked) => ticked.map((h) => `<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-12-20 line=1 -->\n### [x] ${h}\n- category: x\n\n<!-- plan-prune end -->\n`).join('')

/** A repository whose commits are `[ISO time, { audit, archive? }]`, in order. */
function repo(commits) {
  const root = scratch()
  const git = (args, date) => execFileSync('git', args, {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t', GIT_CONFIG_GLOBAL: '', ...(date ? { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } : {}) },
  })
  git(['init', '-q', '-b', 'main'])
  mkdirSync(path.join(root, 'plan'))
  for (const [date, files] of commits) {
    writeFileSync(path.join(root, 'plan/AUDIT.md'), files.audit)
    if (files.archive) writeFileSync(path.join(root, 'plan/ARCHIVE-queues.md'), files.archive)
    git(['add', '-A'])
    git(['commit', '-q', '--allow-empty', '-m', date], date)
  }
  return root
}

const run = (root, argv = [], now = NOW) => {
  const out = []
  assert.equal(main(argv, { root, now, log: (s) => out.push(s) }), 0)
  return out.join('\n')
}

const HISTORY = [
  ['2026-12-10T12:00:00Z', { audit: audit([med(1), med(2)]) }],
  ['2026-12-19T00:00:00Z', { audit: audit([med(1), med(2), med(3)]) }], // the first second of the window
  ['2026-12-20T09:00:00Z', { audit: audit([med(1), med(2), med(3), drift, other]) }],
  ['2026-12-20T23:59:59Z', { audit: audit([med(1), med(2), drift, other], [med(3)]) }], // the last second of the 20th
  ['2026-12-22T10:00:00Z', { audit: audit([med(1), drift, other], [med(3), `${med(2)} — CLOSED 2026-12-22 (fixed)`]) }],
  ['2026-12-23T10:00:00Z', { audit: audit([med(1), drift, other], [med(2), med(5)]), archive: archive(med(3)) }], // pruned; 5 filed and ticked in one day
  ['2026-12-25T10:00:00Z', { audit: audit([med(1), drift, med(2)], []), archive: archive(med(3)) }], // `other` folded away, 2 reopened, 5 cut
  ['2026-12-26T01:00:00Z', { audit: audit([med(1), drift, med(2), med(6)], []), archive: archive(med(3)) }], // today
]

test('A13: the open count, and each day\'s filed and closed rows', () => {
  assert.equal(run(repo(HISTORY)), [
    'open now: 4',
    '2026-12-19: 1 filed (1 review, 0 drift, 0 other), 0 closed',
    '2026-12-20: 2 filed (0 review, 1 drift, 1 other), 1 closed',
    '2026-12-21: 0 filed (0 review, 0 drift, 0 other), 0 closed',
    '2026-12-22: 0 filed (0 review, 0 drift, 0 other), 1 closed',
    '2026-12-23: 1 filed (1 review, 0 drift, 0 other), 1 closed',
    '2026-12-24: 0 filed (0 review, 0 drift, 0 other), 0 closed',
    '2026-12-25: 1 filed (1 review, 0 drift, 0 other), 1 closed',
    '2026-12-26, so far: 1 filed (1 review, 0 drift, 0 other), 0 closed',
    '',
    'AUDIT: 4 open. Last 7 days: 5 filed, 4 closed.',
  ].join('\n'))
})

test('A13: a day that began before the clone\'s first commit is not measured, and no total counts it', () => {
  const young = repo(HISTORY.slice(4)) // first commit on the 22nd
  assert.equal(run(young), [
    'open now: 4',
    ...['19', '20', '21', '22'].map((d) => `2026-12-${d}: not measured`),
    '2026-12-23: 1 filed (1 review, 0 drift, 0 other), 1 closed',
    '2026-12-24: 0 filed (0 review, 0 drift, 0 other), 0 closed',
    '2026-12-25: 1 filed (1 review, 0 drift, 0 other), 1 closed',
    '2026-12-26, so far: 1 filed (1 review, 0 drift, 0 other), 0 closed',
    '',
    'AUDIT: 4 open. Last 3 days: 2 filed, 2 closed; the 4 before not measured.',
  ].join('\n'))
  assert.equal(run(repo(HISTORY.slice(-1)), ['--line']), 'AUDIT: 4 open. Filed and closed in the last 7 days: not measured.')
})

test('A13: a shallow clone of the same history measures only what it holds', () => {
  const full = repo(HISTORY)
  const shallow = path.join(scratch(), 'clone')
  execFileSync('git', ['clone', '-q', '--depth', '3', pathToFileURL(full).href, shallow], { stdio: ['ignore', 'pipe', 'pipe'] })
  const out = run(shallow)
  assert.match(out, /^2026-12-23: not measured$/m)
  assert.match(out, /^2026-12-24: 0 filed .* 0 closed$/m)
  assert.match(out, /Last 2 days: 1 filed, 1 closed; the 5 before not measured\.$/)
})

test('filed less closed is always the move in the open count', () => {
  const open = (m) => [...m.values()].filter(Boolean).length
  const states = HISTORY.map(([, f]) => rowsOf(f.audit, f.archive))
  for (const [i, before] of states.entries()) {
    for (const next of states.slice(i)) {
      const { filed, closed } = flow(before, next)
      assert.equal(filed.total - closed, open(next) - open(before))
    }
  }
})

test('a heading that a tick made longer is the same row', () => {
  const cut = '[debt] `a.mjs:1`: the reason is cut here…'
  const { filed, closed } = flow(rowsOf(audit([cut])), rowsOf(audit([], ['[debt] `a.mjs:1`: the reason is cut here and then given in full'])))
  assert.deepEqual([filed.total, closed], [0, 1])
})

test('rows are told apart by what filed them', () => {
  assert.equal(kindOf(med(1)), 'review')
  assert.equal(kindOf('[tests] ten MEDs in one row (PR #2344, #2345 and #2353 reviews, 2026-12-25)'), 'review')
  assert.equal(kindOf(drift), 'drift')
  assert.equal(kindOf('[content] measured drift: bw-k2/saint-beneath grey winRate 100% -> 7% (even, 2026-12-24)'), 'drift')
  assert.equal(kindOf('[process] a report gives no score (PR #2198, 2026-12-24)'), 'other')
  assert.equal(kindOf(other), 'other')
})

test('the archive counts AUDIT rows only', () => {
  const rows = rowsOf('', `${archive(med(1))}<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-12-20 line=1 -->\n### [x] [LOW] another queue\n<!-- plan-prune end -->\n`)
  assert.deepEqual([...rows], [[med(1), false]])
})

const report = (open, filed, closed) => ({
  open, days: Array.from({ length: WINDOW_DAYS }, (_, i) => ({ date: `d${i}`, filed: { total: i ? 0 : filed }, closed: i ? 0 : closed })),
})

test('A14: the line reads "not draining" only when more were filed than closed and more than 60 are open', () => {
  assert.equal(NOT_DRAINING_OPEN, 60)
  assert.equal(flowLine(report(31, 62, 70)), 'AUDIT: 31 open. Last 7 days: 62 filed, 70 closed.')
  assert.equal(flowLine(report(61, 71, 70)), 'AUDIT: 61 open. Last 7 days: 71 filed, 70 closed, not draining')
  for (const [open, filed, closed] of [[60, 71, 70], [61, 70, 70], [61, 69, 70], [5, 71, 70]]) {
    assert.doesNotMatch(flowLine(report(open, filed, closed)), /not draining/, `${open} open, ${filed} filed, ${closed} closed`)
  }
  const partly = report(200, 90, 1)
  partly.days[0] = { date: 'd0', filed: null, closed: null }
  partly.days[1] = { date: 'd1', filed: { total: 90 }, closed: 1 }
  assert.equal(notDraining(partly), false, 'part of a window says nothing about the whole')
})

test('A14: the digest puts the line first in Needs you, and Needs you first in the entry when it is not draining', () => {
  const skill = readFileSync(new URL('../skills/digest.md', import.meta.url), 'utf8').replace(/\s+/g, ' ')
  assert.match(skill, /\*\*The AUDIT line\*\* \(spec 340\) is the first line of `Needs you`, word for word as `node scripts\/audit-flow\.mjs --line` prints it/)
  assert.match(skill, /When it ends "not draining", .*?`Needs you` moves up to be the entry's first section, above the work-item cards/)
  const line = flowLine(report(61, 71, 70))
  const { sections } = parseEntry(`# 2026-12-26 — A day\n\n> The day.\n\n## Needs you\n\n${line}\n\n## [ui] A change\n\n**What:** x\n`)
  assert.equal(sections[0].title, 'Needs you')
  assert.equal(sections[0].bodyLines.find((l) => l.trim()), line)
})

/** What is wrong with where one digest entry carries the AUDIT line, or null. */
function auditLineFault(md) {
  const { sections } = parseEntry(md)
  const needs = sections.findIndex((s) => s.title === 'Needs you')
  if (needs < 0) return 'no Needs you section'
  const first = (sections[needs].bodyLines.find((l) => l.trim()) ?? '').trim().replace(/^- /, '')
  if (!/^AUDIT: \d+ open\. (Last (\d+ )?days?: \d+ filed, \d+ closed|Filed and closed in the last \d+ days: not measured)/.test(first)) return 'Needs you does not start with the AUDIT line'
  if (first.endsWith('not draining') && needs !== 0) return 'not draining, but Needs you is not the first section'
  return null
}

test('A14: every digest entry since the line shipped carries it where the skill says', () => {
  const entry = (...titles) => `# d\n\n> d.\n\n${titles.map(([t, body]) => `## ${t}\n\n${body}\n`).join('\n')}`
  const card = ['[ui] A change', '**What:** x']
  const bad = flowLine(report(61, 71, 70))
  const good = flowLine(report(31, 62, 70))
  assert.equal(auditLineFault(entry(card, ['Needs you', `- ${good}`])), null)
  assert.equal(auditLineFault(entry(['Needs you', bad], card)), null)
  assert.match(auditLineFault(entry(card, ['Needs you', bad])), /not the first section/)
  assert.match(auditLineFault(entry(card, ['Needs you', `- look at this\n- ${good}`])), /does not start/)
  assert.match(auditLineFault(entry(card)), /no Needs you/)

  const dir = new URL('../devlog/entries/', import.meta.url)
  for (const name of readdirSync(dir).filter((n) => /^DIGEST_\d{4}-\d\d-\d\d\.md$/.test(n) && n > 'DIGEST_2026-12-26.md')) {
    assert.equal(auditLineFault(readFileSync(new URL(name, dir), 'utf8')), null, name)
  }
})

test('the root script runs it, and an unknown argument is refused', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(pkg.scripts['audit:flow'], 'node scripts/audit-flow.mjs')
  assert.equal(main(['--days'], { err: () => {} }), 64)
})
