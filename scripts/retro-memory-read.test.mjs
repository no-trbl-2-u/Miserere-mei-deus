// Spec 207 (RC1e): every building and closing verb reads the retro memory where it orients.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (f) => readFileSync(join(root, f), 'utf8')

export const READERS = {
  '/next': 'skills/next.md',
  '/ship-a-chunk': 'skills/ship-a-chunk.md',
  '/iterate': 'skills/iterate.md',
  '/critique': 'skills/critique.md',
  '/plot': 'skills/plot.md',
  '/messy': 'skills/messy.md',
  '/bug': 'skills/bug.md',
  '/fix-ci': 'skills/fix-ci.md',
  '/review-fix': 'skills/review-fix.md',
  '/pilot': 'skills/pilot.md',
  '/heads-down': 'skills/heads-down.md',
}

for (const [verb, file] of Object.entries(READERS)) {
  test(`${verb} reads the footguns and the reflexes`, () => {
    const text = read(file)
    assert.match(text, /identity\/footguns\.md/, `${file} names identity/footguns.md`)
    assert.match(text, /plan\/reflexes\.md/, `${file} names plan/reflexes.md`)
  })
}

test('the header of plan/reflexes.md names every verb that reads it', () => {
  const header = read('plan/reflexes.md').split(/\n\s*\n1\. /)[0]
  for (const verb of Object.keys(READERS)) assert.ok(header.includes('`' + verb + '`'), `header names ${verb}`)
})
