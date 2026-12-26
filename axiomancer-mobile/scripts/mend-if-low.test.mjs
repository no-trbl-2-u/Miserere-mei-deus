// guard-test: pins the act 1 walk's potion stop, which no walk had yet run; review finding on #2345
// scripts/mend-if-low.test.mjs
//
// The walk's potion stop, driven by a page that keeps a satchel: a phial is listed only on the Phials tab,
// its tap opens the panel, and the panel's button drinks one. No browser, disk or network.

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { MOST_OF_ONE, mendIfLow } from './mend-if-low.mjs'

const HEALS = { 'greater-healing-potion': 40, 'healing-potion': 20, 'minor-healing-potion': 10 }

function satchel({ vitae, max = 100, held = {}, tabs = ['Inventory tab', 'Exploration tab'] }) {
    const at = { screen: 'map', list: 'gear', open: null, vitae, held: { ...held }, taps: [], said: [] }
    const shown = (id) => {
        if (at.screen !== 'satchel') return false
        if (id === 'tab-consumable') return true
        if (id === 'panel-action') return at.open !== null
        return at.list === 'phials' && (at.held[id.replace(/^item-/, '')] ?? 0) > 0
    }
    const page = {
        getByTestId: (id) => ({ count: async () => (shown(id) ? 1 : 0) }),
        locator: (css) => {
            const label = /aria-label="([^"]+)"/.exec(css)[1]
            const el = {
                first: () => el,
                click: async () => {
                    if (!tabs.includes(label)) throw new Error('not there')
                    at.screen = label === 'Inventory tab' ? 'satchel' : 'map'
                    at.list = 'gear'
                },
            }
            return el
        },
    }
    const fail = (msg) => { throw new Error(msg) }
    const deps = {
        vitae: async () => (at.vitae === null ? null : [at.vitae, max]),
        tap: async (_page, id) => {
            if (!shown(id)) return false
            at.taps.push(id)
            if (id === 'tab-consumable') at.list = 'phials'
            else if (id === 'panel-action') {
                at.held[at.open] -= 1
                at.vitae = Math.min(max, at.vitae + HEALS[at.open])
                at.open = null
            } else at.open = id.replace(/^item-/, '')
            return true
        },
        waitFor: async (_page, id, what) => { if (!shown(id)) fail(`${what}: ${id} never appeared`) },
        settleOnMap: async (_page, what) => { if (at.screen !== 'map') fail(`${what}: not on the map`) },
        sleep: async () => {},
        fail,
        log: (msg) => at.said.push(msg),
    }
    return { at, page, deps }
}

test('at half VITAE or more, or with none on screen, it presses nothing', async () => {
    for (const vitae of [50, 100, null]) {
        const { at, page, deps } = satchel({ vitae, held: { 'healing-potion': 2 } })
        assert.equal(await mendIfLow(page, 'bw-w2', deps), 0)
        assert.deepEqual(at.taps, [])
        assert.equal(at.screen, 'map')
        assert.equal(at.held['healing-potion'], 2)
    }
})

test('under half it opens the Phials, drinks every potion it holds and comes back to the map', async () => {
    const { at, page, deps } = satchel({ vitae: 1, held: { 'healing-potion': 2, 'minor-healing-potion': 1 } })
    assert.equal(await mendIfLow(page, 'cw-3', deps), 3)
    assert.deepEqual(at.taps, [
        'tab-consumable',
        'item-healing-potion', 'panel-action', 'item-healing-potion', 'panel-action',
        'item-minor-healing-potion', 'panel-action',
    ])
    assert.deepEqual([at.vitae, at.screen], [51, 'map'])
    assert.deepEqual(at.said, ['cw-3: VITAE 1/100, drank 3 potion(s), now 51/100'])
})

test('it drinks no more than five of one potion', async () => {
    const { at, page, deps } = satchel({ vitae: 1, max: 1000, held: { 'greater-healing-potion': 9 } })
    assert.equal(await mendIfLow(page, 'cw-3', deps), MOST_OF_ONE)
    assert.equal(at.held['greater-healing-potion'], 4)
})

test('a tab that is not there fails, naming the stop', async () => {
    const noSatchel = satchel({ vitae: 1, tabs: ['Exploration tab'] })
    await assert.rejects(mendIfLow(noSatchel.page, 'cw-3', noSatchel.deps), /cw-3: no satchel tab to mend from/)
    const noMap = satchel({ vitae: 1, tabs: ['Inventory tab'] })
    await assert.rejects(mendIfLow(noMap.page, 'cw-3', noMap.deps), /cw-3: no map tab to come back to/)
})
