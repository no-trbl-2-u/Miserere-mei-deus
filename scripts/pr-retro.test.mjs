// scripts/pr-retro.test.mjs: pins `decideRetro` in `scripts/pr-retro.mjs` (spec 203, A6): a loop:pr or plot PR that
// closes no chunk and says nothing of its Retro fails; one that closes a chunk, a nexus-sync PR, a telemetry-only PR,
// an older PR and a body with the line pass.
//
//   node --test scripts/pr-retro.test.mjs

import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { LESSON_RETIRED_FROM, RETRO_ALL_FROM, RETRO_FROM, slugErrors } from './plan/retro-local.mjs'
import { PIPELINE_PATHS } from './pr-policy.mjs'
import { closesChunk, decideRetro, namesFootgun, pendingNamesFootgun, retroLine } from './pr-retro.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pr = (extra = {}) => ({ title: 'loop: a fix', labels: ['loop:pr', 'size:S'], head: 'loop/iterate-x', body: '## Summary\nx\n', created: RETRO_FROM, files: ['scripts/a.mjs'], closes: false, ...extra })

test('a loop:pr that closes no chunk and has no Retro line fails, naming what to write', () => {
  const d = decideRetro(pr())
  assert.equal(d.state, 'fail')
  assert.match(d.why, /no "Retro:" line/)
})

test('the same PR passes with a Retro line: clean, or what the Retro filed', () => {
  for (const v of ['clean', 'lesson:guard-test-noop', 'footgun, needs-t:ruleset-bypass-for-t']) {
    const d = decideRetro(pr({ body: `## Summary\nx\n\nRetro: ${v}\n` }))
    assert.equal(d.state, 'pass', v)
  }
  assert.equal(decideRetro(pr({ body: '- **Retro:** clean' })).state, 'pass', 'a bolded bullet reads too')
})

test('a malformed Retro line fails: an unknown token, clean with more, an empty value', () => {
  assert.match(decideRetro(pr({ body: 'Retro: fine' })).why, /"fine"/)
  assert.match(decideRetro(pr({ body: 'Retro: clean, footgun' })).why, /clean together/)
  assert.equal(decideRetro(pr({ body: 'Retro:' })).state, 'fail')
})

test('a plot PR is held to it by its label or its title', () => {
  assert.equal(decideRetro(pr({ labels: ['plot'] })).state, 'fail')
  assert.equal(decideRetro(pr({ labels: [], title: 'plot: RT1 a thing' })).state, 'fail')
  assert.equal(decideRetro(pr({ labels: ['plot'], body: 'Retro: clean' })).state, 'pass')
})

test('a PR that closes a chunk passes: plan-check holds its pending close to retro:', () => {
  const d = decideRetro(pr({ closes: true, files: ['plan/pending/12.1.md', 'scripts/a.mjs'] }))
  assert.equal(d.state, 'pass')
  assert.match(d.why, /plan-check/)
  assert.equal(closesChunk(['plan/pending/12.1.md'], () => '---\nclose: 12.1\ndate: 2026-12-10\n---\n'), true)
  assert.equal(closesChunk(['plan/pending/plot-x.md'], () => '---\ndate: 2026-12-10\n---\n## Notes\nx\n'), false, 'a plot file is no close')
  assert.equal(closesChunk(['plan/pending/README.md'], () => 'close: 1.1'), false)
  assert.equal(closesChunk(['scripts/a.mjs'], () => 'close: 1.1'), false)
})

test('a nexus-sync PR, a telemetry-only PR, an unlabelled PR and one opened before retroFrom are exempt', () => {
  assert.equal(decideRetro(pr({ labels: ['loop:pr', 'nexus-sync'] })).state, 'exempt')
  assert.equal(decideRetro(pr({ head: 'nexus/upgrade-2.4.0' })).state, 'exempt')
  assert.equal(decideRetro(pr({ title: 'plan: sync to nexus 2.4.0' })).state, 'exempt')
  assert.equal(decideRetro(pr({ files: ['telemetry/2026-12-10_abc.md'] })).state, 'exempt')
  assert.equal(decideRetro(pr({ labels: [], title: 'fix: by hand' })).state, 'exempt')
  assert.equal(decideRetro(pr({ created: '2026-12-01' })).state, 'exempt')
})

test('retroLine reads the first line, any case, and nothing mid-sentence', () => {
  assert.equal(retroLine('a\nRetro: clean\nb'), 'clean')
  assert.equal(retroLine('retro: `clean`'), 'clean')
  assert.equal(retroLine('the Retro: was fine'), null)
  assert.equal(retroLine(undefined), null)
  assert.equal(retroLine('Retro: `footgun`, `lesson:a-b`'), 'footgun, lesson:a-b')
  assert.equal(retroLine('**Retro: clean**'), 'clean')
  assert.equal(retroLine('**Retro:** clean'), 'clean')
  assert.equal(decideRetro(pr({ body: 'Retro: `footgun`, `lesson:a-b`' })).state, 'pass')
})

test('a backdated close with no retro: does not stand in for the PR line; a current one, or one carrying retro:, does', () => {
  const at = (date, retro = '') => () => `---\nclose: 12.1\ndate: ${date}\nsays: x\n${retro}---\n`
  assert.equal(closesChunk(['plan/pending/12.1.md'], at('2026-12-01')), false)
  assert.equal(closesChunk(['plan/pending/12.1.md'], at(RETRO_FROM)), true)
  assert.equal(closesChunk(['plan/pending/12.1.md'], at('2026-12-01', 'retro: clean\n')), true, 'an early-dated close that says how its Retro went is enough, as on a PR opened after the cutoff')
  assert.equal(closesChunk(['plan/pending/12.1.md'], at('2026-12-01', 'retro:\n')), false, 'an empty retro: says nothing')
})

test('a body lesson: or needs-t: slug must exist on the head, as in a close', () => {
  const rows = { 'identity/footguns.md': '- **guard-test-noop** · a trap → a rule · seen 1×\n', 'plan/NEEDS_T.md': '- **ruleset-bypass-for-t** · x\n' }
  const read = (f) => rows[f] ?? null
  assert.equal(decideRetro(pr({ body: 'Retro: lesson:guard-test-noop, needs-t:ruleset-bypass-for-t', read })).state, 'pass')
  const bad = decideRetro(pr({ body: 'Retro: lesson:no-such-slug', read }))
  assert.equal(bad.state, 'fail')
  assert.match(bad.why, /lesson:no-such-slug is not in identity\/footguns\.md/)
  assert.match(decideRetro(pr({ body: 'Retro: needs-t:guard-test-noop', read })).why, /needs-t:guard-test-noop is not in plan\/NEEDS_T\.md/)
  assert.equal(decideRetro(pr({ body: 'Retro: footgun', read })).state, 'pass', 'footgun and clean name no slug')
})

test('pr-review.yml runs the step beside plan-check, and the script is part of the pipeline', () => {
  const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/pr-review.yml'), 'utf8')
  assert.match(wf, /- name: Plan shape \(plan-check\)\n\s+run: node scripts\/plan-check\.mjs\n\n\s+# [^\n]*\n(?:\s+#[^\n]*\n)*\s+- name: Retro recorded\n\s+run: node scripts\/pr-retro\.mjs --pr "\$PR" --head "\$HEAD_SHA"/)
  assert.ok(PIPELINE_PATHS.includes('scripts/pr-retro.mjs'))
  assert.ok(PIPELINE_PATHS.includes('scripts/plan/retro-local.mjs'), 'the grammar and slug rules it imports are pipeline too')
})

// --- the I/O path the workflow runs: a stub gh on PATH, a temp repo for `git show <head>:<file>` ---

function cli(args, { meta, files, pending, extra = {} }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-retro-'))
  try {
    const repo = path.join(dir, 'repo')
    fs.mkdirSync(path.join(repo, 'plan/pending'), { recursive: true })
    const g = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8' }).trim()
    g('init', '-q', '-b', 'main')
    for (const [k, v] of [['user.email', 't@example.com'], ['user.name', 't']]) g('config', k, v)
    fs.writeFileSync(path.join(repo, 'plan/pending/12.1.md'), pending ?? 'x\n')
    for (const [f, text] of Object.entries(extra)) {
      fs.mkdirSync(path.dirname(path.join(repo, f)), { recursive: true })
      fs.writeFileSync(path.join(repo, f), text)
    }
    g('add', '-A')
    g('commit', '-q', '-m', 'c')
    const bin = path.join(dir, 'bin')
    fs.mkdirSync(bin)
    fs.writeFileSync(path.join(bin, 'gh'), '#!/bin/sh\nif [ "$1" = pr ]; then printf %s "$STUB_META"; else printf %s "$STUB_FILES"; fi\n', { mode: 0o755 })
    const r = spawnSync('node', [path.join(ROOT, 'scripts/pr-retro.mjs'), ...args.map((a) => (a === '<head>' ? g('rev-parse', 'HEAD') : a))], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, PR_RETRO_ROOT: repo, GH_REPO: 'o/r', STUB_META: JSON.stringify(meta), STUB_FILES: JSON.stringify(files), GITHUB_STEP_SUMMARY: '' },
    })
    return { code: r.status, out: r.stdout + r.stderr }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}
const meta = (extra = {}) => ({ title: 'loop: x', labels: [{ name: 'loop:pr' }], body: 'no line', createdAt: `${RETRO_FROM}T09:00:00Z`, headRefName: 'loop/iterate-x', ...extra })

test('--pr exits 1 for a no-close PR with no line, and 0 with one or when opened before retroFrom', () => {
  const none = cli(['--pr', '9', '--head', '<head>'], { meta: meta(), files: ['scripts/a.mjs'] })
  assert.equal(none.code, 1)
  assert.match(none.out, /pr-retro: fail: .*no "Retro:" line/)
  assert.equal(cli(['--pr', '9', '--head', '<head>'], { meta: meta({ body: 'Retro: clean' }), files: ['scripts/a.mjs'] }).code, 0)
  assert.equal(cli(['--pr', '9', '--head', '<head>'], { meta: meta({ createdAt: '2026-12-01T09:00:00Z' }), files: ['scripts/a.mjs'] }).code, 0, 'createdAt is sliced to its day')
})

test('--pr reads the pending close at the head: a current close passes, a backdated one still needs the line', () => {
  const cur = '---\nclose: 12.1\ndate: 2026-12-10\nsays: x\nretro: clean\n---\n'
  const old = '---\nclose: 12.1\ndate: 2026-12-01\nsays: x\n---\n'
  assert.equal(cli(['--pr', '9', '--head', '<head>'], { meta: meta(), files: ['plan/pending/12.1.md'], pending: cur }).code, 0)
  assert.equal(cli(['--pr', '9', '--head', '<head>'], { meta: meta(), files: ['plan/pending/12.1.md'], pending: old }).code, 1)
  assert.equal(cli(['--pr', '9', '--head', '<head>'], { meta: meta(), files: ['plan/pending/12.1.md'], pending: old.replace('says: x', 'says: x\nretro: clean') }).code, 0, 'a PR opened after the cutoff whose close says how its Retro went passes whatever the close is dated')
})

test('--pr reads identity/footguns.md at the head: an old body lesson slug the head lacks fails, one it has passes', () => {
  const lessons = '- **real-slug** · a trap → a rule · seen 1×\n'
  const run = (body) => cli(['--pr', '9', '--head', '<head>'], { meta: meta({ body }), files: ['scripts/a.mjs'], extra: { 'identity/footguns.md': lessons } })
  assert.equal(run('Retro: lesson:real-slug').code, 0)
  const r = run('Retro: lesson:made-up')
  assert.equal(r.code, 1)
  assert.match(r.out, /lesson:made-up is not in identity\/footguns\.md/)
})

test('--dry-run judges every merged PR as if opened on RETRO_ALL_FROM, labelled or not', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-retro-dry-'))
  try {
    fs.writeFileSync(path.join(dir, 'gh'), '#!/bin/sh\nif [ "$2" = --paginate ]; then printf %s \'["scripts/a.mjs"]\'; else printf %s "$STUB_PULLS"; fi\n', { mode: 0o755 })
    const row = (n, body) => ({ n, title: 'fix: by hand', body, labels: [], head: 'fix/by-hand', created: '2026-12-01' })
    const r = spawnSync('node', [path.join(ROOT, 'scripts/pr-retro.mjs'), '--dry-run'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, GH_REPO: 'o/r', STUB_PULLS: JSON.stringify([row(1, 'no line'), row(2, 'Retro: clean')]), GITHUB_STEP_SUMMARY: '' },
    })
    assert.equal(r.status, 0, r.stderr)
    assert.match(r.stdout, /last 2 merged PRs.*: 1 would fail/)
    assert.match(r.stdout, /^#1 fail: /m)
    assert.match(r.stdout, /^#2 pass: /m)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('--body-file exits by the line, and no arguments is a usage error', () => {
  const f = path.join(os.tmpdir(), `pr-retro-body-${process.pid}.md`)
  try {
    fs.writeFileSync(f, '## Summary\n\nRetro: clean\n')
    assert.equal(spawnSync('node', [path.join(ROOT, 'scripts/pr-retro.mjs'), '--body-file', f]).status, 0)
    fs.writeFileSync(f, '## Summary\n')
    assert.equal(spawnSync('node', [path.join(ROOT, 'scripts/pr-retro.mjs'), '--body-file', f]).status, 1)
  } finally {
    fs.rmSync(f, { force: true })
  }
  assert.equal(spawnSync('node', [path.join(ROOT, 'scripts/pr-retro.mjs')]).status, 2)
})

test('slugErrors treats a slug as text, so a regex character neither throws nor matches another row', () => {
  const read = () => '- **abc** · a row\n'
  assert.deepEqual(slugErrors(['lesson:('], read), ['lesson:( is not in identity/footguns.md'])
  assert.deepEqual(slugErrors(['needs-t:a.c'], read), ['needs-t:a.c is not in plan/NEEDS_T.md'], 'a dot is not a wildcard')
})

test('--body-file with a malformed slug reports the grammar, never a RegExp stack', () => {
  const f = path.join(os.tmpdir(), `pr-retro-slug-${process.pid}.md`)
  try {
    for (const slug of ['(', 'a[b', '*', 'x.y']) {
      fs.writeFileSync(f, `## Summary\n\nRetro: lesson:${slug}\n`)
      const r = spawnSync('node', [path.join(ROOT, 'scripts/pr-retro.mjs'), '--body-file', f], { encoding: 'utf8', env: { ...process.env, PR_RETRO_TODAY: RETRO_FROM } })
      assert.equal(r.status, 1, slug)
      assert.doesNotMatch(r.stdout + r.stderr, /SyntaxError|Invalid regular expression|at new RegExp/, slug)
      assert.match(r.stdout + r.stderr, /not clean, lesson:<slug>/, slug)
      const late = spawnSync('node', [path.join(ROOT, 'scripts/pr-retro.mjs'), '--body-file', f], { encoding: 'utf8', env: { ...process.env, PR_RETRO_TODAY: LESSON_RETIRED_FROM } })
      assert.equal(late.status, 1, slug)
      assert.match(late.stdout + late.stderr, /retired on /, slug)
      assert.doesNotMatch(late.stdout + late.stderr, /SyntaxError|Invalid regular expression/, slug)
    }
  } finally {
    fs.rmSync(f, { force: true })
  }
})

test('from RETRO_ALL_FROM every same-repo PR that closes no chunk needs a Retro line, whatever its labels (spec 207, A4)', () => {
  const plain = { title: 'fix: by hand', labels: [], head: 'fix/by-hand', body: '## Summary\nx\n' }
  assert.equal(decideRetro(pr({ ...plain, created: RETRO_ALL_FROM })).state, 'fail')
  const d = decideRetro(pr({ ...plain, created: RETRO_ALL_FROM }))
  assert.match(d.why, /Retro:/)
  assert.match(d.why, /rerun-failed-jobs/, 'the message names the re-run, since a body edit starts no run')
  assert.equal(decideRetro(pr({ ...plain, created: RETRO_ALL_FROM, body: 'Retro: clean' })).state, 'pass')
  assert.equal(decideRetro(pr({ ...plain, created: RETRO_ALL_FROM, closes: true })).state, 'pass')
  assert.equal(decideRetro(pr({ ...plain, created: '2026-12-15' })).state, 'exempt', 'the day before, an unlabelled PR is still exempt')
  assert.equal(decideRetro(pr({ ...plain, labels: ['loop:pr'], created: '2026-12-15' })).state, 'fail', 'and a labelled one is held as before')
})

test('both exemptions stand from RETRO_ALL_FROM: a telemetry-only PR and a nexus-sync PR', () => {
  const plain = { labels: [], created: RETRO_ALL_FROM }
  assert.equal(decideRetro(pr({ ...plain, files: ['telemetry/2026-12-16_abc.md'] })).state, 'exempt')
  assert.equal(decideRetro(pr({ ...plain, head: 'nexus/upgrade-2.5.0', title: 'plan: sync to nexus 2.5.0' })).state, 'exempt')
})

test('A8: from the retirement day a body naming lesson:<slug> fails; opened before it, the old token still reads', () => {
  const lessons = (f) => (f === 'identity/footguns.md' ? '- **guard-test-noop** · a trap → a rule · seen 1×\n' : null)
  const late = decideRetro(pr({ body: 'Retro: lesson:guard-test-noop', created: LESSON_RETIRED_FROM, read: lessons }))
  assert.equal(late.state, 'fail')
  assert.match(late.why, /lesson:<slug> retired on /)
  assert.equal(decideRetro(pr({ body: 'Retro: lesson:guard-test-noop', created: '2026-12-16', read: lessons })).state, 'pass')
  assert.equal(decideRetro(pr({ body: 'Retro: clean', created: LESSON_RETIRED_FROM })).state, 'pass')
})

test('A8: a body that says footgun needs a pending file in the same PR that names one', () => {
  const body = 'Retro: footgun'
  const late = { body, created: LESSON_RETIRED_FROM }
  const no = decideRetro(pr({ ...late }))
  assert.equal(no.state, 'fail')
  assert.match(no.why, /says footgun but the PR adds no plan\/pending/)
  assert.equal(decideRetro(pr({ ...late, trap: true })).state, 'pass')
  assert.equal(decideRetro(pr({ body: 'Retro: needs-t:ruleset-bypass-for-t, footgun', created: LESSON_RETIRED_FROM, read: () => '- **ruleset-bypass-for-t** · x\n' })).state, 'fail')
  assert.equal(decideRetro(pr({ body, created: '2026-12-16' })).state, 'pass', 'a PR opened before the day is read by the old rule')
  const sighting = '---\ndate: 2026-12-17\nfootguns: guard-test-noop\n---\n'
  const added = '---\ndate: 2026-12-17\n---\n## Footguns\n- **new-trap** · a trap → a rule · seen 1× · last 2026-12-17 · open\n'
  assert.equal(namesFootgun(sighting), true)
  assert.equal(namesFootgun(added), true)
  assert.equal(namesFootgun('---\ndate: 2026-12-17\nfootguns: none\n---\n## Notes\nx\n'), false)
  assert.equal(namesFootgun('---\ndate: 2026-12-17\n---\n## Footguns\n\n## Notes\n- **a** · b\n'), false, 'a line under another heading is no footgun')
  assert.equal(pendingNamesFootgun(['scripts/a.mjs', 'plan/pending/x.md'], () => sighting), true)
  assert.equal(pendingNamesFootgun(['plan/pending/README.md'], () => sighting), false)
  assert.equal(pendingNamesFootgun(['plan/pending/x.md'], () => null), false, 'a deleted file names nothing')
})

test('A8: --pr reads the PR own pending files at the head for a body that says footgun', () => {
  const m = meta({ body: 'Retro: footgun', createdAt: `${LESSON_RETIRED_FROM}T09:00:00Z` })
  const trap = '---\ndate: 2026-12-17\nfootguns: guard-test-noop\n---\n'
  assert.equal(cli(['--pr', '9', '--head', '<head>'], { meta: m, files: ['scripts/a.mjs'] }).code, 1)
  assert.equal(cli(['--pr', '9', '--head', '<head>'], { meta: m, files: ['scripts/a.mjs', 'plan/pending/12.1.md'], pending: trap }).code, 0)
})

test('A8: --body-file with a late Retro: footgun fails with no pending footgun on the branch and passes with one', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-retro-bf-'))
  try {
    const repo = path.join(dir, 'repo')
    fs.mkdirSync(path.join(repo, 'plan/pending'), { recursive: true })
    const g = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8' }).trim()
    g('init', '-q', '-b', 'main')
    for (const [k, v] of [['user.email', 't@example.com'], ['user.name', 't']]) g('config', k, v)
    fs.writeFileSync(path.join(repo, 'a.txt'), 'a\n')
    g('add', '-A')
    g('commit', '-q', '-m', 'init')
    const body = path.join(dir, 'body.md')
    fs.writeFileSync(body, '## Summary\n\nRetro: footgun\n')
    const run = () => spawnSync('node', [path.join(ROOT, 'scripts/pr-retro.mjs'), '--body-file', body], { encoding: 'utf8', env: { ...process.env, PR_RETRO_ROOT: repo, PR_RETRO_TODAY: LESSON_RETIRED_FROM } })
    const none = run()
    assert.equal(none.status, 1)
    assert.match(none.stdout + none.stderr, /says footgun but this branch adds no plan\/pending/)
    fs.writeFileSync(path.join(repo, 'plan/pending/my-trap.md'), '---\ndate: 2026-12-17\nfootguns: guard-test-noop\n---\n')
    assert.equal(run().status, 0, 'an untracked pending file counts')
    g('add', '-A')
    assert.equal(run().status, 0, 'a staged one too, with no origin/main to diff against')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
