// scripts/merge-losses.test.mjs: what a resolved conflict threw away. The shapes are the ones the merge bot
// left on #2493, #2495 and #2501 (2026-12-29), and the good merges it must not refuse.
//
//   node --test scripts/merge-losses.test.mjs

import assert from 'node:assert/strict'
import test from 'node:test'

import { conflictHunks, mergeLosses } from './merge-losses.mjs'

const file = (...middle) => ['top', ...middle, 'bottom', ''].join('\n')
const sides = (losses) => losses.map((l) => `${l.hunk}:${l.side}`)

test('main\'s half kept whole: the PR\'s side is lost, and the lines that went are named', () => {
  const lost = mergeLosses({
    base: file("return 'lasts the combat'"),
    ours: file("return id === 'inferno' ? 'drops by 1 each turn' : 'lasts the combat'"),
    theirs: file("return next ? 'holds' : 'lasts the combat'"),
    resolved: file("return next ? 'holds' : 'lasts the combat'"),
  })
  assert.deepEqual(lost, [{ hunk: 1, side: 'ours', lines: ["return id === 'inferno' ? 'drops by 1 each turn' : 'lasts the combat'"] }])
})

test('both halves kept, in either order, loses nothing', () => {
  const s = { base: file(), ours: file('mine one', 'mine two'), theirs: file('main one') }
  assert.deepEqual(mergeLosses({ ...s, resolved: file('mine one', 'mine two', 'main one') }), [])
  assert.deepEqual(mergeLosses({ ...s, resolved: file('main one', 'mine one', 'mine two') }), [])
})

test('one new line that carries both edits loses nothing, though neither line survives', () => {
  assert.deepEqual(mergeLosses({
    base: file('words({ ward: 0, brine: 0, leech: 0 })'),
    ours: file('words({ ward: 0, brine: 0, leech: 0, tangle: 8 })'),
    theirs: file('words({ ward: 0, brittle: 0, leechTurns: 0 })'),
    resolved: file('words({ ward: 0, brittle: 0, leechTurns: 0, tangle: 8 })'),
  }), [])
})

test('neither half kept names both sides', () => {
  const s = { base: file('old'), ours: file('alpha beta'), theirs: file('gamma delta') }
  assert.deepEqual(sides(mergeLosses({ ...s, resolved: file('old') })), ['1:ours', '1:theirs'])
})

test('each conflict is judged alone: one good hunk does not cover for a bad one', () => {
  const wide = (a, b) => ['top', a, ...Array.from({ length: 12 }, (_, i) => `same ${i}`), b, ''].join('\n')
  const lost = mergeLosses({ base: wide('a', 'b'), ours: wide('mine first', 'mine second'), theirs: wide('main first', 'main second'), resolved: wide('mine first\nmain first', 'main second') })
  assert.deepEqual(sides(lost), ['2:ours'])
})

test('a side that only deleted, or added what the other side or the base has, is not judged', () => {
  assert.deepEqual(mergeLosses({ base: file('old line'), ours: file(), theirs: file('new line'), resolved: file('new line') }), [])
  assert.deepEqual(mergeLosses({ base: file('x'), ours: file('both add this', 'x'), theirs: file('both add this', 'y'), resolved: file('both add this', 'y') }), [])
})

test('a file both sides added has an empty base and is still judged', () => {
  assert.deepEqual(sides(mergeLosses({ base: '', ours: 'mine only\n', theirs: 'main only\n', resolved: 'main only\n' })), ['1:ours'])
})

test('conflictHunks reads each side of a diff3 merge', () => {
  assert.deepEqual(conflictHunks('a\n<<<<<<< ours\no\n||||||| base\nb\n=======\nt\n>>>>>>> theirs\nz\n'), [{ ours: ['o'], base: ['b'], theirs: ['t'] }])
  assert.deepEqual(conflictHunks('no conflict\n'), [])
})
