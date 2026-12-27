// axiomancer-mobile/scripts/build-title-assets.test.mjs — the splash wordmark is
// set in the title screen's face.
//
//   node --test axiomancer-mobile/scripts/build-title-assets.test.mjs

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

import { WORDMARK_FONT, wordmarkTextOptions } from './build-title-assets.mjs'

const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(path.join(MOBILE, 'package.json'))

test('the splash wordmark is set in Uncial Antiqua', () => {
  assert.equal(WORDMARK_FONT, 'Uncial Antiqua')
  const ttf = require.resolve('@expo-google-fonts/uncial-antiqua/400Regular/UncialAntiqua_400Regular.ttf')
  assert.ok(fs.existsSync(ttf))
})

test('the wordmark is drawn from the Uncial Antiqua family and its own TTF', () => {
  const { font, fontfile } = wordmarkTextOptions()
  assert.equal(font, 'Uncial Antiqua 300')
  assert.equal(path.basename(fontfile), 'UncialAntiqua_400Regular.ttf')
  assert.ok(fs.existsSync(fontfile))
})

test('the splash record names Uncial Antiqua and no Pirata One font is bundled', () => {
  const record = fs.readFileSync(path.join(MOBILE, 'assets', 'images', 'splash-icon.provenance.json'), 'utf-8')
  assert.match(record, /set in Uncial Antiqua/)
  assert.doesNotMatch(record, /Pirata/)
  const fontsDir = path.join(MOBILE, 'assets', 'fonts')
  const files = fs.existsSync(fontsDir)
    ? fs.readdirSync(fontsDir, { recursive: true }).map(String)
    : []
  assert.deepEqual(files.filter((f) => /pirata/i.test(f)), [])
})
