// scripts/no-content-placeholders.test.mjs — no placeholder ships (spec 316, A10).
//
// Every player-facing line in Act 1 is written. A `[content]` or
// `[NPC Content Needed]` mark left in shipping source would reach a screen, so
// this test walks the app and the engine's source and fails on any mark it
// finds outside tests, fixtures and the one file that defines the mark.
//
// `axiomancer-mechanics/content/` is not walked: it holds the story's Markdown,
// which no build imports.
//
//   node --test scripts/no-content-placeholders.test.mjs

import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The marks that stand in for unwritten words. */
export const MARKS = ['[content]', '[NPC Content Needed]']

/** The trees that ship. */
const SHIPPING_ROOTS = ['axiomancer-mobile', 'axiomancer-mechanics/src']

/** Directories that never ship: dependencies, build output, tests and fixtures. */
const SKIP_DIRS = new Set([
  'node_modules', '.expo', 'dist', 'coverage', 'web-build', 'android', 'ios',
  '__tests__', 'e2e', 'test-utils', 'fixtures', 'scripts',
])

const SOURCE = /\.(ts|tsx|js|jsx|mjs|json)$/
const TEST_FILE = /\.(test|spec)\.[a-z]+$|\.fixture\.[a-z]+$/

/**
 * The files that may carry a mark, each with its reason. Keep it short: a
 * file belongs here only if it defines the placeholder mechanism itself.
 */
export const ALLOWED = Object.freeze({
  'axiomancer-mechanics/src/World/MapEvents/types.ts':
    'defines CACHE_ACTION_PLACEHOLDER, the one stand-in for an unwritten line; every other file imports it',
})

function walk(dir, out) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith('.')) walk(join(dir, entry.name), out)
    } else if (SOURCE.test(entry.name) && !TEST_FILE.test(entry.name)) {
      out.push(join(dir, entry.name))
    }
  }
}

/** Each `path:line: mark` in `text`, for the report. */
export function marksIn(text, file) {
  const hits = []
  text.split('\n').forEach((line, i) => {
    for (const mark of MARKS) if (line.includes(mark)) hits.push(`${file}:${i + 1}: ${mark}`)
  })
  return hits
}

function shippingFiles() {
  const files = []
  for (const root of SHIPPING_ROOTS) walk(join(ROOT, root), files)
  return files.map((f) => relative(ROOT, f).split(sep).join('/')).sort()
}

test('no shipping source carries a placeholder mark outside the allowed definition', () => {
  const hits = shippingFiles()
    .filter((f) => !(f in ALLOWED))
    .flatMap((f) => marksIn(readFileSync(join(ROOT, f), 'utf8'), f))
  assert.deepEqual(hits, [], `Write the words, or import CACHE_ACTION_PLACEHOLDER instead of the literal:\n  ${hits.join('\n  ')}`)
})

test('every allowed file still defines the mark, so the list cannot go stale', () => {
  for (const [file, reason] of Object.entries(ALLOWED)) {
    assert.ok(reason.length > 0, `${file} has no reason`)
    assert.ok(marksIn(readFileSync(join(ROOT, file), 'utf8'), file).length > 0, `${file} no longer carries a mark: drop it from ALLOWED`)
  }
})

test('the scan reads both marks and names the line', () => {
  assert.deepEqual(marksIn("a\nb '[content]'\n[NPC Content Needed] c", 'x.ts'), ['x.ts:2: [content]', 'x.ts:3: [NPC Content Needed]'])
})
