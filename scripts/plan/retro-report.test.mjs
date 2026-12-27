// scripts/plan/retro-report.mjs over a fixture repo: closes added to plan/pending/ are counted by their newest retro outcome,
// settle's later deletion does not hide them, and a file with no close or a commit before the window is left out.
//
//   node --test scripts/plan/retro-report.test.mjs

import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { cleanThenFix, countPrRetros, countRetros, describeReport, FIX_ROUND_PREFIXES, fetchPrs, ghLookup, needsTLines, slugIsFiled, parseNeedsT, retroReport } from './retro-report.mjs'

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
    fs.writeFileSync(path.join(root, 'plan/NEEDS_T.md'), 'x\n')
    commit('lessons: retro fix-ci 3', '2026-12-12T10:00:00Z')
    const r = retroReport({ root, since: '2026-12-01', ref: 'main' })
    assert.deepEqual({ closes: r.closes, clean: r.clean, none: r.none, settled: r.settled }, { closes: 2, clean: 1, none: 0, settled: 2 })
    assert.doesNotMatch(describeReport(r), /lessons: retro/)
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

test('countPrRetros buckets merged PRs in the window by their Retro: body line', () => {
  const r = countPrRetros(
    [
      { merged_at: '2026-12-10T10:00:00Z', body: 'x\nRetro: clean\n' },
      { merged_at: '2026-12-10T10:00:00Z', body: 'Retro: footgun, lesson:a-b' },
      { merged_at: '2026-12-11T10:00:00Z', body: 'Retro: needs-t:c-d' },
      { merged_at: '2026-12-11T10:00:00Z', body: 'no line' },
      { merged_at: null, body: 'Retro: clean' },
      { merged_at: '2026-10-01T10:00:00Z', body: 'Retro: clean' },
    ],
    '2026-12-01',
  )
  assert.deepEqual(r, { merged: 4, clean: 1, lesson: 1, footgun: 1, needsT: 1, none: 1 })
})

test('describeReport prints the merged pull request counts, or says they were skipped', () => {
  const base = { ref: 'main', since: '2026-12-01', fixRounds: null, needsTLines: null }
  const prs = { merged: 7, clean: 2, lesson: 1, footgun: 3, needsT: 4, none: 5 }
  const text = describeReport({ ...base, prs })
  assert.ok(text.includes(['merged pull requests with a Retro: line (since 2026-12-01): 7 merged', '  clean: 2', '  lesson: 1', '  footgun: 3', '  needs-t: 4', '  none: 5'].join('\n')), text)
  assert.doesNotMatch(text, /merged pull requests: skipped/)
  const skipped = describeReport({ ...base, prs: null })
  assert.match(skipped, /^merged pull requests: skipped \(--no-prs, or gh missing or failed\)$/m)
  assert.doesNotMatch(skipped, /with a Retro: line/)
})

test('retroReport counts the merged pull requests it is handed, and null without them', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-prs-'))
  try {
    execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: root })
    execFileSync('git', ['-c', 'user.email=t@example.com', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'x'], { cwd: root })
    const prs = [{ number: 1, merged_at: '2026-12-10T00:00:00Z', body: 'Retro: clean' }, { number: 2, merged_at: '2026-12-10T00:00:00Z', body: 'x' }]
    assert.deepEqual(retroReport({ root, since: '2026-12-01', ref: 'main', prs, lookup: null }).prs, { merged: 2, clean: 1, lesson: 0, footgun: 0, needsT: 0, none: 1 })
    assert.equal(retroReport({ root, since: '2026-12-01', ref: 'main' }).prs, null)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

const scratch = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-report-side-'))
  const g = (args, env = {}, cwd = root) => execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...env } })
  const commit = (msg, date) => {
    g(['add', '-A'])
    g(['commit', '-q', '-m', msg], { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date })
  }
  g(['init', '-q', '-b', 'main'])
  for (const [k, v] of [['user.email', 't@example.com'], ['user.name', 't']]) g(['config', k, v])
  fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
  fs.writeFileSync(path.join(root, 'plan/ARCHIVE.md'), '# Archive\n')
  commit('init', '2026-12-10T08:00:00Z')
  return { root, g, commit }
}

test('retroReport counts a close added on a merged side branch that the merge resolved away', () => {
  const { root, g, commit } = scratch()
  try {
    g(['checkout', '-q', '-b', 'side'])
    fs.writeFileSync(path.join(root, 'plan/pending/12.1.md'), close('12.1', 'footgun'))
    commit('plan: close 12.1', '2026-12-10T10:00:00Z')
    g(['checkout', '-q', 'main'])
    fs.writeFileSync(path.join(root, 'other.txt'), 'x\n')
    commit('main moves', '2026-12-10T11:00:00Z')
    g(['merge', '-q', '--no-ff', '--no-commit', 'side'], { GIT_COMMITTER_DATE: '2026-12-10T12:00:00Z' })
    fs.rmSync(path.join(root, 'plan/pending/12.1.md'), { force: true })
    g(['rm', '-q', '--cached', '--ignore-unmatch', 'plan/pending/12.1.md'])
    g(['commit', '-q', '-m', 'merge side, resolving the close away'], { GIT_AUTHOR_DATE: '2026-12-10T12:00:00Z', GIT_COMMITTER_DATE: '2026-12-10T12:00:00Z' })
    assert.equal(fs.existsSync(path.join(root, 'plan/pending/12.1.md')), false)
    const r = retroReport({ root, since: '2026-12-01', ref: 'main' })
    assert.deepEqual({ closes: r.closes, footgun: r.footgun }, { closes: 1, footgun: 1 })
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('retroReport throws, naming the fetch, on a shallow clone that does not reach the date; the CLI exits 2', () => {
  const { root, commit } = scratch()
  const clone = path.join(root, 'clone')
  try {
    fs.writeFileSync(path.join(root, 'a.txt'), 'a\n')
    commit('second', '2026-12-12T10:00:00Z')
    execFileSync('git', ['clone', '-q', '--depth', '1', `file://${root}`, clone])
    assert.throws(() => retroReport({ root: clone, since: '2026-12-01', ref: 'origin/main' }), /git fetch --unshallow/)
    assert.equal(retroReport({ root: clone, since: '2026-12-12', ref: 'origin/main' }).closes, 0, 'a window the clone reaches is fine')
    const cli = path.join(path.dirname(new URL(import.meta.url).pathname), 'retro-report.mjs')
    const res = spawnSync('node', [cli, '--since', '2026-12-01', '--root', clone, '--no-prs'], { encoding: 'utf8' })
    assert.equal(res.status, 2)
    assert.match(res.stderr, /--unshallow/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('a clean close whose pull request has a fix(ci) commit counts once, named; a PR body line joins the same way', () => {
  const closes = [{ id: '204.4', sha: 'a', tokens: ['clean'] }, { id: '5.1', sha: 'b', tokens: ['clean'] }, { id: '6.1', sha: 'c', tokens: ['footgun'] }]
  const subjects = { 1909: ['plan: build', 'fix(ci): lint', 'plan: close 204.4'], 12: ['plan: build'], 13: ['fix(review): x'], 14: ['fix(review): y'] }
  const lookup = { prOf: (sha) => ({ a: 1909, b: 12, c: 13 })[sha] ?? null, subjectsOf: (n) => subjects[n] ?? null }
  const prs = [
    { number: 1909, merged_at: '2026-12-10T00:00:00Z', body: 'Retro: clean' },
    { number: 14, merged_at: '2026-12-10T00:00:00Z', body: 'x\nRetro: clean\n' },
    { number: 13, merged_at: '2026-12-10T00:00:00Z', body: 'Retro: footgun' },
    { number: 15, merged_at: '2026-11-01T00:00:00Z', body: 'Retro: clean' },
  ]
  const r = cleanThenFix(closes, prs, '2026-12-01', lookup)
  assert.equal(r.n, 2)
  assert.deepEqual(r.items.map((i) => i.name), ['204.4 (#1909)', 'PR #14'])
  assert.equal(cleanThenFix(closes, prs, '2026-12-01', null), null)
  assert.match(describeReport({ ref: 'm', since: 's', prs: null, fixRounds: r }), /clean, then a fix round: 2\n {2}204\.4 \(#1909\): fix\(ci\): lint/)
})

test('the fix-round prefixes are the ones /fix-ci and /review-fix write', () => {
  assert.deepEqual(FIX_ROUND_PREFIXES, ['fix(ci)', 'fix(review)'])
  const root = new URL('../../', import.meta.url).pathname
  assert.match(fs.readFileSync(path.join(root, 'skills/fix-ci.md'), 'utf8'), /`fix\(ci\): </)
  assert.match(fs.readFileSync(path.join(root, 'skills/review-fix.md'), 'utf8'), /`fix\(review\): </)
})

test('retroReport joins a clean close to its pull request through the lookup', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-report-fix-'))
  const g = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } })
  try {
    g(['init', '-q', '-b', 'main'])
    for (const [k, v] of [['user.email', 't@example.com'], ['user.name', 't']]) g(['config', k, v])
    fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
    fs.writeFileSync(path.join(root, 'plan/pending/20.1.md'), close('20.1', 'clean'))
    g(['add', '-A'])
    g(['commit', '-q', '-m', 'plan: close 20.1'], { GIT_AUTHOR_DATE: '2026-12-10T10:00:00Z', GIT_COMMITTER_DATE: '2026-12-10T10:00:00Z' })
    const r = retroReport({ root, since: '2026-12-01', ref: 'main', lookup: { prOf: () => 77, subjectsOf: () => ['fix(ci): x'] } })
    assert.equal(r.fixRounds.n, 1)
    assert.match(describeReport(r), /clean, then a fix round: 1\n {2}20\.1 \(#77\)/)
    assert.equal(retroReport({ root, since: '2026-12-01', ref: 'main' }).fixRounds, null)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

// A stub `gh` on the PATH: prints $GH_OUT and exits $GH_EXIT, so the real execFileSync paths run.
function withStubGh(out, exit, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-gh-'))
  fs.writeFileSync(path.join(dir, 'gh'), '#!/bin/sh\nprintf "%s" "$GH_OUT"\nexit "$GH_EXIT"\n', { mode: 0o755 })
  const saved = { PATH: process.env.PATH, GH_OUT: process.env.GH_OUT, GH_EXIT: process.env.GH_EXIT }
  Object.assign(process.env, { PATH: `${dir}:${process.env.PATH}`, GH_OUT: out, GH_EXIT: String(exit) })
  const quiet = console.error
  console.error = () => {}
  try {
    return fn(dir)
  } finally {
    console.error = quiet
    for (const [k, v] of Object.entries(saved)) if (v === undefined) delete process.env[k]
    else process.env[k] = v
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

test('a bulleted, indented or bold Retro: line counts, as the gate reads it', () => {
  const prs = ['- **Retro:** clean', '  Retro: `clean`', '**Retro:** footgun'].map((body, i) => ({ number: i + 1, merged_at: '2026-12-10T00:00:00Z', body }))
  const r = countPrRetros(prs, '2026-12-01')
  assert.deepEqual({ merged: r.merged, clean: r.clean, footgun: r.footgun, none: r.none }, { merged: 3, clean: 2, footgun: 1, none: 0 })
  const f = cleanThenFix([], prs, '2026-12-01', { prOf: () => null, subjectsOf: () => ['fix(ci): x'] })
  assert.equal(f.n, 2)
})

test('a lookup that fails for a PR prints unmeasured, never a bare zero; a clean close its PR body rewrote does not count', () => {
  const closes = [{ id: '1.1', sha: 'a', tokens: ['clean'] }, { id: '2.1', sha: 'b', tokens: ['clean'] }]
  const prs = [{ number: 7, merged_at: '2026-12-10T00:00:00Z', body: 'Retro: footgun' }]
  const lookup = { prOf: (sha) => ({ a: 5, b: 7 })[sha], subjectsOf: () => null }
  const r = cleanThenFix(closes, prs, '2026-12-01', lookup)
  assert.deepEqual({ n: r.n, unmeasured: r.unmeasured }, { n: 0, unmeasured: 1 })
  assert.match(describeReport({ ref: 'm', since: 's', prs: null, fixRounds: r }), /clean, then a fix round: 0 \(unmeasured for 1 PR\(s\)/)
})

test('ghLookup and fetchPrs read a stubbed gh: success, failure and empty output', () => {
  withStubGh('42\n', 0, (dir) => assert.equal(ghLookup(dir).prOf('abc'), 42))
  withStubGh('plan: a\nfix(ci): b\n', 0, (dir) => assert.deepEqual(ghLookup(dir).subjectsOf(1), ['plan: a', 'fix(ci): b']))
  withStubGh('', 1, (dir) => {
    const l = ghLookup(dir)
    assert.equal(l.prOf('abc'), null)
    assert.equal(l.subjectsOf(1), null)
    assert.equal(fetchPrs(dir), null)
  })
  withStubGh('', 0, (dir) => {
    const l = ghLookup(dir)
    assert.equal(l.prOf('abc'), null)
    assert.deepEqual(l.subjectsOf(1), [])
    assert.deepEqual(fetchPrs(dir), [])
  })
  withStubGh('{"number":3,"merged_at":"2026-12-10T00:00:00Z","body":"Retro: clean"}\n', 0, (dir) => assert.equal(fetchPrs(dir)[0].number, 3))
})

test('the CLI prints unmeasured when gh fails for the commits of a PR', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-report-cli-'))
  const g = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } })
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-gh-cli-'))
  // the PR list works, a commit's PR is 9, and the PR's commits fail
  fs.writeFileSync(path.join(bin, 'gh'), '#!/bin/sh\ncase "$*" in\n  *pulls?state=closed*) echo \'{"number":9,"merged_at":"2026-12-10T00:00:00Z","body":"Retro: clean"}\';;\n  *commits/*/pulls*) echo 9;;\n  *) exit 1;;\nesac\n', { mode: 0o755 })
  try {
    g(['init', '-q', '-b', 'main'])
    for (const [k, v] of [['user.email', 't@example.com'], ['user.name', 't']]) g(['config', k, v])
    fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
    fs.writeFileSync(path.join(root, 'plan/pending/20.1.md'), close('20.1', 'clean'))
    g(['add', '-A'])
    g(['commit', '-q', '-m', 'plan: close 20.1'], { GIT_AUTHOR_DATE: '2026-12-10T10:00:00Z', GIT_COMMITTER_DATE: '2026-12-10T10:00:00Z' })
    const script = new URL('./retro-report.mjs', import.meta.url).pathname
    const r = spawnSync('node', [script, '--since', '2026-12-01', '--ref', 'main', '--root', root], { encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } })
    assert.equal(r.status, 0, r.stderr)
    assert.match(r.stdout, /unmeasured for 1 PR\(s\)/)
    assert.match(r.stdout, /clean: 1/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
    fs.rmSync(bin, { recursive: true, force: true })
  }
})

test('parseNeedsT reads the 207.7 shape and ignores any other', () => {
  const text = 'fix(review): x\n\nbody\nNEEDS_T: x-slug · a trap → a rule\n- NEEDS_T: second · t2 → r2\nNEEDS_T: Bad_Slug · t → r\nNEEDS_T: no-arrow · only a trap\nNEEDS_T:x-slug · t → r\n'
  assert.deepEqual(parseNeedsT(text), [{ slug: 'x-slug', trap: 'a trap', rule: 'a rule' }, { slug: 'second', trap: 't2', rule: 'r2' }])
  assert.deepEqual(parseNeedsT(null), [])
})

test('a fix-round commit ending a NEEDS_T line reaches the report as unfiled, and as filed once the slug is on a ladder', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-needs-t-'))
  const prs = [
    { number: 5, merged_at: '2026-12-10T00:00:00Z', body: 'Retro: clean\nNEEDS_T: from-body · body trap → body rule' },
    { number: 6, merged_at: '2026-12-10T00:00:00Z', body: 'Retro: clean' },
    { number: 7, merged_at: '2026-11-01T00:00:00Z', body: 'NEEDS_T: too-old · t → r' },
  ]
  const commits = { 5: ['fix(review): a'], 6: ['fix(review): b\n\nNEEDS_T: x-slug · a trap → a rule\n\nattempt 1 of 2'], 7: ['NEEDS_T: too-old · t → r'] }
  const lookup = { messagesOf: (n) => commits[n] ?? null }
  try {
    fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
    fs.mkdirSync(path.join(root, 'identity'))
    fs.writeFileSync(path.join(root, 'identity/footguns.md'), '- **from-body** · t → r · seen 1× · last 2026-12-10 · open\n')
    const r = needsTLines(prs, '2026-12-01', lookup, root)
    assert.deepEqual(r.items.map((i) => [i.pr, i.slug, i.filed]), [[5, 'from-body', true], [6, 'x-slug', false]])
    assert.deepEqual({ n: r.n, unfiled: r.unfiled, unmeasured: r.unmeasured }, { n: 2, unfiled: 1, unmeasured: 0 })
    assert.match(describeReport({ ref: 'm', since: 's', prs: null, fixRounds: null, needsTLines: r }), /NEEDS_T lines: 2 \(1 unfiled\)\n {2}#5 filed from-body · body trap → body rule\n {2}#6 unfiled x-slug · a trap → a rule/)
    fs.writeFileSync(path.join(root, 'plan/pending/9.1.md'), '---\nclose: 9.1\n---\n## Footguns\n- **x-slug** · a trap → a rule · seen 1× · last 2026-12-11 · open\n')
    assert.equal(needsTLines(prs, '2026-12-01', lookup, root).unfiled, 0)
    fs.rmSync(path.join(root, 'plan/pending/9.1.md'))
    fs.writeFileSync(path.join(root, 'plan/NEEDS_T.md'), '- **x-slug** · a click · blocks: x · seen 1× · last 2026-12-11\n')
    assert.equal(needsTLines(prs, '2026-12-01', lookup, root).unfiled, 0)
    assert.equal(needsTLines(null, '2026-12-01', lookup, root), null)
    assert.equal(needsTLines(prs, '2026-12-01', { messagesOf: () => null }, root).unmeasured, 2, 'a PR gh could not read is counted, not skipped silently')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('retroReport carries the NEEDS_T lines of a scratch history, and ghLookup.messagesOf reads whole messages', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-needs-t-hist-'))
  try {
    execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: root })
    execFileSync('git', ['-c', 'user.email=t@example.com', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'x'], { cwd: root, env: { ...process.env, GIT_AUTHOR_DATE: '2026-12-10T10:00:00Z', GIT_COMMITTER_DATE: '2026-12-10T10:00:00Z' } })
    const prs = [{ number: 3, merged_at: '2026-12-10T00:00:00Z', body: 'Retro: clean' }]
    const lookup = { prOf: () => null, subjectsOf: () => ['fix(review): z'], messagesOf: () => ['fix(review): z\n\nNEEDS_T: x-slug · a trap → a rule'] }
    const r = retroReport({ root, since: '2026-12-01', ref: 'main', prs, lookup })
    assert.equal(r.needsTLines.unfiled, 1)
    assert.match(describeReport(r), /#3 unfiled x-slug/)
    assert.equal(retroReport({ root, since: '2026-12-01', ref: 'main' }).needsTLines, null)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
  withStubGh('"fix(review): a\\n\\nNEEDS_T: s-1 · t → r"\n', 0, (dir) => assert.deepEqual(ghLookup(dir).messagesOf(1), ['fix(review): a\n\nNEEDS_T: s-1 · t → r']))
  withStubGh('', 1, (dir) => assert.equal(ghLookup(dir).messagesOf(1), null))
})

test('a slug is not filed by a longer pending footguns line that only contains it between hyphens', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-slug-boundary-'))
  try {
    fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
    fs.writeFileSync(path.join(root, 'plan/pending/a.md'), 'footguns: fix-ci-foo\n')
    assert.equal(slugIsFiled(root, 'fix'), false)
    assert.equal(slugIsFiled(root, 'ci'), false)
    assert.equal(slugIsFiled(root, 'fix-ci-foo'), true)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('a slug is filed by what the ref holds, not by a checkout behind it', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-slug-ref-'))
  const run = (...a) => execFileSync('git', ['-c', 'user.email=t@example.com', '-c', 'user.name=t', ...a], { cwd: root })
  try {
    run('init', '-q', '-b', 'main')
    run('commit', '-q', '--allow-empty', '-m', 'base')
    fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
    fs.writeFileSync(path.join(root, 'plan/pending/a.md'), 'footguns: ref-slug\n')
    run('add', '.')
    run('commit', '-q', '-m', 'file it')
    run('checkout', '-q', 'HEAD~1')
    assert.equal(slugIsFiled(root, 'ref-slug'), false, 'the working tree is behind')
    assert.equal(slugIsFiled(root, 'ref-slug', 'main'), true, 'the ref has it')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('retroReport and needsTLines read a filed slug from the ref, not from a checkout behind it', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-needs-t-ref-'))
  const env = { ...process.env, GIT_AUTHOR_DATE: '2026-12-10T10:00:00Z', GIT_COMMITTER_DATE: '2026-12-10T10:00:00Z' }
  const run = (...a) => execFileSync('git', ['-c', 'user.email=t@example.com', '-c', 'user.name=t', ...a], { cwd: root, env })
  try {
    run('init', '-q', '-b', 'main')
    run('commit', '-q', '--allow-empty', '-m', 'base')
    fs.mkdirSync(path.join(root, 'plan/pending'), { recursive: true })
    fs.writeFileSync(path.join(root, 'plan/pending/a.md'), 'footguns: ref-slug\n')
    run('add', '.')
    run('commit', '-q', '-m', 'file it')
    run('checkout', '-q', 'HEAD~1')
    const prs = [{ number: 4, merged_at: '2026-12-10T00:00:00Z', body: 'Retro: footgun\n\nNEEDS_T: ref-slug · a trap → a rule' }]
    assert.equal(needsTLines(prs, '2026-12-01', null, root).unfiled, 1, 'the working tree is behind')
    assert.equal(needsTLines(prs, '2026-12-01', null, root, 'main').unfiled, 0, 'the ref has it filed')
    assert.equal(retroReport({ root, since: '2026-12-01', ref: 'main', prs, lookup: null }).needsTLines.unfiled, 0, 'retroReport passes its ref down')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
