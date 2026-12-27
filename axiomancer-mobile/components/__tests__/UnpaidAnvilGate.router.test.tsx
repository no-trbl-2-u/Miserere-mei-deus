/**
 * The unpaid smith opens through the real router, over his village: a run loaded
 * straight onto the map, and one that reaches the map from the title. The router
 * is not mocked, so the gates have to know the map by the path the app reports.
 */

import { afterEach, describe, expect, it } from '@jest/globals';
import { act, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { InitialState } from '@react-navigation/native';

import { BlacksmithGate } from '@/components/BlacksmithGate';
import { EventGate } from '@/components/EventGate';
import { UnpaidAnvilGate } from '@/components/UnpaidAnvilGate';
import {
    __resetPendingNavigationForTests, AppNavigationContainer, flushPendingNavigation, navigationRef, Stack, Tabs,
} from '@/lib/platform/router';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { settledBreakwater } from '@/test-utils/settledBreakwater';

const Blank = () => <View />;
const TabLayout = () => (
    <Tabs>
        <Tabs.Screen name="exploration/index" component={Blank} />
        <Tabs.Screen name="deck/index" component={Blank} />
    </Tabs>
);

function owing(): AppStore {
    const store = createAppStore({
        adapter: createMemoryAdapter(),
        overrides: {
            world: settledBreakwater('bw-t4'),
            unpaidAnvil: {
                nodeId: 'bw-t4',
                work: [{ verb: 'hone', color: 'heart', cost: 3, before: { dieColor: 'heart', specialFaces: 0, manaFaces: 3 } }],
            },
        },
    });
    const { player } = store.getState() as unknown as { player: object };
    store.setState({ player: { ...player, currency: 50 } } as never);
    return store;
}

/** The root layout's shape: the gates beside the stack, in its order. */
function renderApp(store: AppStore, initialState: InitialState) {
    return render(
        <View style={StyleSheet.absoluteFill}>
            <GameStoreProvider store={store}>
                <AppNavigationContainer ref={navigationRef} initialState={initialState} onReady={flushPendingNavigation}>
                    <EventGate />
                    <UnpaidAnvilGate />
                    <BlacksmithGate />
                    <Stack>
                        <Stack.Screen name="index" component={Blank} />
                        <Stack.Screen name="(tabs)" component={TabLayout} />
                        <Stack.Screen name="village/index" component={Blank} />
                        <Stack.Screen name="blacksmith/index" component={Blank} />
                    </Stack>
                </AppNavigationContainer>
            </GameStoreProvider>
        </View>,
    );
}

const names = () => navigationRef.getRootState()?.routes.map((r) => r.name);

describe('UnpaidAnvilGate through the real router', () => {
    afterEach(() => __resetPendingNavigationForTests());

    it('opens the village and the smith over it when the run loads onto the map', async () => {
        renderApp(owing(), { routes: [{ name: '(tabs)', state: { routes: [{ name: 'exploration/index' }] } }] });
        await waitFor(() => expect(names()).toEqual(['(tabs)', 'village/index', 'blacksmith/index']));
    });

    it('waits on the title until the run reaches the map', async () => {
        renderApp(owing(), { routes: [{ name: 'index' }] });
        await waitFor(() => expect(navigationRef.isReady()).toBe(true));
        expect(names()).toEqual(['index']);
        act(() => navigationRef.navigate('(tabs)', { screen: 'exploration/index' }));
        await waitFor(() => expect(names()).toEqual(['index', '(tabs)', 'village/index', 'blacksmith/index']));
    });
});
