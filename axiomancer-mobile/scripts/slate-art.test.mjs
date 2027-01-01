// The slate sets on disk: four stones, each with every sliced piece at the pixel
// size the slices were measured on, its two markers, and a provenance record
// that covers the whole folder.

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ART = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/images/slate')
const STONES = ['old', 'pale', 'paper', 'sea']
const registry = fs.readFileSync(path.join(ART, 'index.ts'), 'utf-8')
const painted = [...registry.matchAll(/'(k\d-[a-z]+)': \{ w: (\d+), h: (\d+) \}/g)].map(([, name, w, h]) => ({ name, w: Number(w), h: Number(h) }))

/** A WebP with alpha keeps its canvas size in the VP8X header, each side less one in 24 bits. */
function webpSize(file) {
  const bytes = fs.readFileSync(file)
  assert.equal(bytes.toString('latin1', 12, 16), 'VP8X', file)
  return { w: bytes.readUIntLE(24, 3) + 1, h: bytes.readUIntLE(27, 3) + 1 }
}

test('there are four stones and four sliced pieces', () => {
  assert.deepEqual(fs.readdirSync(ART).filter((d) => fs.statSync(path.join(ART, d)).isDirectory()).sort(), STONES)
  assert.deepEqual(painted.map((p) => p.name), ['k1-panel', 'k2-tag', 'k3-card', 'k4-bar'])
})

for (const stone of STONES) {
  test(`${stone}: every piece is at the size it is sliced at, and every file is covered by its record`, () => {
    for (const { name, w, h } of painted) assert.deepEqual(webpSize(path.join(ART, stone, `${name}.webp`)), { w, h }, name)
    const files = fs.readdirSync(path.join(ART, stone)).filter((f) => f.endsWith('.webp')).sort()
    assert.ok(files.includes('k5-marker.webp') && files.includes('k5-marker-gold.webp'))
    const [record] = JSON.parse(fs.readFileSync(path.join(ART, stone, 'provenance.json'), 'utf-8'))
    assert.deepEqual([...record.covers].sort(), files)
  })
}
