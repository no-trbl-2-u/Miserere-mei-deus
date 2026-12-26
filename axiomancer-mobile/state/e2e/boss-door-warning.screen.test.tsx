/**
 * The map warns at a boss's door: below the
 * Saint's level the travel panel says both levels, and still goes in on one tap.
 */

import { act, fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => false }),
    onNavigation: () => () => undefined,
}));

import { createStartingWorld, getMapDefinition } from '@mechanics';
import ExplorationScreen from '@/app/(tabs)/exploration';
import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { selectOpenSessionRoute } from '@/state/presenters/navigation.engine';
import { selectExplorationViewModel } from '@/state/presenters/exploration.engine';

const LINE_AT_5 = 'You are level 5. What waits here is level 8, and there is no leaving once it begins.';

/** On `at` with every gate and held road open, at `level`. */
function standingOn(at: string, level: number): AppStore {
    const w = createStartingWorld('breakwater');
    const def = getMapDefinition('coastal-continent', 'breakwater');
    const store = createAppStore({
        adapter: createMemoryAdapter(),
        overrides: {
            world: {
                ...w,
                currentMap: {
                    ...w.currentMap,
                    currentNode: at, pendingArrival: null, blockedRoutes: [],
                    completedNodes: [...(def.holdRoadsUntilSettled ?? [])],
                    consumedNodes: ['bw-w1', at],
                },
            },
        },
    });
    store.setState({ player: { ...store.getState().player, level } } as never);
    return store;
}

const optionsOf = (store: AppStore) => {
    const vm = selectExplorationViewModel(store.getState());
    return [...vm.options, ...vm.farOptions];
};

function mountOn(store: AppStore) {
    const tree = render(
        <CombatModeProvider>
            <GameStoreProvider store={store}><ExplorationScreen /></GameStoreProvider>
        </CombatModeProvider>,
    );
    act(() => { jest.advanceTimersByTime(1); });
    act(() => { fireEvent.press(tree.getByTestId('node-bw-k2')); });
    return tree;
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
});

describe('A1: when it warns', () => {
    it.each([[1, true], [7, true], [8, false], [9, false]])('at level %i the sea keep warns: %s', (level, warns) => {
        const store = standingOn('bw-k1', level);
        const keep = optionsOf(store).find((o) => o.nodeId === 'bw-k2')!;
        expect(keep.warning).toEqual(warns ? { playerLevel: level, foeLevel: 8 } : null);
        const shown = mountOn(store).queryByTestId('node-confirm-warning');
        expect(shown === null).toBe(!warns);
        if (shown) expect(shown.props.children).toBe(LINE_AT_5.replace('level 5', `level ${level}`));
    });

    it('no other place on the Breakwater ever warns', () => {
        const def = getMapDefinition('coastal-continent', 'breakwater');
        const seen = new Set<string>();
        for (const { id } of def.nodes) {
            for (const o of optionsOf(standingOn(id, 1))) {
                seen.add(o.nodeId);
                expect([o.nodeId, o.warning !== null]).toEqual([o.nodeId, o.nodeId === 'bw-k2']);
            }
        }
        expect(seen.size).toBeGreaterThan(35);
    });

    it('a level gained on the spot takes the warning away', () => {
        const store = standingOn('bw-k1', 7);
        expect(optionsOf(store).find((o) => o.nodeId === 'bw-k2')!.warning).not.toBeNull();
        store.setState({ player: { ...store.getState().player, level: 8 } } as never);
        expect(optionsOf(store).find((o) => o.nodeId === 'bw-k2')!.warning).toBeNull();
    });
});

describe('A2: it never stands in the way', () => {
    it('TRAVEL HERE goes in on one tap with the warning showing', () => {
        const store = standingOn('bw-k1', 5);
        const tree = mountOn(store);
        expect(tree.getByText(LINE_AT_5)).toBeTruthy();
        act(() => { fireEvent.press(tree.getByTestId('node-confirm-go')); });
        act(() => { jest.runOnlyPendingTimers(); });
        expect(store.getState().world.currentMap.currentNode).toBe('bw-k2');
        // He is in: what the door opens (the arrival before the fight) is up.
        expect(selectOpenSessionRoute(store.getState())).not.toBeNull();
    });

    it('a screen reader hears the warning with the place, and again on the button', () => {
        const tree = mountOn(standingOn('bw-k1', 5));
        const place = tree.getByTestId('node-confirm-text');
        expect(place.props.accessible).toBe(true);
        expect(within(place).getByText('The Sea Keep')).toBeTruthy();
        expect(within(place).getByText(LINE_AT_5)).toBeTruthy();
        expect(tree.getByTestId('node-confirm-go').props.accessibilityHint).toBe(LINE_AT_5);
    });
});
