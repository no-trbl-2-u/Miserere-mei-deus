// Unit tests for scripts/lib/levelup-fit.mjs (node --test; no browser).

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { LEVELUP_CONTROLS, levelUpFitProblems } from './lib/levelup-fit.mjs'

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
