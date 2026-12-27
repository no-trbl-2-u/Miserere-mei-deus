// Unit tests for scripts/lib/levelup-fit.mjs (node --test; no browser).

import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
    ALTARPIECE_PLACES, LEVELUP_CONTROLS, STAT_GLYPHS, altarpieceProblems, brightShare, levelUpFitProblems,
} from './lib/levelup-fit.mjs'

const VIEW = { width: 360, height: 740 }
const box = (x, y, width, height) => ({ x, y, width, height })

/** A sheet that fits: the page under it, every control inside, nothing scrolling. */
function fitting() {
    const controls = {}
    LEVELUP_CONTROLS.forEach((id, i) => { controls[id] = box(20 + (i % 3) * 110, 300 + i * 40, 90, 44) })
    return { sheet: box(0, 0, 360, 664), page: box(0, 0, 360, 664), controls, scrollers: [] }
}

test('a sheet with every control whole and nothing scrolling fits', () => {
    assert.deepEqual(levelUpFitProblems(fitting(), VIEW), [])
})

test('names a control cut by the foot of the screen', () => {
    const seen = fitting()
    seen.controls['levelup-modal-commit'] = box(16, 720, 180, 48)
    assert.ok(levelUpFitProblems(seen, VIEW).includes('levelup-modal-commit is cut by the screen'))
})

test('names a missing control and a sheet not drawn', () => {
    const seen = fitting()
    seen.controls['levelup-modal-dec-mind'] = null
    assert.deepEqual(levelUpFitProblems(seen, VIEW), ['levelup-modal-dec-mind is not drawn'])
    assert.deepEqual(levelUpFitProblems({ ...seen, sheet: null }, VIEW), ['the sheet is not drawn'])
})

test('names a plus or minus under 44 by 38, but not COMMIT', () => {
    const seen = fitting()
    seen.controls['levelup-modal-inc-body'] = box(130, 300, 40, 44)
    seen.controls['levelup-modal-dec-body'] = box(130, 350, 60, 30)
    seen.controls['levelup-modal-deliberate'] = box(200, 600, 120, 30)
    const problems = levelUpFitProblems(seen, VIEW)
    assert.ok(problems.includes('levelup-modal-inc-body is 40 by 44, under 44 by 38'))
    assert.ok(problems.includes('levelup-modal-dec-body is 60 by 30, under 44 by 38'))
    assert.equal(problems.length, 2)
})

test('names a sheet shorter than the page behind it', () => {
    const seen = fitting()
    seen.sheet = box(0, 0, 360, 400)
    seen.controls = Object.fromEntries(Object.entries(seen.controls).map(([id]) => [id, box(20, 100, 90, 44)]))
    assert.deepEqual(levelUpFitProblems(seen, VIEW), ['the sheet does not cover the whole page'])
})

test('names anything that scrolls', () => {
    assert.deepEqual(levelUpFitProblems({ ...fitting(), scrollers: ['the document'] }, VIEW), ['the document scrolls'])
})

test('names a control that moved since an earlier look', () => {
    const before = fitting().controls
    const seen = fitting()
    seen.controls['levelup-modal-commit'] = { ...before['levelup-modal-commit'], y: before['levelup-modal-commit'].y + 12 }
    assert.deepEqual(levelUpFitProblems(seen, VIEW, before), ['levelup-modal-commit moved'])
    assert.deepEqual(levelUpFitProblems(fitting(), VIEW, before), [])
})

/** A Character page that fits: every place inside it, every icon drawn. */
function altarpiece() {
    return {
        page: box(0, 0, 360, 664),
        places: Object.fromEntries(ALTARPIECE_PLACES.map((id, i) => [id, box(28, 10 + i * 60, 304, 44)])),
        glyphs: Object.fromEntries(STAT_GLYPHS.map((id) => [id, 0.3])),
        scrollers: [],
    }
}

test('a Character page with everything whole, drawn and still fits', () => {
    assert.deepEqual(altarpieceProblems(altarpiece()), [])
})

test('names a place under the dock, a place not drawn and a page that scrolls', () => {
    const seen = altarpiece()
    seen.places['ascend-bar'] = box(28, 640, 304, 44)
    seen.places['self-vitae'] = null
    seen.scrollers = ['the Character page']
    assert.deepEqual(altarpieceProblems(seen), ['self-vitae is not drawn', 'ascend-bar is cut by the page', 'the Character page scrolls'])
    assert.deepEqual(altarpieceProblems({ ...seen, page: null }), ['the Character page is not drawn'])
})

test('names a stat icon that takes its place but is not in the picture', () => {
    const seen = altarpiece()
    seen.glyphs['self-base-arch-mind-glyph'] = 0.001
    assert.deepEqual(altarpieceProblems(seen), ['self-base-arch-mind-glyph is not in the picture (0.1% bright)'])
})

test('counts the bright pixels of a picture', () => {
    const data = new Uint8Array(4 * 4)
    data.set([234, 226, 206, 255], 0)
    data.set([20, 18, 16, 255], 4)
    data.set([20, 18, 16, 255], 8)
    data.set([234, 226, 206, 255], 12)
    assert.equal(brightShare({ data, width: 2, height: 2 }), 0.5)
})
