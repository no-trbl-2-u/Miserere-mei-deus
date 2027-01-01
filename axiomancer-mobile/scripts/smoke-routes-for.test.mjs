// scripts/smoke-routes-for.test.mjs
//
// Route selection from the diff (phase VE1d): every route is reachable by a
// rule, an unknown path selects all, a baseline PNG selects its route, and
// SMOKE_ONLY then SMOKE_ROUTES=all take precedence over the diff.

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { ALL, NO_RENDER, RULES, chooseRoutes, routesForPaths } from './lib/smoke-routes-for.mjs'
import { ROUTES, routesForRun } from './smoke-screens.mjs'

const names = ROUTES.map((r) => r.name)
const neverCalled = () => assert.fail('the diff was read')

test('every ROUTES name is produced by at least one rule', () => {
    const reached = new Set(RULES.flatMap((r) => (r.routes === ALL ? [] : r.routes)))
    assert.deepEqual(names.filter((n) => !reached.has(n)), [])
})

test('the upgrade screen and the rest site select both upgrade shots (UP1j)', () => {
    assert.deepEqual(routesForPaths(['axiomancer-mobile/components/upgrade/CardUpgradePicker.tsx'], names).routes, ['rest-upgrade', 'rest-upgrade-foil'])
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/rest/index.tsx'], names).routes, ['rest-upgrade', 'rest-upgrade-foil'])
})

test('the gold corners and the foil select the upgrade shots and the fight', () => {
    for (const file of ['UpgradeSign.tsx', 'upgrade-sign.engine.ts', 'useUpgradeClock.ts', 'CombatBoard.tsx']) {
        const { routes } = routesForPaths([`axiomancer-mobile/components/combat/encounter/${file}`], names)
        for (const id of ['rest-upgrade', 'rest-upgrade-foil', 'combat-board']) assert.ok(routes.includes(id), `${file} selects ${id}`)
    }
})

test('the story page selects the story shot', () => {
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/story/index.tsx'], names).routes, ['story'])
})

test('every rule names only real routes', () => {
    for (const rule of RULES.filter((r) => r.routes !== ALL)) {
        for (const n of rule.routes) assert.ok(names.includes(n), `${rule.test} names ${n}`)
    }
})

test('a screen change selects its own route', () => {
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/(tabs)/memoir/index.tsx'], names).routes, ['memoir'])
    assert.deepEqual(routesForPaths(['axiomancer-mobile/components/combat/encounter/CombatCombatantPane.tsx'], names).routes, ['combat-board', 'combat-boss', 'combat-elite', 'combat-encounter', 'defeat-panel', 'spared-end', 'victory-levelled', 'victory-plain'])
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/combat-encounter/index.tsx'], names).routes, ['combat-board', 'combat-boss', 'combat-elite', 'combat-encounter', 'defeat-panel', 'spared-end', 'victory-levelled', 'victory-plain'])
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/devvictory/index.tsx'], names).routes, ['victory-levelled', 'victory-plain'])
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/devspare/index.tsx'], names).routes, ['spared-end'])
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/devlevelup/index.tsx'], names).routes, ['levelup'])
    assert.deepEqual(routesForPaths(['axiomancer-mobile/components/levelup/StatArch.tsx'], names).routes, ['character', 'levelup'])
    assert.deepEqual(
        routesForPaths(['axiomancer-mobile/components/hazard/HazardBoard.tsx'], names).routes,
        ['combat-board', 'combat-boss', 'combat-elite', 'combat-encounter', 'defeat-panel', 'devpuzzle-board', 'devpuzzle-list', 'devpuzzle-outcome', 'hazard-board', 'hazard-puzzle-node', 'hazard-puzzle-stakes', 'hazard-road', 'hazard-roads', 'spared-end', 'victory-levelled', 'victory-plain'],
    )
    assert.deepEqual(
        routesForPaths(['axiomancer-mobile/app/devpuzzle/index.tsx'], names).routes,
        ['devpuzzle-board', 'devpuzzle-list', 'devpuzzle-outcome', 'hazard-board', 'hazard-puzzle-node', 'hazard-puzzle-stakes', 'hazard-road', 'hazard-roads'],
    )
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/devart/roads.tsx'], names).routes, ['hazard-road', 'hazard-roads'])
})

test('the Deck and Settings tabs select only their own route', () => {
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/(tabs)/deck/index.tsx'], names).routes, ['deck'])
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/(tabs)/settings/index.tsx'], names).routes, ['settings'])
})

test('the exploration tab selects the fixture shots that boot through it', () => {
    const { routes } = routesForPaths(['axiomancer-mobile/app/(tabs)/exploration/index.tsx'], names)
    for (const n of ['exploration', 'dialogue', 'village', 'cutscene', 'hazard-board']) assert.ok(routes.includes(n), n)
})

test('the chapter complete screen selects its own shot, and the exploration tab boots it (CE1b)', () => {
    // guard-test: pins #1683's merged chapter-complete route rule and VIA_EXPLORATION entry, which had no case; review MED on #1683
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/chapter-complete/index.tsx'], names).routes, ['chapter-complete'])
    assert.ok(routesForPaths(['axiomancer-mobile/app/(tabs)/exploration/index.tsx'], names).routes.includes('chapter-complete'))
})

test('several paths select the union', () => {
    const { routes } = routesForPaths([
        'axiomancer-mobile/app/(tabs)/memoir/index.tsx',
        'axiomancer-mobile/app/labyrinth/index.tsx',
    ], names)
    assert.deepEqual(routes, ['labyrinth', 'memoir'])
})

test('the cache screen selects the three cache shots (plan 174)', () => {
    assert.deepEqual(routesForPaths(['axiomancer-mobile/app/cache/index.tsx'], names).routes, ['cache', 'cache-card', 'cache-goods', 'cache-sheds', 'cache-sheds-card', 'cache-sheds-goods'])
})

test('app-wide code, the engine and the lockfile select all', () => {
    for (const path of [
        'axiomancer-mobile/app/_layout.tsx',
        'axiomancer-mobile/app/(tabs)/_layout.tsx',
        'axiomancer-mobile/components/StatBar.tsx',
        'axiomancer-mobile/components/CombatGate.tsx',
        'axiomancer-mobile/state/game-store.ts',
        'axiomancer-mobile/lib/platform/image.ts',
        'axiomancer-mobile/assets/images/title.webp',
        'axiomancer-mobile/scripts/smoke-screens.mjs',
        'axiomancer-mechanics/src/Cards/card.library.ts',
        'package-lock.json',
    ]) {
        assert.equal(routesForPaths([path], names).routes, ALL, path)
    }
})

test('an unknown path selects all, even beside a scoped one', () => {
    const picked = routesForPaths(['axiomancer-mobile/app/(tabs)/memoir/index.tsx', 'some/new/thing.ts'], names)
    assert.equal(picked.routes, ALL)
    assert.match(picked.reason, /some\/new\/thing\.ts matches no rule/)
})

test('a changed baseline PNG selects its route; an unknown one selects all', () => {
    assert.deepEqual(routesForPaths(['axiomancer-mobile/screenshots/baseline/village.png'], names).routes, ['village'])
    assert.equal(routesForPaths(['axiomancer-mobile/screenshots/baseline/gone.png'], names).routes, ALL)
})

test('tests, prose and plans render nothing, and a diff of only those selects all', () => {
    const quiet = [
        'axiomancer-mobile/app/(tabs)/memoir/__tests__/memoir.test.tsx',
        'axiomancer-mobile/components/inventory/__tests__/ItemGrid.test.tsx',
        'plan/steps/01_build_plan.md',
        '.github/workflows/verify-mobile.yml',
        'scripts/ci-e2e-scope.mjs',
        'axiomancer-mobile/screenshots/current/memoir.png',
    ]
    for (const path of quiet) assert.ok(NO_RENDER.some((re) => re.test(path)), path)
    assert.deepEqual(routesForPaths([...quiet, 'axiomancer-mobile/app/(tabs)/memoir/index.tsx'], names).routes, ['memoir'])
    const none = routesForPaths(quiet, names)
    assert.equal(none.routes, ALL)
    assert.match(none.reason, /no rendered path changed/)
})

test('SMOKE_ONLY wins, then SMOKE_ROUTES=all, then the diff', () => {
    const only = routesForRun(ROUTES, { SMOKE_ONLY: 'memoir', SMOKE_ROUTES: 'all' }, neverCalled)
    assert.deepEqual(only.routes.map((r) => r.name), ['memoir'])

    const all = routesForRun(ROUTES, { SMOKE_ROUTES: 'all' }, neverCalled)
    assert.equal(all.routes.length, ROUTES.length)
    assert.match(all.log, /SMOKE_ROUTES=all/)

    const diff = routesForRun(ROUTES, {}, () => ['axiomancer-mobile/app/(tabs)/memoir/index.tsx'])
    assert.deepEqual(diff.routes.map((r) => r.name), ['memoir'])
    assert.match(diff.log, /^routes from diff: memoir /)

    const lock = routesForRun(ROUTES, {}, () => ['package-lock.json'])
    assert.equal(lock.routes.length, ROUTES.length)
})

test('no origin/main to diff against shoots all', () => {
    const { routes, log } = routesForRun(ROUTES, {}, () => null)
    assert.equal(routes.length, ROUTES.length)
    assert.match(log, /no origin\/main/)
})

test('a SMOKE_ROUTES value other than all throws before anything runs', () => {
    assert.throws(() => chooseRoutes(ROUTES, { routesEnv: 'memoir', changed: neverCalled }), /SMOKE_ROUTES/)
})
