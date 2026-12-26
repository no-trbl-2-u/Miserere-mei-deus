/**
 * The owed card pick opens through the real router: a run loaded straight onto
 * the map, and a run that reaches the map from another screen. The router is not
 * mocked, so the gate has to know the map by the path the app really reports.
 */

import { afterEach, describe, expect, it } from '@jest/globals';
import { act, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { InitialState } from '@react-navigation/native';

import { OwedRewardGate } from '@/components/OwedRewardGate';
import {
    __resetPendingNavigationForTests, AppNavigationContainer, flushPendingNavigation, navigationRef, Stack, Tabs,
} from '@/lib/platform/router';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

const Blank = () => <View />;
const TabLayout = () => (
    <Tabs>
        <Tabs.Screen name="exploration/index" component={Blank} />
        <Tabs.Screen name="deck/index" component={Blank} />
    </Tabs>
);

function owing(): AppStore {
    return createAppStore({
        adapter: createMemoryAdapter(),
        overrides: { owedCardReward: { offers: ['grey-ward', 'grey-strike'], upgrade: null } },
    });
}

/** The root layout's shape: the gate beside the stack, inside the container. */
function renderApp(store: AppStore, initialState: InitialState) {
    return render(
        <View style={StyleSheet.absoluteFill}>
            <GameStoreProvider store={store}>
                <AppNavigationContainer
                    ref={navigationRef}
                    initialState={initialState}
                    onReady={flushPendingNavigation}
                >
                    <OwedRewardGate />
                    <Stack>
                        <Stack.Screen name="index" component={Blank} />
                        <Stack.Screen name="(tabs)" component={TabLayout} />
                        <Stack.Screen name="card-reward/index" component={Blank} />
                        <Stack.Screen name="labyrinth/index" component={Blank} />
                    </Stack>
                </AppNavigationContainer>
            </GameStoreProvider>
        </View>,
    );
}

const names = () => navigationRef.getRootState()?.routes.map((r) => r.name);
const MAP: InitialState = { routes: [{ name: '(tabs)', state: { routes: [{ name: 'exploration/index' }] } }] };

describe('OwedRewardGate through the real router', () => {
    afterEach(() => __resetPendingNavigationForTests());

    it('opens the pick when the run loads straight onto the map', async () => {
        renderApp(owing(), MAP);
        await waitFor(() => expect(names()).toEqual(['(tabs)', 'card-reward/index']));
    });

    it('opens the pick when the run goes from the title to the map, and not before', async () => {
        renderApp(owing(), { routes: [{ name: 'index' }] });
        await waitFor(() => expect(navigationRef.isReady()).toBe(true));
        expect(names()).toEqual(['index']);
        act(() => navigationRef.navigate('(tabs)', { screen: 'exploration/index' }));
        await waitFor(() => expect(names()).toEqual(['index', '(tabs)', 'card-reward/index']));
    });

    it('waits on another tab', async () => {
        renderApp(owing(), { routes: [{ name: '(tabs)', state: { index: 1, routes: [{ name: 'exploration/index' }, { name: 'deck/index' }] } }] });
        await waitFor(() => expect(navigationRef.isReady()).toBe(true));
        expect(names()).toEqual(['(tabs)']);
        act(() => navigationRef.navigate('(tabs)', { screen: 'exploration/index' }));
        await waitFor(() => expect(names()).toEqual(['(tabs)', 'card-reward/index']));
    });

    it('opens the pick in the Labyrinth for a run saved there', async () => {
        const store = owing();
        store.setState({ labyrinthUi: { session: {} } } as never);
        renderApp(store, { routes: [{ name: 'labyrinth/index' }] });
        await waitFor(() => expect(names()).toEqual(['labyrinth/index', 'card-reward/index']));
    });
});
