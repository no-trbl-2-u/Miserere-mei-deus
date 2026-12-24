// Extra jest setup for `sim:run`: every app store a run creates gets a
// read-only experience recorder, and the records are written to `SIM_XP_OUT`
// in the order the stores were made (one store per run).

'use strict'

/* global jest, afterAll */

const mockRecords = []

jest.mock('@/state/store', () => {
  const actual = jest.requireActual('@/state/store')
  const { createXpRecorder } = jest.requireActual('./record.cjs')
  const { newlyCompletedQuests } = jest.requireActual('@mechanics/World/quest.engine')
  const { enemySlugOf } = jest.requireActual('@mechanics/Game/defeat-ledger')
  return {
    ...actual,
    createAppStore: (options) => {
      const store = actual.createAppStore(options)
      const recorder = createXpRecorder({ newlyCompletedQuests, slugOf: enemySlugOf })
      mockRecords.push(recorder.record)
      store.subscribe(recorder.observe)
      return store
    },
  }
})

afterAll(() => {
  const out = process.env.SIM_XP_OUT
  if (out) require('node:fs').writeFileSync(out, JSON.stringify(mockRecords))
})
