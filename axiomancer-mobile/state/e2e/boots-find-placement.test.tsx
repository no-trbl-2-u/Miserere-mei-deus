/**
 * guard-test: AUDIT PR #2556 (BootsFind placement). The strip already stands on the three screens and steps
 * aside for an open panel on the base, so this passes by design; it pins those placements.
 */

/**
 * Where the finding strip stands: on the rest offer, on the cache choice and on
 * the map, each where a pair lies, and gone from the map while a stop's own
 * panel is open.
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
        useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
        Tabs: mockTabsComponent,
    };
});

import { createStartingWorld, getMapDefinition, placeOnNode, syncMoveLists, type WorldState } from '@mechanics';
import CacheScreen from '@/app/cache/index';
import ExplorationScreen from '@/app/(tabs)/exploration';
import RestScreen from '@/app/rest/index';
import { CombatModeProvider } from '@/state/combat-mode';
import { beginLootCacheChoiceAction } from '@/state/cache/store-actions';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { beginRestAction } from '@/state/rest/store-actions';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); jest.clearAllMocks(); });

/** The Breakwater with the player on `node`: bw-h5 holds the Sea Boots, bw-w2 holds none. */
function storeOn(node: string, walked: readonly string[] = []): AppStore {
    const start = createStartingWorld('breakwater');
    const placed = placeOnNode(start, node);
    const world: WorldState = {
        ...placed,
        currentMap: syncMoveLists({
            ...placed.currentMap,
            pendingArrival: null,
            arrivedFrom: null,
            completedNodes: [...walked],
            consumedNodes: [...walked],
            seenScenes: [...walked],
        }),
    };
    return createAppStore({ adapter: createMemoryAdapter(), overrides: { world } });
}

const mount = (store: AppStore, screen: React.ReactElement) =>
    render(<CombatModeProvider><GameStoreProvider store={store}>{screen}</GameStoreProvider></CombatModeProvider>);

describe('the finding strip, on the screens that offer it', () => {
    it('stands on the rest offer where a pair lies, and not elsewhere', () => {
        const here = storeOn('bw-h5');
        expect(beginRestAction(here, { seed: 7, shelter: 'camp' })).toBe(true);
        expect(mount(here, <RestScreen />).queryByTestId('boots-strip')).not.toBeNull();

        const bare = storeOn('bw-w2');
        expect(beginRestAction(bare, { seed: 7, shelter: 'camp' })).toBe(true);
        expect(mount(bare, <RestScreen />).queryByTestId('boots-strip')).toBeNull();
    });

    it('stands on the cache choice where a pair lies, and not elsewhere', () => {
        const here = storeOn('bw-h5');
        expect(beginLootCacheChoiceAction(here, { seed: 3, currency: 7 })).toBe(true);
        expect(mount(here, <CacheScreen />).queryByTestId('boots-strip')).not.toBeNull();

        const bare = storeOn('bw-w2');
        expect(beginLootCacheChoiceAction(bare, { seed: 3, currency: 7 })).toBe(true);
        expect(mount(bare, <CacheScreen />).queryByTestId('boots-strip')).toBeNull();
    });

    it('stands on the map where a pair lies, and steps aside while a stop\'s panel is open', () => {
        const def = getMapDefinition('coastal-continent', 'breakwater');
        const here = def.nodes.find((n) => n.id === 'bw-h5')!;
        const neighbour = [
            ...here.connectedNodes,
            ...def.nodes.filter((n) => n.connectedNodes.includes('bw-h5')).map((n) => n.id),
        ][0]!;
        const store = storeOn('bw-h5', [neighbour]);
        const tree = mount(store, <ExplorationScreen />);
        act(() => { jest.advanceTimersByTime(1); });
        expect(tree.queryByTestId('boots-strip')).not.toBeNull();
        // Tapping a stop opens its own panel.
        act(() => { fireEvent.press(tree.getByTestId(`node-${neighbour}`)); });
        expect(tree.queryByTestId('node-confirm-go')).not.toBeNull();
        expect(tree.queryByTestId('boots-strip')).toBeNull();
        // Closing it brings the strip back.
        act(() => { fireEvent.press(tree.getByTestId(`node-${neighbour}`)); });
        expect(tree.queryByTestId('boots-strip')).not.toBeNull();
    });
});
