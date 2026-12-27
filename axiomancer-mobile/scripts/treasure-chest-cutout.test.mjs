// axiomancer-mobile/scripts/treasure-chest-cutout.test.mjs — the /cache chest
// stands free of its black box (spec 337, A3).
//
//   node --test axiomancer-mobile/scripts/treasure-chest-cutout.test.mjs
//
// Every pixel on the picture's border is fully clear, and the chest's own dark
// parts (its outline, its hinge shadows) stay opaque: the key takes only the
// black joined to the border, not every dark pixel.

import assert from 'node:assert/strict'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CHEST = path.join(MOBILE, 'assets', 'images', 'treasure', 'treasure-box-a.webp')

async function load() {
  const { default: sharp } = await import('sharp')
  const { data, info } = await sharp(CHEST).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

test('every pixel on the chest picture border is fully clear', async () => {
  const { data, width: w, height: h } = await load()
  const alpha = (x, y) => data[(y * w + x) * 4 + 3]
  for (let x = 0; x < w; x++) {
    assert.equal(alpha(x, 0), 0, `top edge x=${x}`)
    assert.equal(alpha(x, h - 1), 0, `bottom edge x=${x}`)
  }
  for (let y = 0; y < h; y++) {
    assert.equal(alpha(0, y), 0, `left edge y=${y}`)
    assert.equal(alpha(w - 1, y), 0, `right edge y=${y}`)
  }
})

test('the chest keeps its own dark parts opaque, and keeps its size', async () => {
  const { data, width: w, height: h } = await load()
  assert.deepEqual([w, h], [640, 640])
  let darkOpaque = 0
  let opaque = 0
  for (let i = 0; i < w * h; i++) {
    const a = data[i * 4 + 3]
    if (a < 250) continue
    opaque++
    if (Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) <= 30) darkOpaque++
  }
  assert.ok(opaque > 50000, `the chest body stays opaque (${opaque})`)
  assert.ok(darkOpaque > 1000, `dark parts inside the outline stay opaque (${darkOpaque})`)
})
