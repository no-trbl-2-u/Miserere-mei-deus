// The judge behind the act 1 walk's look at the smith's bench.

import assert from 'node:assert/strict'
import { test } from 'node:test'

import { benchProblem } from './smith-bench-fit.mjs'

const face = (i) => {
    const left = 70 + (i % 6) * 47
    const top = 300 + Math.floor(i / 6) * 78
    return { left, right: left + 46, top, bottom: top + 46 }
}
const bench = (over = {}) => ({
    width: 360,
    height: 740,
    faces: Array.from({ length: 24 }, (_, i) => face(i)),
    row: { left: 14, right: 346, top: 600, bottom: 650 },
    button: { left: 14, right: 346, top: 658, bottom: 710 },
    scrolls: 0,
    ...over,
})
const withFace = (box) => bench({ faces: [...bench().faces.slice(1), { ...face(0), ...box }] })

test('a bench that is whole on the screen is sound', () => {
    assert.equal(benchProblem(bench()), null)
})

test('each way a bench can fail to fit is named', () => {
    assert.match(benchProblem(bench({ row: null })), /missing/)
    assert.match(benchProblem(bench({ faces: bench().faces.slice(6) })), /18 faces/)
    assert.match(benchProblem(withFace({ right: face(0).left + 40 })), /40 by 46 px/)
    assert.match(benchProblem(withFace({ left: 320, right: 366 })), /a face is off the screen/)
    assert.match(benchProblem(bench({ row: { left: 14, right: 346, top: 570, bottom: 620 } })), /covers 10 px of the lowest dice/)
    assert.match(benchProblem(bench({ button: { left: 14, right: 346, top: 640, bottom: 690 } })), /covers the bill/)
    assert.match(benchProblem(bench({ button: { left: 14, right: 346, top: 700, bottom: 752 } })), /button is off the screen/)
    assert.match(benchProblem(bench({ scrolls: 24 })), /scrolls by 24 px/)
})
