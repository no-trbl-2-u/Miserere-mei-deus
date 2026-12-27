// axiomancer-mobile/scripts/portrait-backings.test.mjs: every pilgrim portrait
// has a dark backing cut from its own shape, and the measures the altarpiece
// places it by are the picture's own.
//
//   node --test axiomancer-mobile/scripts/portrait-backings.test.mjs

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import sharp from 'sharp'

import { backingFile, dilate, fillHoles, readAlpha } from './bake-backings.mjs'
import {
  FIGURES_FILE, PORTRAITS, PORTRAIT_BACKINGS, PORTRAIT_TUNING, closedShape, figuresSource, measureFigure, portraitStems,
} from './bake-portrait-backings.mjs'

/** A backing pixel at or above this alpha is visible black. */
const VISIBLE = 32

const stems = portraitStems()
const portraits = await Promise.all(stems.map(async (stem) => ({
  stem,
  plane: await readAlpha(sharp, path.join(PORTRAITS, `${stem}.webp`)),
})))

test('there are portraits, and the registry names each of them', () => {
  assert.ok(stems.length >= 15)
  const registry = fs.readFileSync(path.join(PORTRAITS, 'index.ts'), 'utf-8')
  for (const stem of stems) {
    assert.ok(registry.includes(`require('./${stem}.webp')`), `${stem}.webp is not registered`)
    assert.ok(registry.includes(`PORTRAIT_FIGURES['${stem}']`), `${stem} does not name its measures`)
  }
})

test('every portrait has a backing the size of its picture, and no backing is left over', async () => {
  const onDisk = fs.readdirSync(PORTRAIT_BACKINGS).filter((f) => f.endsWith('.webp')).sort()
  assert.deepEqual(onDisk, stems.map((s) => backingFile(`${s}.webp`)).sort())
  for (const { stem, plane } of portraits) {
    const backing = await readAlpha(sharp, path.join(PORTRAIT_BACKINGS, backingFile(`${stem}.webp`)))
    assert.deepEqual([backing.width, backing.height], [plane.width, plane.height], stem)
  }
})

test('a backing covers its figure and fills the holes in it', async () => {
  for (const { stem, plane } of portraits) {
    const backing = await readAlpha(sharp, path.join(PORTRAIT_BACKINGS, backingFile(`${stem}.webp`)))
    const shape = closedShape(plane)
    let bare = 0
    for (let i = 0; i < shape.length; i++) if (shape[i] && backing.alpha[i] < 250) bare++
    assert.equal(bare, 0, `${stem}: ${bare} pixel(s) of the figure have no backing`)
    const holes = fillHoles(plane.alpha.map((a) => (a >= PORTRAIT_TUNING.threshold ? 1 : 0)), plane.width, plane.height)
      .reduce((n, v, i) => n + (v && plane.alpha[i] < PORTRAIT_TUNING.threshold ? 1 : 0), 0)
    assert.ok(holes > 0, `${stem}: the fixture art has no hole, so this proves nothing`)
  }
})

test('a backing stays inside its figure once the gaps between strokes are closed', async () => {
  for (const { stem, plane } of portraits) {
    const backing = await readAlpha(sharp, path.join(PORTRAIT_BACKINGS, backingFile(`${stem}.webp`)))
    const band = dilate(closedShape(plane), plane.width, plane.height, 2)
    let outside = 0
    for (let i = 0; i < band.length; i++) if (!band[i] && backing.alpha[i] >= VISIBLE) outside++
    assert.equal(outside, 0, `${stem}: the backing spreads past the figure`)
  }
})

test('the measures on disk are the pictures\' own: a changed portrait needs a new bake', () => {
  const fresh = figuresSource(portraits.map(({ stem, plane }) => ({ stem, figure: measureFigure(plane) })))
  assert.equal(fs.readFileSync(FIGURES_FILE, 'utf-8').replace(/\r\n/g, '\n'), fresh, 'run node scripts/bake-portrait-backings.mjs')
})
