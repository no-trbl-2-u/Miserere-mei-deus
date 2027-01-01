/**
 * A far place says it is far, not sealed.
 *
 * A tap on a place out of reach answers one of two lines: it is too far (a
 * walk across visited places leads right up to it) or no walked road leads
 * there. "Sealed" is said only of a road a quest holds, whose panel and reason
 * are unchanged. The spoken label of every place agrees with its tap.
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

import { createStartingWorld, getMapDefinition, syncMoveLists, type WorldState } from '@mechanics';
import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { selectExplorationViewModel, type ExplorationNode } from '@/state/presenters/exploration.engine';
import { FAR_NODE_TIP, NO_ROAD_NODE_TIP } from '@/state/presenters/narration.copy';
import ExplorationScreen from '@/app/(tabs)/exploration';

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
});

const DEF = getMapDefinition('coastal-continent', 'breakwater');
const ALL_IDS = DEF.nodes.map((n) => n.id);
const KEEP_REASON = DEF.initialBlockedRoutes!.find((r) => r.to === 'bw-k2')!.reason;

/** The Breakwater with `walked` visited, standing on `at`. */
function storeAt(at: string, walked: readonly string[]): AppStore {
    const w = createStartingWorld('breakwater');
    const world: WorldState = {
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

const nodesOf = (store: AppStore): readonly ExplorationNode[] => selectExplorationViewModel(store.getState()).nodes;
const nodeOf = (store: AppStore, id: string): ExplorationNode => nodesOf(store).find((n) => n.id === id)!;
const at = (store: AppStore): string => store.getState().world.currentMap.currentNode;

/** Taps `id` and returns what the map answered. */
function tap(tree: ReturnType<typeof mountExploration>, id: string) {
    act(() => { fireEvent.press(tree.getByTestId(`node-${id}`)); });
    const toast = tree.queryByTestId('exploration-node-toast');
    return {
        label: tree.getByTestId(`node-${id}`).props.accessibilityLabel as string,
        far: toast !== null && tree.queryByText(FAR_NODE_TIP) !== null,
        noRoad: toast !== null && tree.queryByText(NO_ROAD_NODE_TIP) !== null,
        shut: tree.queryByTestId('node-confirm-shut-reason')?.props.children as string | undefined,
        go: tree.queryByTestId('node-confirm-go') !== null,
    };
}

// The windmill, its yard and the road to the town: the player stands at the
// windmill, so the harbour roads off bw-h1 are two roads away.
const WALKED = ['bw-w1', 'bw-w2', 'bw-w3', 'bw-h1'];

describe('A8: the two lines', () => {
    it('a place beside a visited one that a walk reaches is too far', () => {
        const store = storeAt('bw-w1', WALKED);
        expect(nodeOf(store, 'bw-h2')).toMatchObject({ kind: 'locked', blockedReason: null, outOfReach: 'far' });
        const said = tap(mountExploration(store), 'bw-h2');
        expect(said).toMatchObject({ far: true, noRoad: false, go: false, label: expect.stringMatching(/, too far$/) });
        expect(at(store)).toBe('bw-w1');
    });

    it('a place no walked road leads up to says so', () => {
        const store = storeAt('bw-w1', WALKED);
        expect(nodeOf(store, 'bw-l5')).toMatchObject({ kind: 'locked', blockedReason: null, outOfReach: 'no-road' });
        const said = tap(mountExploration(store), 'bw-l5');
        expect(said).toMatchObject({ far: false, noRoad: true, go: false, label: expect.stringMatching(/, no road$/) });
    });

    it('a visited place cut off by an elite a rest brought back says there is no road', () => {
        const store = storeAt('bw-w1', ALL_IDS.filter((id) => id !== 'bw-l4'));
        expect(nodeOf(store, 'bw-l5')).toMatchObject({ kind: 'completed', walkable: false, outOfReach: 'no-road' });
        expect(nodeOf(store, 'bw-l5').farWalk).toBeUndefined();
        const tree = mountExploration(store);
        expect(tap(tree, 'bw-l5')).toMatchObject({ noRoad: true, far: false, label: expect.stringMatching(/, walked, no road$/) });
        // The elite itself is unvisited again, with a walked road right up to it.
        expect(tap(tree, 'bw-l4')).toMatchObject({ far: true, noRoad: false });
        expect(at(store)).toBe('bw-w1');
    });

    it('a road a quest holds keeps its panel and its reason, from next door and from far off', () => {
        const walked = ['bw-w1', 'bw-w2', 'bw-w4', 'bw-w5', 'bw-k1'];
        for (const from of ['bw-k1', 'bw-w1']) {
            const store = storeAt(from, walked);
            expect(nodeOf(store, 'bw-k2')).toMatchObject({ kind: 'locked', blockedReason: KEEP_REASON });
            expect(nodeOf(store, 'bw-k2').outOfReach).toBeUndefined();
            const tree = mountExploration(store);
            const said = tap(tree, 'bw-k2');
            expect(said).toMatchObject({ far: false, noRoad: false, go: false, shut: KEEP_REASON });
            expect(said.label).toMatch(new RegExp(`, sealed: ${KEEP_REASON.slice(0, 12)}`));
            tree.unmount();
        }
    });
});

describe('A9b: the boots clauses ride after the road words', () => {
    it('a laid pair standing on a reached stop says so, and the road words stay whole', () => {
        const store = storeAt('bw-w1', [...WALKED, 'bw-h5']);
        expect(nodeOf(store, 'bw-h5').leftBoots).toBe('sea');
        const tree = mountExploration(store);
        const label = tree.getByTestId('node-bw-h5').props.accessibilityLabel as string;
        expect(label).toMatch(/, Sea Boots left here$/);
        expect(label).toMatch(/, (walked, )?(a road back|no road|too far)/);
        tree.unmount();
    });
});

describe('A9: every place\'s spoken label agrees with its tap', () => {
    const cases: [string, string, readonly string[]][] = [
        ['a new walk', 'bw-w1', WALKED],
        ['the whole map walked but the last elite', 'bw-w1', ALL_IDS.filter((id) => id !== 'bw-l4')],
        ['half the map walked', 'bw-t1', ['bw-w1', 'bw-w2', 'bw-w3', 'bw-w4', 'bw-w5', 'bw-k1', 'bw-h1', 'bw-t1', 'bw-t2']],
    ];
    it.each(cases)('%s', (_name, from, walked) => {
        const store = storeAt(from, walked);
        const tree = mountExploration(store);
        // The boots add up to three clauses after the road words, in this order: worn, left here, can act here.
        const bare = (label: string) => label.replace(/(, wearing [^,]+)?(, [^,]+ left here)?(, your boots can act here)?$/, '');
        const quietBack = (id: string) => /, a road back$/.test(bare(tree.getByTestId(`node-${id}`).props.accessibilityLabel as string));
        const moves = ALL_IDS.filter(quietBack);
        // Every tap that only answers, or only opens its panel, on one map.
        for (const id of ALL_IDS.filter((n) => !moves.includes(n))) {
            const said = tap(tree, id);
            const label = bare(said.label);
            expect({ id, at: at(store) }).toEqual({ id, at: from });
            expect({ id, far: said.far }).toEqual({ id, far: /, too far$/.test(label) });
            expect({ id, noRoad: said.noRoad }).toEqual({ id, noRoad: /, no road$/.test(label) });
            expect({ id, shut: said.shut !== undefined }).toEqual({ id, shut: /, sealed: /.test(label) });
            // One that acts again, like a new place, opens its panel.
            expect({ id, go: said.go }).toEqual({ id, go: / again$|, open, /.test(label) });
            expect(label).not.toMatch(/sealed$/);
            // Close the panel the tap opened and let the toast pass.
            if (said.go || said.shut !== undefined) tap(tree, id);
            act(() => { jest.advanceTimersByTime(3000); });
        }
        tree.unmount();
        // A quiet road back moves on the tap: the nearest and the farthest of them.
        for (const id of new Set([moves[0], moves[moves.length - 1]])) {
            const fresh = storeAt(from, walked);
            const again = mountExploration(fresh);
            act(() => { fireEvent.press(again.getByTestId(`node-${id}`)); });
            expect(at(fresh)).toBe(id);
            again.unmount();
        }
    });
});
