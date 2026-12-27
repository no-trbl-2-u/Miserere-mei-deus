/**
 * The map's description on the map screen: unprompted on the first arrival at a
 * map in a run, then on a tap of the map's name. Mounts the real screen.
 *
 * Hermetic = self-contained + deterministic + isolated. See `docs/testing.md`.
 */

import { createStartingWorld, getMapDefinition } from '@mechanics';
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

import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { selectExplorationViewModel } from '@/state/presenters/exploration.engine';
import { createAppActions } from '@/state/actions';
import ExplorationScreen from '@/app/(tabs)/exploration';

const TEXT = getMapDefinition('coastal-continent', 'breakwater').description;

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
});

const tick = () => act(() => { jest.advanceTimersByTime(1); });

function mount(store: AppStore) {
    const tree = render(
        <CombatModeProvider>
            <GameStoreProvider store={store}>
                <ExplorationScreen />
            </GameStoreProvider>
        </CombatModeProvider>,
    );
    tick();
    return tree;
}

function freshRun() {
    const adapter = createMemoryAdapter();
    const store = createAppStore({ adapter, overrides: { world: createStartingWorld('breakwater') } });
    return { adapter, store };
}

/** Mounts a new run and plays out the start node's scene. */
function arrive() {
    const run = freshRun();
    const tree = mount(run.store);
    act(() => { createAppActions(run.store).continueToNode(); });
    tick();
    return { ...run, tree };
}

const tapName = (tree: ReturnType<typeof mount>) =>
    fireEvent.press(tree.getByTestId('status-card-map-name-button'));

describe('the map description', () => {
    it('waits for the arrival scene, then shows once', () => {
        const { store } = freshRun();
        const tree = mount(store);
        expect(tree.queryByText(TEXT)).toBeNull();

        act(() => { createAppActions(store).continueToNode(); });
        tick();
        expect(tree.getByText(TEXT)).toBeTruthy();
    });

    it('never opens over the lit way to the errand: it waits until the lamps are out', () => {
        const { store } = freshRun();
        const tree = mount(store);
        act(() => { createAppActions(store).continueToNode(); });
        fireEvent.press(tree.getByTestId('errand-eye'));
        tick();
        expect(tree.getByTestId('way-lamps')).toBeTruthy();
        expect(tree.queryByText(TEXT)).toBeNull();
        fireEvent.press(tree.getByTestId('errand-eye'));
        tick();
        expect(tree.getByText(TEXT)).toBeTruthy();
    });

    it('is dismissed by a tap and does not come back unprompted after a reload', () => {
        const { tree, adapter } = arrive();
        fireEvent.press(tree.getByTestId('map-description'));
        expect(tree.queryByText(TEXT)).toBeNull();
        tree.unmount();

        const again = mount(createAppStore({ adapter }));
        expect(again.queryByText(TEXT)).toBeNull();
        tapName(again);
        expect(again.getByText(TEXT)).toBeTruthy();
    });

    it('a tap on the name shows it and a second tap hides it', () => {
        const { tree } = arrive();
        tapName(tree);
        expect(tree.queryByText(TEXT)).toBeNull();
        tapName(tree);
        expect(tree.getByText(TEXT)).toBeTruthy();
        tapName(tree);
        expect(tree.queryByText(TEXT)).toBeNull();
    });

    it('a move hides it', () => {
        const { tree, store } = arrive();
        expect(tree.getByText(TEXT)).toBeTruthy();
        const next = selectExplorationViewModel(store.getState()).options[0]!.nodeId;
        act(() => { createAppActions(store).moveTo(next); });
        expect(store.getState().world.currentMap.currentNode).toBe(next);
        expect(tree.queryByText(TEXT)).toBeNull();
    });
});
