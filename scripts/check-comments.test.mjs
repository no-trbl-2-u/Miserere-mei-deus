// scripts/check-comments.test.mjs — witness for the comment guard: it reads
// comments only, flags history and retired terms, honours `lexicon-ok`, and
// the guarded trees are clean.
//
//   node --test scripts/check-comments.test.mjs

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import fs from 'node:fs'
import os from 'node:os'

import { commentsIn, scanComments, guardRows, countComments, ratchetCounts, ratchetFindings, runRatchet } from './check-comments.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rows = guardRows()
const ids = (text, file = 'x.ts') => scanComments(text, rows, file).map((f) => f.id)

test('line, block and JSDoc comments are all read, with their start lines', () => {
  const text = 'const a = 1 // one\n/* two */\n/**\n * three\n */\nfunction f() {}\n'
  const found = commentsIn(text)
  assert.deepEqual(found.map((c) => c.line), [1, 2, 3])
})

test('a // inside a string or template literal is not a comment', () => {
  const text = "const url = 'https://x // Phase 9'\nconst t = `a ${url} // Spec 33`\n"
  assert.deepEqual(commentsIn(text), [])
  assert.deepEqual(ids(text), [])
})

test('phase, spec and decision numbers in a comment are flagged', () => {
  assert.deepEqual(ids('// Phase 31 fixed this\n'), ['phase-number'])
  assert.deepEqual(ids('// phase R7c deleted the old path\n'), ['phase-number'])
  assert.deepEqual(ids('/** Spec 33 — the tray roll */\nconst x = 1\n'), ['spec-number'])
  assert.deepEqual(ids('// befriend opens mercy (D47)\n'), ['decision-number'])
  assert.deepEqual(ids('// THE BIG NUMBERS rewrite\n'), ['big-numbers'])
})

test('a finding names the line inside a multi-line comment', () => {
  const findings = scanComments('/**\n * fine\n * Spec 26b tuning\n */\nconst x = 1\n', rows, 'x.ts')
  assert.equal(findings[0].line, 3)
})

test('retired lexicon terms in a comment are flagged; lexicon-ok on the line exempts it', () => {
  assert.deepEqual(ids('// strips RELENT from the hand\n'), ['retired-keyword'])
  assert.deepEqual(ids('// strips RELENT from old saves lexicon-ok: migration names it\n'), [])
})

test('a comment that describes the code is clean', () => {
  assert.deepEqual(ids('// Each paid play takes the best-ranked card.\nconst x = 1\n'), [])
})

test('TSX comments are read too', () => {
  const text = 'const a = <View>{/* Phase 4 */}</View>\n'
  assert.deepEqual(ids(text, 'x.tsx'), ['phase-number'])
})

test('the guarded trees are clean', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'check-comments.mjs')], { stdio: 'pipe' })
})

test('the ratchet counts comments but not tool directives', () => {
  const text = '// a\n/** b */\nconst x = 1 // c\n// eslint-disable-next-line no-x\nconst y = 2 // @ts-expect-error\n'
  assert.equal(countComments(text, 'x.ts'), 3)
})

test('the ratchet fails a count over budget and a file with no budget', () => {
  const { over } = ratchetFindings({ 'a.ts': 2 }, { 'a.ts': 3, 'b.ts': 1 })
  assert.deepEqual(over, ['a.ts: 3 comment(s), budget 2', 'b.ts: 1 comment(s), budget 0'])
})

test('the ratchet flags a budget that fell, so it is locked in', () => {
  const { over, loose } = ratchetFindings({ 'a.ts': 2, 'gone.ts': 1 }, { 'a.ts': 1 })
  assert.deepEqual(over, [])
  assert.deepEqual(loose, ['a.ts: 1 comment(s), budget 2', 'gone.ts: 0 comment(s), budget 1'])
})

test('ratchetCounts lists only files that hold a comment', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ratchet-'))
  fs.mkdirSync(path.join(root, 'src'))
  fs.writeFileSync(path.join(root, 'src', 'a.ts'), '// one\nconst a = 1\n')
  fs.writeFileSync(path.join(root, 'src', 'b.ts'), 'const b = 1\n')
  assert.deepEqual(ratchetCounts(['src'], root), { 'src/a.ts': 1 })
  fs.rmSync(root, { recursive: true })
})

test('the ratcheted trees are within budget', () => {
  const r = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'comment-ratchet.json'), 'utf-8'))
  const { over, loose } = ratchetFindings(r.allowed, ratchetCounts(r.dirs))
  assert.deepEqual([...over, ...loose], [])
})

const fixture = (files, ratchet) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ratchet-run-'))
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true })
    fs.writeFileSync(path.join(root, rel), text)
  }
  const file = path.join(root, 'ratchet.json')
  fs.writeFileSync(file, JSON.stringify(ratchet))
  return { root, file, read: () => JSON.parse(fs.readFileSync(file, 'utf-8')) }
}
const quiet = (fn) => {
  const [log, err] = [console.log, console.error]
  console.log = console.error = () => {}
  try { return fn() } finally { console.log = log; console.error = err }
}

test('--ratchet locks a lower count in and never raises one', () => {
  const f = fixture({ 'src/a.ts': '// one\nconst a = 1\n', 'src/b.ts': '// x\n// y\nconst b = 1\n' }, { dirs: ['src'], allowed: { 'src/a.ts': 3, 'src/b.ts': 1 } })
  assert.equal(quiet(() => runRatchet(['--ratchet'], f)), false)
  assert.deepEqual(f.read().allowed, { 'src/a.ts': 3, 'src/b.ts': 1 })
  fs.writeFileSync(path.join(f.root, 'src/b.ts'), 'const b = 1\n')
  assert.equal(quiet(() => runRatchet(['--ratchet'], f)), true)
  assert.deepEqual(f.read().allowed, { 'src/a.ts': 1 })
  fs.rmSync(f.root, { recursive: true })
})

test('--ratchet-add snapshots a tree, and refuses a missing or listed one', () => {
  const f = fixture({ 'lib/c.ts': '/** c */\nconst c = 1\n' }, { dirs: ['src'], allowed: {} })
  assert.equal(quiet(() => runRatchet(['--ratchet-add', 'nope'], f)), false)
  assert.equal(quiet(() => runRatchet(['--ratchet-add', 'lib'], f)), true)
  assert.deepEqual(f.read(), { dirs: ['src', 'lib'], allowed: { 'lib/c.ts': 1 } })
  assert.equal(quiet(() => runRatchet(['--ratchet-add', 'lib'], f)), false)
  fs.rmSync(f.root, { recursive: true })
})

test('JSX text that starts with // or /* is not a comment', () => {
  assert.deepEqual(commentsIn('export const a = <p>// not a comment</p>\n', 'x.tsx'), [])
  assert.deepEqual(commentsIn('export const a = <p>/* nor this */</p>\n', 'x.tsx'), [])
})

test('a real JSX comment beside JSX text is still reported', () => {
  const found = commentsIn('export const a = <p>// text{/* real */}</p>\n', 'x.tsx')
  assert.deepEqual(found.map((c) => c.text), ['/* real */'])
})
