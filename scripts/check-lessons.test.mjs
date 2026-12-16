// scripts/check-lessons.test.mjs — witness for the reflexes and NEEDS_T
// lint. Pins the reflexes line cap and the NEEDS_T row format, unique slugs,
// the byte cap and the footgun overlap, and runs the lint against the live
// plan/reflexes.md and plan/NEEDS_T.md so a malformed row fails the root
// `npm test`. The counted lessons list it once linted retired into
// identity/footguns.md (spec 207, D212); its file must not come back.
//
//   node --test scripts/check-lessons.test.mjs

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { footgunSlugs, lintNeedsT, lintReflexes, MAX_BYTES } from './check-lessons.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('reflexes over 50 lines is a finding', () => {
  assert.deepEqual(lintReflexes('x\n'.repeat(50)), [])
  assert.match(lintReflexes('x\n'.repeat(51))[0], /51 lines/)
})

const needs = (...lines) => ['# Needs T', '', '> - **header** · not linted', '', '## Open', '', ...lines, ''].join('\n')
const item = (slug, what = 'rotate the token') =>
  `- **${slug}** · ${what} · blocks: issue mirrors · workaround: none · seen 1× · last 2026-10-14`

test('a well-formed NEEDS_T item passes; header prose is not linted', () => {
  const r = lintNeedsT(needs(item('one')))
  assert.deepEqual(r.findings, [])
  assert.equal(r.items, 1)
})

test('a NEEDS_T item missing blocks or workaround is a finding', () => {
  const r = lintNeedsT(needs('- **x** · rotate it · seen 1× · last 2026-10-14'))
  assert.match(r.findings[0], /does not match/)
})

test('a NEEDS_T item over 500 bytes is a finding', () => {
  const r = lintNeedsT(needs(item('long', 'x'.repeat(MAX_BYTES))))
  assert.match(r.findings[0], /bytes \(max 500\)/)
})

test('a NEEDS_T slug that is also a footgun is a finding', () => {
  const r = lintNeedsT(needs(item('dup')), ['dup'])
  assert.match(r.findings[0], /'dup' is also a footgun/)
  assert.deepEqual(lintNeedsT(needs(item('dup')), ['other']).findings, [])
})

test('duplicate NEEDS_T slugs are a finding', () => {
  const r = lintNeedsT(needs(item('same'), item('same')))
  assert.match(r.findings[0], /duplicate slug 'same'/)
})

test('footgunSlugs reads every line of a footgun list, whatever its section', () => {
  const text = ['# Footguns', '', '## Open', '', '- **a** · t → r · seen 1× · last 2026-12-16 · open', '## Watch', '- **b** · t → r · seen 2× · last 2026-12-16 · watch', ''].join('\n')
  assert.deepEqual(footgunSlugs(text), ['a', 'b'])
})

test('the live plan/reflexes.md and plan/NEEDS_T.md are clean, and the lessons list is gone', () => {
  assert.deepEqual(lintReflexes(fs.readFileSync(path.join(ROOT, 'plan', 'reflexes.md'), 'utf8')), [])
  const traps = footgunSlugs(fs.readFileSync(path.join(ROOT, 'identity', 'footguns.md'), 'utf8'))
  const needsT = lintNeedsT(fs.readFileSync(path.join(ROOT, 'plan', 'NEEDS_T.md'), 'utf8'), traps)
  assert.deepEqual(needsT.findings, [])
  assert.equal(fs.existsSync(path.join(ROOT, 'plan', ['lessons', 'md'].join('.'))), false)
})

test('the CLI exits 0 on the live files', () => {
  const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'check-lessons.mjs')], { encoding: 'utf8' })
  assert.match(out, /format clean/)
})
