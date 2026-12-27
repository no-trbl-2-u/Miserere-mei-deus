// Unit tests for scripts/lib/map-fit.mjs (node --test; no browser).

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { doorFitProblems, errandFitProblems, litWayProblems } from './lib/map-fit.mjs'

const VIEW = { width: 360, height: 740 }
const box = (x, y, width, height) => ({ x, y, width, height })

/** The quest card, its eye and a lit way that all fit. */
const fitting = () => ({
    top: box(0, 0, 360, 110),
    foot: box(0, 540, 360, 110),
    card: box(8, 564, 344, 78),
    eye: box(285, 540, 47, 47),
    recentre: box(300, 480, 44, 44),
    objective: box(40, 600, 250, 30),
    count: box(300, 610, 20, 12),
    objectiveCut: false,
    objectiveLines: 2,
    lamps: [box(40, 200, 8, 8), box(300, 500, 8, 8)],
    goal: box(100, 300, 40, 40),
    pageScrolls: false,
})

test('a card with its eye clear and a way in the free part fits', () => {
    assert.deepEqual(errandFitProblems(fitting(), VIEW), [])
    assert.deepEqual(litWayProblems(fitting(), VIEW), [])
})

test('names an eye over the recentre button, the objective or the count', () => {
    assert.deepEqual(errandFitProblems({ ...fitting(), recentre: box(300, 520, 44, 44) }, VIEW), ['the eye covers the recentre button'])
    assert.deepEqual(errandFitProblems({ ...fitting(), objective: box(40, 580, 260, 30) }, VIEW), ['the eye covers the objective'])
    assert.deepEqual(errandFitProblems({ ...fitting(), count: box(300, 575, 20, 12) }, VIEW), ['the eye covers the count'])
})

test('names an objective cut short, and one of three lines', () => {
    assert.deepEqual(errandFitProblems({ ...fitting(), objectiveCut: true }, VIEW), ['the objective is cut short'])
    assert.deepEqual(errandFitProblems({ ...fitting(), objectiveLines: 3 }, VIEW), ['the objective runs 3 lines'])
})

test('names what is missing or cut by the screen', () => {
    assert.deepEqual(errandFitProblems({ ...fitting(), eye: null }, VIEW), ['the eye is not drawn'])
    assert.deepEqual(errandFitProblems({ ...fitting(), eye: box(330, 480, 47, 47), recentre: box(200, 480, 44, 44) }, VIEW), ['the eye is cut by the screen'])
})

test('names lamps and a goal under a card, and a way with no lamps', () => {
    const under = { ...fitting(), lamps: [box(40, 60, 8, 8), box(40, 200, 8, 8)], goal: box(100, 560, 40, 40) }
    assert.deepEqual(litWayProblems(under, VIEW), ['1 of 2 lamps stand outside the free part of the map', 'the goal stands outside the free part of the map'])
    assert.deepEqual(litWayProblems({ ...fitting(), lamps: [] }, VIEW), ['no lamp burns'])
    assert.deepEqual(litWayProblems({ ...fitting(), description: box(0, 120, 360, 160) }, VIEW), ['the map\'s description covers the lamps'])
})

/** The travel panel at a boss's door, whole at the foot of the screen. */
const door = (over = {}) => ({
    top: box(0, 0, 360, 110),
    door: { panel: box(8, 470, 344, 180), warning: box(82, 540, 240, 51), back: box(120, 600, 92, 36), travel: box(220, 600, 120, 36), ...over },
    pageScrolls: false,
})

test('a warned panel with both buttons whole fits', () => {
    assert.deepEqual(doorFitProblems(door(), VIEW), [])
})

test('names a warning under a button, one out of the panel, and a missing button', () => {
    assert.deepEqual(doorFitProblems(door({ warning: box(82, 560, 100, 51) }), VIEW), ['the warning runs under back'])
    assert.deepEqual(doorFitProblems(door({ warning: box(82, 540, 275, 51) }), VIEW), ['the warning runs out of the panel'])
    assert.deepEqual(doorFitProblems(door({ travel: null }), VIEW), ['the travel is not drawn'])
})

test('names a panel that covers the status card', () => {
    assert.deepEqual(doorFitProblems(door({ panel: box(8, 90, 344, 560) }), VIEW), ['the panel covers the status card'])
})
