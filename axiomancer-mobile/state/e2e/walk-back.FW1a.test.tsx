/**
 * One tap walks back to any visited place.
 *
 * A tap on a visited place two roads off or more walks there along the roads
 * the player knows: the same move a single tap makes, once for each road. A
 * far village, door or errand opens its confirm panel first. Nothing on the
 * way acts, and an unvisited, unreachable or elite-blocked place moves nobody.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';

jest.mock('@/lib/platform/router', () => {
    const ReactLib = require('react');
    const { View } = require('react-native');
    const mockTabsScreenComponent = jest.fn((props: { name: string }) =>
        ReactLib.createElement(View, { testID: `mock-tab-screen-${props.name}` }),
    );
    const mockTabsComponent = Object.assign(
        jest.fn((props: { children?: unknown }) =>
            ReactLib.createElement(View, { testID: 'mock-tabs' }, props.children as React.ReactNode),
        ),
        { Screen: mockTabsScreenComponent },
    );
    return {
        onNavigation: () => () => undefined,
        useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => false }),
        Tabs: mockTabsComponent,
    };
});

// The run log's places, in order: each move's `node-entered` goes through here.
const entered: string[] = [];
jest.mock('@/state/run-log', () => {
    const actual = jest.requireActual('@/state/run-log') as Record<string, unknown>;
    return {
        ...actual,
        recordNodeEntered: (store: { getState: () => { world: { currentMap: { currentNode: string } } } }) => {
            entered.push(store.getState().world.currentMap.currentNode);
        },
    };
});

import {
    actsOnRevisit, createStartingWorld, getMapDefinition, roadRouteTo, syncMoveLists, type MapName, type MapState, type WorldState,
} from '@mechanics';
import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppActions } from '@/state/actions';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { selectExplorationViewModel } from '@/state/presenters/exploration.engine';
import { focusKeyOf } from '@/components/exploration/MapCanvas';
import ExplorationScreen from '@/app/(tabs)/exploration';

beforeEach(() => {
    jest.useFakeTimers();
    entered.length = 0;
});

afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
});

const CONTINENT = 'coastal-continent';
const ALL_IDS = getMapDefinition(CONTINENT, 'breakwater').nodes.map((n) => n.id);

/** Every place of `name`. */
function idsOf(name: MapName): string[] {
    const { continent } = createStartingWorld(name).currentMap;
    return getMapDefinition(continent, name).nodes.map((n) => n.id);
}

/** `name` (the Breakwater when omitted) with `walked` visited (every place when omitted), standing on `at`. */
function walkedWorld(at: string, walked: readonly string[] = ALL_IDS, name: MapName = 'breakwater'): WorldState {
    const w = createStartingWorld(name);
    return {
        ...w,
        currentMap: syncMoveLists({
            ...w.currentMap,
            currentNode: at,
            pendingArrival: null,
            arrivedFrom: null,
            completedNodes: [...walked],
            consumedNodes: [...walked],
            seenScenes: [...walked],
        }),
    };
}

function storeOn(world: WorldState): AppStore {
    return createAppStore({ adapter: createMemoryAdapter(), overrides: { world } });
}

function mountExploration(store: AppStore) {
    const tree = render(
        <CombatModeProvider>
            <GameStoreProvider store={store}>
                <ExplorationScreen />
            </GameStoreProvider>
        </CombatModeProvider>,
    );
    act(() => { jest.advanceTimersByTime(1); });
    return tree;
}

function tap(tree: ReturnType<typeof mountExploration>, testID: string) {
    act(() => {
        fireEvent.press(tree.getByTestId(testID));
    });
    act(() => { jest.advanceTimersByTime(1); });
}

const mapOf = (store: AppStore): MapState => store.getState().world.currentMap;

describe('A1 and A2: one tap on the windmill from the lighthouse is twelve single taps', () => {
    it('leaves the world, the save and the run log as the single taps would', () => {
        const route = roadRouteTo(walkedWorld('bw-l5').currentMap, 'bw-w1')!;
        expect(route).toHaveLength(12);

        const single = storeOn(walkedWorld('bw-l5'));
        const singleActions = createAppActions(single);
        for (const id of route) expect(singleActions.moveTo(id).moved).toBe(true);
        const singleEntered = [...entered];
        entered.length = 0;

        const far = storeOn(walkedWorld('bw-l5'));
        const before = far.getState();
        const tree = mountExploration(far);
        expect(selectExplorationViewModel(far.getState()).nodes.find((n) => n.id === 'bw-w1')?.farWalk).toBe('quiet');
        tap(tree, 'node-bw-w1');

        expect(mapOf(far)).toEqual(mapOf(single));
        expect(far.getState().world).toEqual(single.getState().world);
        expect(entered).toEqual(route);
        expect(entered).toEqual(singleEntered);

        // Nothing but the place changed.
        const after = far.getState();
        expect(after.player).toEqual(before.player);
        expect(after.quests).toEqual(before.quests);
        expect(after.event?.pending ?? null).toBeNull();
        expect(mapOf(far).pendingArrival ?? null).toBeNull();
    });
});

describe('A3: an elite brought back by a rest shuts the way', () => {
    it('moves nobody toward the lighthouse, and still walks to the Cliff Road before it', () => {
        const walked = ALL_IDS.filter((id) => id !== 'bw-l4');
        const store = storeOn(walkedWorld('bw-w1', walked));
        const tree = mountExploration(store);
        tap(tree, 'node-bw-l5');
        expect(mapOf(store).currentNode).toBe('bw-w1');
        expect(createAppActions(store).walkTo('bw-l5').moved).toBe(false);
        expect(entered).toEqual([]);
        tap(tree, 'node-bw-l3');
        expect(mapOf(store).currentNode).toBe('bw-l3');
    });
});

describe('A4: walkTo moves only when the engine has a route, across visited places', () => {
    it('holds for every pair of Breakwater places over random visited sets', () => {
        let seed = 7;
        const rand = () => {
            seed = (seed * 1103515245 + 12345) & 0x7fffffff;
            return seed / 0x7fffffff;
        };
        for (let round = 0; round < 8; round++) {
            const walked = ALL_IDS.filter(() => rand() < 0.75);
            const start = getMapDefinition(CONTINENT, 'breakwater').startingNode.id;
            const spots = ALL_IDS.filter((id) => walked.includes(id)).slice(0, 6);
            for (const from of spots) {
                for (const to of ALL_IDS) {
                    if (to === from) continue;
                    const world = walkedWorld(from, walked);
                    const route = roadRouteTo(world.currentMap, to);
                    const store = storeOn(world);
                    const result = createAppActions(store).walkTo(to);
                    const visited = walked.includes(to);
                    entered.length = 0;
                    if (route !== null && route.length > 0 && visited) {
                        expect(result.moved).toBe(true);
                        expect(mapOf(store).currentNode).toBe(to);
                        for (const id of route.slice(0, -1)) expect(walked.includes(id) || id === start).toBe(true);
                    } else {
                        expect(result.moved).toBe(false);
                        expect(mapOf(store).currentNode).toBe(from);
                    }
                }
            }
        }
    });
});

describe('A5: a far village, door or errand opens its panel first', () => {
    it('BACK moves nobody; TRAVEL HERE walks there and opens the village once', () => {
        const store = storeOn(walkedWorld('bw-l5'));
        const vm = selectExplorationViewModel(store.getState());
        expect(vm.nodes.find((n) => n.id === 'bw-t4')).toMatchObject({ kind: 'completed', farWalk: 'acts', walkable: false });
        expect(vm.farOptions.map((o) => o.nodeId)).toContain('bw-t4');
        expect(vm.farOptions.every((o) => vm.nodes.find((n) => n.id === o.nodeId)?.farWalk === 'acts')).toBe(true);
        expect(vm.options).toEqual([]);

        const tree = mountExploration(store);
        tap(tree, 'node-bw-t4');
        expect(mapOf(store).currentNode).toBe('bw-l5');
        expect(tree.getByTestId('node-confirm-go')).toBeTruthy();

        tap(tree, 'node-bw-t4');
        expect(tree.queryByTestId('node-confirm-go')).toBeNull();
        expect(mapOf(store).currentNode).toBe('bw-l5');

        tap(tree, 'node-bw-t4');
        tap(tree, 'node-confirm-go');
        expect(mapOf(store).currentNode).toBe('bw-t4');
        expect(entered).toEqual(roadRouteTo(walkedWorld('bw-l5').currentMap, 'bw-t4'));
        expect(store.getState().event?.pending ?? null).not.toBeNull();
    });
});

describe('A6: nothing on the way acts', () => {
    it('no Breakwater walk crosses a place that acts again, and a long walk opens nothing', () => {
        const store = storeOn(walkedWorld('bw-l5'));
        const acting = new Set(ALL_IDS.filter((id) => actsOnRevisit(store.getState(), id)));
        expect(acting.size).toBeGreaterThan(0);
        for (const from of ALL_IDS) {
            for (const to of ALL_IDS) {
                const route = roadRouteTo(walkedWorld(from).currentMap, to) ?? [];
                // Only the last place of a walk may be one that acts again; none is crossed.
                for (const id of route.slice(0, -1)) expect(acting.has(id)).toBe(false);
            }
        }
        const actions = createAppActions(store);
        actions.walkTo('bw-w1');
        expect(store.getState().event?.pending ?? null).toBeNull();
        expect(store.getState().travel.open ?? null).toBeNull();
        expect(store.getState().rest?.session ?? null).toBeNull();
        expect(mapOf(store).pendingArrival ?? null).toBeNull();
    });

    // The Breakwater's acting places are all dead ends, so no walk there crosses one. The Crags and the Deep
    // each have a village in the middle of the road.
    const VILLAGES: [MapName, string][] = [['beacon-crags', 'bc-12'], ['lantern-deep', 'ld-14']];
    it.each(VILLAGES)(
        'on %s a walk across %s passes it and opens nothing', (name, passed) => {
            const ids = idsOf(name);
            expect(actsOnRevisit(storeOn(walkedWorld(passed, ids, name)).getState(), passed)).toBe(true);
            let crossed = 0;
            for (const from of ids) {
                for (const to of ids) {
                    const world = walkedWorld(from, ids, name);
                    const route = roadRouteTo(world.currentMap, to) ?? [];
                    if (!route.slice(0, -1).includes(passed)) continue;
                    const store = storeOn(world);
                    // An acting place at the end opens its panel first (A5).
                    if (actsOnRevisit(store.getState(), to)) continue;
                    crossed += 1;
                    entered.length = 0;
                    const before = store.getState();
                    expect(createAppActions(store).walkTo(to).moved).toBe(true);
                    expect(entered).toEqual(route);
                    const after = store.getState();
                    expect(mapOf(store).currentNode).toBe(to);
                    expect(mapOf(store).pendingArrival ?? null).toBeNull();
                    expect(after.event?.pending ?? null).toBeNull();
                    expect(after.travel.open ?? null).toBeNull();
                    expect(after.rest?.session ?? null).toBeNull();
                    // The place passed is as it was, to be tapped when wanted.
                    expect(actsOnRevisit(after, passed)).toBe(true);
                    expect(after.player).toEqual(before.player);
                    expect(after.quests).toEqual(before.quests);
                }
            }
            expect(crossed).toBeGreaterThan(0);
        },
    );
});

describe('A7: what the map showed before is unchanged', () => {
    it('walkable, actsAgain, options and the camera focus read the next-door places only', () => {
        const vm = selectExplorationViewModel(storeOn(walkedWorld('bw-l5')).getState());
        const byId = Object.fromEntries(vm.nodes.map((n) => [n.id, n]));
        expect(vm.nodes.filter((n) => n.walkable).map((n) => n.id)).toEqual(['bw-l4']);
        expect(byId['bw-l4']).toMatchObject({ kind: 'completed', walkable: true, actsAgain: false });
        expect(byId['bw-l4'].farWalk).toBeUndefined();
        expect(byId['bw-w1']).toMatchObject({ walkable: false, actsAgain: false, farWalk: 'quiet' });
        expect(vm.nodes.filter((n) => n.actsAgain)).toEqual([]);
        expect(vm.options).toEqual([]);
        expect(focusKeyOf(vm.nodes)).toBe('bw-l5|bw-l4');
        expect(vm.nodes.some((n) => n.showKind === true && n.id === 'bw-w1')).toBe(false);
    });
});
