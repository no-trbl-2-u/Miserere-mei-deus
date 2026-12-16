// scripts/lessons-merge.test.mjs — witness for the plan/NEEDS_T.md merge
// driver (Phase ML1a). Pins the by-slug union (one row, higher count, later
// date), the refusals (byte cap, malformed row, clashing rewrites), that
// untouched rows keep their place, that check-lessons accepts every merge it
// emits, and that the driver is registered from the repo's own setup path
// for plan/NEEDS_T.md alone (the counted lessons list it also merged retired
// into identity/footguns.md with spec 207, D212).
//
//   node --test scripts/lessons-merge.test.mjs

import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { lintNeedsT, MAX_BYTES } from './check-lessons.mjs'
import { conflictText, mergeNeedsT } from './lessons-merge.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPT = path.join(ROOT, 'scripts', 'lessons-merge.mjs')

const row = (slug, { what = 'renew the token', blocks = 'deploys', seen = 1, last = '2026-10-12' } = {}) =>
  `- **${slug}** · ${what} · blocks: ${blocks} · workaround: none · seen ${seen}× · last ${last}`
const doc = (...lines) => ['# Needs T', '', '> header prose', '', '## Open', '', ...lines, ''].join('\n')

function merged(base, ours, theirs) {
  const r = mergeNeedsT(base, ours, theirs)
  assert.equal(r.ok, true, r.reason)
  assert.deepEqual(lintNeedsT(r.text).findings, [], 'check-lessons accepts the merge')
  return r.text
}

test('both sides bump one slug: one row, higher count, later date', () => {
  const base = doc(row('a', { seen: 2, last: '2026-10-01' }))
  const ours = doc(row('a', { seen: 3, last: '2026-10-05' }))
  const theirs = doc(row('a', { seen: 3, last: '2026-10-07' }))
  assert.equal(merged(base, ours, theirs), doc(row('a', { seen: 3, last: '2026-10-07' })))
})

test('a field one side changed is taken from that side', () => {
  const base = doc(row('a'))
  const ours = doc(row('a', { blocks: 'every push', seen: 2, last: '2026-10-13' }))
  const theirs = doc(row('a', { seen: 2, last: '2026-10-14' }))
  assert.equal(merged(base, ours, theirs), doc(row('a', { blocks: 'every push', seen: 2, last: '2026-10-14' })))
})

test("both sides add the same slug in different places: one row, at ours' place", () => {
  const base = doc(row('x'), row('y'))
  const ours = doc(row('new', { seen: 1, last: '2026-10-02' }), row('x'), row('y'))
  const theirs = doc(row('x'), row('y'), row('new', { seen: 2, last: '2026-10-01' }))
  assert.equal(merged(base, ours, theirs), doc(row('new', { seen: 2, last: '2026-10-02' }), row('x'), row('y')))
})

test('each side adds a different slug at the same spot: both survive, ours first', () => {
  const base = doc(row('x'))
  const ours = doc(row('x'), row('o'))
  const theirs = doc(row('x'), row('t'))
  assert.equal(merged(base, ours, theirs), doc(row('x'), row('o'), row('t')))
})

test('a row on one side only, and untouched rows, keep their text and place', () => {
  const base = doc(row('a'), row('b'), row('c'))
  const ours = doc(row('a'), row('b', { seen: 2, last: '2026-10-20' }), row('c'))
  const theirs = doc(row('a'), row('b'), row('c'), row('d'))
  assert.equal(merged(base, ours, theirs), doc(row('a'), row('b', { seen: 2, last: '2026-10-20' }), row('c'), row('d')))
})

test('a row deleted on one side and untouched on the other stays deleted', () => {
  const base = doc(row('a'), row('b'))
  const ours = doc(row('a'))
  const theirs = doc(row('a'), row('b'), row('c'))
  assert.equal(merged(base, ours, theirs), doc(row('a'), row('c')))
})

test('non-row edits on separate lines merge as git would', () => {
  const base = doc(row('a'))
  const ours = base.replace('> header prose', '> header prose, reworded')
  const theirs = doc(row('a', { seen: 2, last: '2026-10-20' }))
  assert.equal(merged(base, ours, theirs), doc(row('a', { seen: 2, last: '2026-10-20' })).replace('> header prose', '> header prose, reworded'))
})

test('refuses a merge whose row breaches the byte cap', () => {
  const what = 'x'.repeat(MAX_BYTES - 95)
  const ours = doc(row('a', { what, blocks: 'deploys and pushes' }))
  const theirs = doc(row('a', { what, seen: 1000000 }))
  for (const side of [ours, theirs]) assert.ok(Buffer.byteLength(side.split('\n')[6]) <= MAX_BYTES, 'each side fits on its own')
  const r = mergeNeedsT(doc(row('a', { what })), ours, theirs)
  assert.equal(r.ok, false)
  assert.match(r.reason, /bytes \(max 500\)/)
})

test('refuses a malformed row rather than passing it through', () => {
  const base = doc(row('a'))
  const r = mergeNeedsT(base, doc(row('a'), '- **b** · no blocks · seen 1× · last 2026-10-12'), base)
  assert.equal(r.ok, false)
  assert.match(r.reason, /ours line 8 is not a well-formed row/)
})

test('refuses when both sides rewrote the move', () => {
  const base = doc(row('a'))
  const r = mergeNeedsT(base, doc(row('a', { what: 'move one' })), doc(row('a', { what: 'move two' })))
  assert.equal(r.ok, false)
  assert.match(r.reason, /both sides changed the move of 'a'/)
})

test('refuses a row deleted on one side and bumped on the other', () => {
  const base = doc(row('a'), row('b'))
  const r = mergeNeedsT(base, doc(row('a')), doc(row('a'), row('b', { seen: 2 })))
  assert.equal(r.ok, false)
  assert.match(r.reason, /'b' was deleted by ours and changed by theirs/)
})

test('refuses a clash outside the rows', () => {
  const base = doc(row('a'))
  const r = mergeNeedsT(base, base.replace('# Needs T', '# Needs T one'), base.replace('# Needs T', '# Needs T two'))
  assert.equal(r.ok, false)
  assert.match(r.reason, /outside the rows/)
})

test('a refusal leaves ordinary conflict markers, even where a line merge was clean', () => {
  const base = doc(row('x'))
  const text = conflictText(base, doc(row('x'), row('o')), doc(row('t'), row('x')))
  assert.match(text, /^<{7} ours$/m)
  assert.match(text, /^>{7} theirs$/m)
})

test('the CLI writes the merge into <ours>, and markers plus exit 1 on a refusal', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lessons-merge-test-'))
  try {
    const write = (name, text) => (fs.writeFileSync(path.join(dir, name), text), path.join(dir, name))
    const base = doc(row('a'))
    const args = [write('O', base), write('A', doc(row('a', { seen: 2 }))), write('B', doc(row('a'), row('b')))]
    execFileSync(process.execPath, [SCRIPT, ...args, 'plan/NEEDS_T.md'])
    assert.equal(fs.readFileSync(args[1], 'utf8'), doc(row('a', { seen: 2 }), row('b')))

    const bad = [write('O2', base), write('A2', doc(row('a', { what: 'one' }))), write('B2', doc(row('a', { what: 'two' })))]
    const r = spawnSync(process.execPath, [SCRIPT, ...bad, 'plan/NEEDS_T.md'], { encoding: 'utf8' })
    assert.equal(r.status, 1)
    assert.match(r.stderr, /refused plan\/NEEDS_T\.md/)
    assert.match(fs.readFileSync(bad[1], 'utf8'), /^<{7} /m)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('registration: .gitattributes names the driver for plan/NEEDS_T.md alone, and SessionStart registers it', () => {
  const attrs = fs.readFileSync(path.join(ROOT, '.gitattributes'), 'utf8')
  const named = [...attrs.matchAll(/^(\S+)\s+.*\bmerge=lessons\b/gm)].map((m) => m[1])
  assert.deepEqual(named, ['plan/NEEDS_T.md'])
  const settings = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude', 'settings.json'), 'utf8'))
  const commands = settings.hooks.SessionStart.flatMap((h) => h.hooks.map((x) => x.command))
  const reg = commands.find((c) => /config merge\.lessons\.driver /.test(c))
  assert.ok(reg, 'a SessionStart command sets merge.lessons.driver')
  assert.match(reg, /scripts\/lessons-merge\.mjs %O %A %B %P/)
  assert.ok(commands.some((c) => /config core\.hooksPath/.test(c)), 'beside the core.hooksPath registration')
})

test('a real git merge with the driver registered keeps one row', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lessons-merge-repo-'))
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  try {
    git('init', '-q', '-b', 'main')
    git('config', 'user.email', 't@example.com')
    git('config', 'user.name', 't')
    git('config', 'merge.lessons.driver', `"${process.execPath}" "${SCRIPT}" %O %A %B %P`)
    fs.mkdirSync(path.join(dir, 'plan'))
    fs.writeFileSync(path.join(dir, '.gitattributes'), 'plan/NEEDS_T.md merge=lessons\n')
    const file = path.join(dir, 'plan', 'NEEDS_T.md')
    fs.writeFileSync(file, doc(row('x'), row('y')))
    git('add', '.')
    git('commit', '-q', '-m', 'base')
    git('switch', '-q', '-c', 'side')
    fs.writeFileSync(file, doc(row('x'), row('y'), row('dup', { seen: 2, last: '2026-10-19' })))
    git('commit', '-q', '-am', 'side')
    git('switch', '-q', 'main')
    fs.writeFileSync(file, doc(row('dup', { seen: 1, last: '2026-10-20' }), row('x'), row('y')))
    git('commit', '-q', '-am', 'main')
    git('merge', '-q', '--no-edit', 'side')
    assert.equal(fs.readFileSync(file, 'utf8'), doc(row('dup', { seen: 2, last: '2026-10-20' }), row('x'), row('y')))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
