/**
 * The map screen stages an owed night fight: after the rest closes, and again
 * after the game was closed mid-fight (348.4).
 */

import { createStartingWorld, type GameState } from '@mechanics';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render } from '@testing-library/react-native';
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

import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import ExplorationScreen from '@/app/(tabs)/exploration';

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
});

const FIGHT = {
    foe: 'quay-crab', level: 2,
    answer: 'attack', outcomeId: 'fight',
    visit: { visitorId: 'gone', nodeId: 'bw-w4', night: 0, seed: 1, healAmount: 0, price: 0 },
};

describe('an owed night fight', () => {
    it('is staged by the map screen from a saved game', () => {
        const adapter = createMemoryAdapter();
        const world = createStartingWorld('breakwater');
        const store = createAppStore({ adapter, overrides: { world } });
        store.setState({ visitors: { met: [], nights: 1, villageNights: {}, boots: [], fight: FIGHT } } as never);
        store.getState().save();

        const reloaded = createAppStore({ adapter });
        // The start node's own scene is played out, so only the fight is owed.
        const map = (reloaded.getState() as unknown as GameState).world.currentMap;
        reloaded.setState({
            world: { ...world, currentMap: { ...map, pendingArrival: null, seenScenes: [map.currentNode], consumedNodes: [map.currentNode] } },
        } as never);
        render(
            <CombatModeProvider>
                <GameStoreProvider store={reloaded}>
                    <ExplorationScreen />
                </GameStoreProvider>
            </CombatModeProvider>,
        );
        act(() => { jest.advanceTimersByTime(1); });

        expect(reloaded.getState().currentEncounter?.enemies[0]?.id).toBe('enemy-quay-crab');
    });
});
