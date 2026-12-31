// The sim's experience recorder, driven by store states handed to its
// subscriber, and one real run played through `sim:run` with it attached.

import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { playRuns } from './sim-run.mjs'

const require = createRequire(import.meta.url)
const { createXpRecorder, CHAPTER_QUESTLINE_ID, SAINT_ID } = require('./sim-xp/record.cjs')

const xp = (amount) => ({ kind: 'experience', amount })
const state = (experience, extra = {}) => ({ runId: 'r', player: { experience }, quests: { completed: [] }, codex: { foes: {} }, ...extra })
const fight = (id, difficulty) => ({ enemies: [{ id, difficulty }] })

test('a rise in experience is booked to the quest, the fight or the event that was open', () => {
  const quests = { main: { questline: CHAPTER_QUESTLINE_ID, reward: xp(40), rewards: [] }, side: { reward: 'quest', rewards: [xp(30)] } }
  const { record, observe } = createXpRecorder({
    newlyCompletedQuests: (before, after) => after.completed.filter((n) => !before.completed.includes(n)).map((n) => quests[n]),
    slugOf: (foe) => foe.id,
  })
  const step = (a, b) => observe(b, a)
  const s0 = state(0)
  const s1 = state(0, { currentEncounter: fight('enemy-crab', 'normal') })
  // A win that also completes a side quest.
  const s2 = state(158, { quests: { completed: ['side'] } })
  step(s0, s1)
  step(s1, s2)
  // A chapter step turned in, then a hazard.
  const s3 = { ...s2, player: { experience: 198 }, quests: { completed: ['side', 'main'] } }
  step(s2, s3)
  const s4 = { ...s3, hazard: { puzzle: {} } }
  step(s3, s4)
  step(s4, { ...s4, player: { experience: 218 } })
  // The Saint: one loss, then a win.
  const saint = fight(SAINT_ID, 'boss')
  const base = { ...s3, player: { experience: 218 } }
  const lost = { ...base, currentEncounter: saint }
  step(base, lost)
  step(lost, base)
  step(base, lost)
  step(lost, { ...base, player: { experience: 1498 }, codex: { foes: { [SAINT_ID]: { felled: 1 } } } })
  // A new game's player is not a grant.
  step(base, { ...state(999), runId: 'r2' })

  assert.deepEqual(record.all, { 'side-quest': 30, 'fight:normal': 128, questline: 40, 'event:hazard': 20, 'fight:boss': 1280 })
  assert.deepEqual(record.before, { 'side-quest': 30, 'fight:normal': 128, questline: 40, 'event:hazard': 20 })
  assert.deepEqual(record.saint, { fights: 2, wins: 1, firstWon: false })
})

test('a run that ends in death keeps its own id and numbers through the reset', () => {
  const { record, observe } = createXpRecorder({ newlyCompletedQuests: () => [], slugOf: (foe) => foe.id })
  const base = state(50, { dying: true })
  const met = { ...base, currentEncounter: fight(SAINT_ID, 'boss') }
  const shell = { ...state(0), runId: 'reset', runOver: true }
  observe(met, base)
  observe(base, met)
  observe(shell, base)
  observe({ ...shell, runId: 'next', runOver: undefined, player: { experience: 30 } }, shell)
  assert.equal(record.runId, 'r')
  assert.deepEqual(record.all, {})
  assert.deepEqual(record.saint, { fights: 1, wins: 0, firstWon: false })
})

const jestHere = existsSync(fileURLToPath(new URL('../node_modules/jest/bin/jest.js', import.meta.url)))

test('a real run accounts for every point of experience it ends with', { skip: !jestHere && 'jest is not installed' }, () => {
  const [run] = playRuns({ policy: 'explorer', runs: 1, seed: 1 }).runs
  const total = Object.values(run.xp.all).reduce((a, b) => a + b, 0)
  assert.equal(total, run.experience)
  assert.equal(run.xp.all.unattributed, undefined)
  assert.ok(run.xp.all.questline > 0, 'the chapter questline pays under its own name')
  if (run.outcome === 'chapter-clear') assert.equal(run.xp.saint.wins, 1)
})
