// axiomancer-mobile/scripts/build-title-assets.wordmark.test.mjs — the shipped
// splash wordmark is what the builder renders today.
//
//   node --test axiomancer-mobile/scripts/build-title-assets.wordmark.test.mjs

import assert from 'node:assert/strict'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

import { renderWordmark } from './build-title-assets.mjs'

const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sharp = createRequire(path.join(MOBILE, 'package.json'))('sharp')

const alphaOf = (input) => sharp(input).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true })

test('the shipped splash PNG matches a fresh render of the wordmark', async () => {
  const shipped = await alphaOf(path.join(MOBILE, 'assets', 'images', 'splash-icon.png'))
  const fresh = await alphaOf(await renderWordmark(sharp, 1200))
  assert.deepEqual([shipped.info.width, shipped.info.height], [fresh.info.width, fresh.info.height])
  let diff = 0
  for (let i = 0; i < fresh.data.length; i++) diff += Math.abs(fresh.data[i] - shipped.data[i])
  const mean = diff / fresh.data.length
  assert.ok(mean < 4, `mean alpha difference ${mean.toFixed(2)} of 255`)
})
