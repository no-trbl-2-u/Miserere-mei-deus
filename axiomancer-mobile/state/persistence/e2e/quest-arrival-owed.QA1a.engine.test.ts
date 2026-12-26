/**
 * Hermetic E2E: a quest node's arrival stays owed until its screen answers it.
 *
 * The resolve clears the owed arrival, so a slot saved while the quest screen
 * was open used to say nothing was owed, and a reload did not offer the screen
 * again until the node was tapped. Each case plays the app's own path on the
 * real AsyncStorage adapter (its official jest mock, the production 500 ms
 * debounce), reads the stored bytes past the debounce with no `flush()` and no
 * `<SaveOnExit>`, then rebuilds the store from the slot and mounts the
 * exploration screen the way `state/e2e/start-node-arrival.engine.test.tsx` does.
 *
 *   A2  the screen open at bw-c2 reloads onto the screen
 *   A3  LEAVE: unspent, nothing owed, a reload does not reopen the screen
 *   A3  ACCEPT: spent, nothing owed, a reload does not reopen the screen
 */

/* eslint-disable @typescript-eslint/no-require-imports */

import { act, render } from '@testing-library/react-native';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
    BREAKWATER_CHAPTER_QUESTLINE_ID,
    BREAKWATER_CHAPTER_STEPS,
    completeNode,
    giveQuestStep,
    isBeforeScene,
    placeOnNode,
    type GameState,
} from '@mechanics';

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

jest.mock('@react-native-async-storage/async-storage', () =>
    require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import AsyncStorage from '@react-native-async-storage/async-storage';

import { createAppActions, type AppActions } from '@/state/actions';
import { startNewGameAction } from '@/state/menu/store-actions';
import { createAsyncStorageAdapter, DEFAULT_DEBOUNCE_MS } from '@/state/persistence/asyncStorageAdapter';
import { DEFAULT_MIGRATIONS, unwrap, type StoredEnvelope } from '@/state/persistence/migrations';
import { slotStorageKey } from '@/state/persistence/saveSlots';
import { createAppStore, type AppStore } from '@/state/store';
import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import ExplorationScreen from '@/app/(tabs)/exploration';

const SLOT = 1;
const { fishermen } = BREAKWATER_CHAPTER_STEPS;

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(async () => {
    jest.useRealTimers();
    await AsyncStorage.clear();
    jest.restoreAllMocks();
});

interface Run {
    store: AppStore;
    actions: AppActions;
}

/** NEW GAME in slot 1 on the real adapter, its first write landed. */
async function newRun(): Promise<Run> {
    const adapter = createAsyncStorageAdapter();
    await adapter.preload();
    const store = createAppStore({ adapter });
    startNewGameAction(store, adapter, SLOT, undefined, 'the-chosen');
    await adapter.flush();
    return { store, actions: createAppActions(store) };
}

function gs(store: AppStore): GameState {
    return store.getState() as unknown as GameState;
}

/** The debounce and 1 s more pass; nothing flushes, nothing hides the page. */
async function waitPastDebounce(): Promise<void> {
    await jest.advanceTimersByTimeAsync(DEFAULT_DEBOUNCE_MS + 1_000);
}

/** The state the stored slot holds now, read off its bytes. */
async function storedSlot(): Promise<GameState> {
    const raw = await AsyncStorage.getItem(slotStorageKey(SLOT));
    expect(raw).not.toBeNull();
    return unwrap(JSON.parse(raw as string) as StoredEnvelope, DEFAULT_MIGRATIONS);
}

/** Resolve the node underfoot, through its before-scene when it has one (the map screen's arrival). */
function arrive({ store, actions }: Run): void {
    actions.resolveCurrentMapEvent();
    const pending = store.getState().event?.pending?.event;
    if (pending && isBeforeScene(pending)) actions.continueToNode();
}

/**
 * Seat the run on `from` (its elite beaten, so the held road is open) with the
 * quests `seat` gives, written to the slot, then walk to `to`.
 */
async function walk(run: Run, from: string, to: string, seat: (s: GameState) => GameState): Promise<void> {
    const seated = seat(gs(run.store));
    run.store.setState({ quests: seated.quests, world: completeNode(placeOnNode(seated.world, from), from) } as never);
    run.store.getState().save();
    await waitPastDebounce();
    expect(run.actions.moveTo(to).moved).toBe(true);
    // The move's own save lands before the arrival resolves. A write still
    // pending would read the later state when it fires and hide a missing save.
    await waitPastDebounce();
}

/** Rebuild the app from the slot's bytes (a fresh adapter, as a reload has) and mount the map. */
async function reloadAndMount(): Promise<AppStore> {
    const adapter = createAsyncStorageAdapter();
    await adapter.preload();
    const store = createAppStore({ adapter });
    render(
        React.createElement(
            CombatModeProvider,
            null,
            React.createElement(GameStoreProvider, { store, children: React.createElement(ExplorationScreen) }),
        ),
    );
    // The arrival is deferred a tick (see the effect in `app/(tabs)/exploration/index.tsx`).
    act(() => { jest.advanceTimersByTime(1); });
    return store;
}

/** The run stands on bw-c2 with step 1 given, the arrival resolved, the quest screen open. */
async function atQuestScreen(): Promise<Run> {
    const run = await newRun();
    await walk(run, 'bw-c1', 'bw-c2', (s) => giveQuestStep(s, BREAKWATER_CHAPTER_QUESTLINE_ID, 1));
    arrive(run);
    expect(run.store.getState().quest?.open?.node).toBe(2);
    return run;
}

describe('a quest node keeps its arrival owed until its screen answers it', () => {
    it('A2: a slot saved with the quest screen open reloads onto the screen, with no tap', async () => {
        const run = await atQuestScreen();
        expect(gs(run.store).world.currentMap.pendingArrival).toBe('bw-c2');

        await waitPastDebounce();
        const saved = await storedSlot();
        expect(saved.world.currentMap.currentNode).toBe('bw-c2');
        expect(saved.world.currentMap.pendingArrival).toBe('bw-c2');
        expect(saved.world.currentMap.consumedNodes).not.toContain('bw-c2');

        const reloaded = await reloadAndMount();
        expect(reloaded.getState().quest?.open).toMatchObject({ questline: BREAKWATER_CHAPTER_QUESTLINE_ID, node: 2 });
    });

    it('A1: a turn-in save keeps the debt', async () => {
        const run = await atQuestScreen();
        expect(run.actions.turnInQuestStep()).toBe(true);
        await waitPastDebounce();
        const saved = await storedSlot();
        expect(saved.quests.completed).toContain(fishermen);
        expect(saved.world.currentMap.pendingArrival).toBe('bw-c2');
    });

    it('A3 LEAVE: the node stays unspent with nothing owed, and a reload does not reopen the screen', async () => {
        const run = await atQuestScreen();
        run.actions.closeQuest();
        expect(gs(run.store).world.currentMap.pendingArrival ?? null).toBeNull();
        run.store.getState().save();
        await waitPastDebounce();

        const saved = await storedSlot();
        expect(saved.world.currentMap.currentNode).toBe('bw-c2');
        expect(saved.world.currentMap.pendingArrival ?? null).toBeNull();
        expect(saved.world.currentMap.consumedNodes ?? []).not.toContain('bw-c2');

        const reloaded = await reloadAndMount();
        expect(reloaded.getState().quest?.open ?? null).toBeNull();

        // Tapping the node again (a move onto the node underfoot) owes it afresh.
        let moved = false;
        act(() => { moved = createAppActions(reloaded).moveTo('bw-c2').moved; });
        expect(moved).toBe(true);
        expect(reloaded.getState().world.currentMap.pendingArrival).toBe('bw-c2');
    });

    it('A3 ACCEPT: the node is spent with nothing owed, and a reload does not reopen the screen', async () => {
        const run = await atQuestScreen();
        expect(run.actions.turnInQuestStep()).toBe(true);
        expect(run.actions.acceptQuestStep()).toBe(true);
        await waitPastDebounce();

        const saved = await storedSlot();
        expect(saved.world.currentMap.pendingArrival ?? null).toBeNull();
        expect(saved.world.currentMap.consumedNodes).toContain('bw-c2');

        const reloaded = await reloadAndMount();
        expect(reloaded.getState().quest?.open ?? null).toBeNull();
    });
});
