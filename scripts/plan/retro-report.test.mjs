// scripts/plan/retro-report.mjs over a fixture repo: closes added to plan/pending/ are counted by their newest retro outcome,
// settle's later deletion does not hide them, and a file with no close or a commit before the window is left out.
//
//   node --test scripts/plan/retro-report.test.mjs

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { countRetros, describeReport, retroReport } from './retro-report.mjs'

const close = (id, retro, extra = '') => `---\nclose: ${id}\ndate: 2026-12-10\nsays: It works\n${retro === undefined ? '' : `retro: ${retro}\n`}${extra}---\n`

test('countRetros buckets each close by outcome and skips what closes nothing', () => {
  const r = countRetros([
    close('11.1', 'clean'),
    close('11.2', 'lesson:a-b, footgun', 'footguns: x\n'),
    close('11.3', 'needs-t:c-d'),
    close('11.4'),
    close('11.5', ''),
    '---\ndate: 2026-12-10\n---\n## Notes\nhi\n',
  ])
  assert.deepEqual(r, { closes: 5, clean: 1, lesson: 1, footgun: 1, needsT: 1, none: 2 })
})

test('retroReport counts from git: closes added since the date, after settle deleted them', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-report-'))
  const g = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } })
  const commit = (msg, date) => {
    g(['add', '-A'])
    g(['commit', '-q', '-m', msg], { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date })
  }
  try {
    g(['init', '-q', '-b', 'main'])
    for (const [k, v] of [['user.email', 't@example.com'], ['user.name', 't']]) g(['config', k, v])
    fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
    fs.writeFileSync(path.join(root, 'plan/ARCHIVE.md'), '# Archive\n')
    fs.writeFileSync(path.join(root, 'plan/pending/10.1.md'), close('10.1'))
    commit('plan: close 0.1', '2026-10-01T10:00:00Z')
    fs.writeFileSync(path.join(root, 'plan/pending/11.1.md'), close('11.1', 'clean'))
    fs.writeFileSync(path.join(root, 'plan/pending/11.2.md'), close('11.2'))
    fs.writeFileSync(path.join(root, 'plan/pending/plot-x.md'), '---\ndate: 2026-12-10\n---\n## Notes\nhi\n')
    commit('plan: close 11.1 and 11.2', '2026-12-10T10:00:00Z')
    fs.writeFileSync(path.join(root, 'plan/pending/11.2.md'), close('11.2', 'lesson:later-line'))
    commit('plan: close 11.2 retro line', '2026-12-10T11:00:00Z')
    fs.rmSync(path.join(root, 'plan/pending/11.1.md'))
    fs.rmSync(path.join(root, 'plan/pending/11.2.md'))
    fs.writeFileSync(path.join(root, 'plan/ARCHIVE.md'), '# Archive\n- 2026-12-10 · 11.1 · It works\n- 2026-12-10 · 11.2 · It works\n- 2026-12-10 · 01 · spec complete: x\n')
    commit('plan: settle 11.1, 11.2', '2026-12-11T10:00:00Z')
    fs.writeFileSync(path.join(root, 'plan/lessons.md'), 'x\n')
    commit('lessons: retro fix-ci 3', '2026-12-12T10:00:00Z')
    const r = retroReport({ root, since: '2026-12-01', ref: 'main' })
    assert.deepEqual({ closes: r.closes, clean: r.clean, none: r.none, settled: r.settled, lessonsCommits: r.lessonsCommits }, { closes: 2, clean: 1, none: 0, settled: 2, lessonsCommits: 1 })
    assert.match(describeReport(r), /no retro: line: 0/)
    assert.equal(retroReport({ root, since: '2026-09-01', ref: 'main' }).closes, 3, 'an earlier window takes the older close too')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('retroReport reads a close as its last commit left it: a retro: line added later still counts, also after settle', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-report-late-'))
  const g = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } })
  const commit = (msg, date) => {
    g(['add', '-A'])
    g(['commit', '-q', '-m', msg], { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date })
  }
  const file = path.join(root, 'plan/pending/11.1.md')
  try {
    g(['init', '-q', '-b', 'main'])
    for (const [k, v] of [['user.email', 't@example.com'], ['user.name', 't']]) g(['config', k, v])
    fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
    fs.writeFileSync(file, close('11.1'))
    fs.writeFileSync(path.join(root, 'plan/pending/11.2.md'), close('11.2'))
    commit('plan: close 11.1 and 11.2', '2026-12-10T10:00:00Z')
    fs.writeFileSync(file, close('11.1', 'clean'))
    commit('fix: add the retro line', '2026-12-10T11:00:00Z')
    let r = retroReport({ root, since: '2026-12-01', ref: 'main' })
    assert.deepEqual({ closes: r.closes, clean: r.clean, none: r.none }, { closes: 2, clean: 1, none: 1 }, 'the later retro: line is seen while the file is on the tree')
    fs.rmSync(file)
    commit('plan: settle 11.1', '2026-12-11T10:00:00Z')
    r = retroReport({ root, since: '2026-12-01', ref: 'main' })
    assert.deepEqual({ closes: r.closes, clean: r.clean, none: r.none }, { closes: 2, clean: 1, none: 1 }, 'and after settle deleted the file')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
