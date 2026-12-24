/**
 * Every session gate pushes its route once per open, whatever the router does.
 *
 * `useRouter()` may return a fresh object each render, which re-runs a gate's
 * effect; the latch holds the push to one until the session closes, then
 * re-arms.
 */

// guard-test: each gate already latches its push on the base (a `pushed` ref), so this pins behaviour that holds before the change.

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render } from '@testing-library/react-native';
import React from 'react';

import { BlacksmithGate } from '@/components/BlacksmithGate';
import { CacheGate } from '@/components/CacheGate';
import { ItemRewardGate } from '@/components/item-reward/ItemRewardGate';
import { RestGate } from '@/components/RestGate';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

const mockPush = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: mockPush, replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

beforeEach(() => {
    mockPush.mockClear();
});

/** Opens or closes a gate's slice; the gates read only whether something is there. */
const slice = (name: 'rest' | 'cache' | 'blacksmith', open: boolean) => (store: AppStore) =>
    store.setState((s) => ({ [name]: { ...s[name], session: open ? {} : null } }) as never);
const itemReward = (open: boolean) => (store: AppStore) =>
    store.setState((s) => ({ itemReward: { ...s.itemReward, queue: open ? [{}] : [] } }) as never);

const GATES = [
    { route: '/rest', Gate: RestGate, open: slice('rest', true), close: slice('rest', false) },
    { route: '/cache', Gate: CacheGate, open: slice('cache', true), close: slice('cache', false) },
    { route: '/blacksmith', Gate: BlacksmithGate, open: slice('blacksmith', true), close: slice('blacksmith', false) },
    { route: '/item-reward', Gate: ItemRewardGate, open: itemReward(true), close: itemReward(false) },
];

describe.each(GATES)('the $route gate', ({ route, Gate, open, close }) => {
    it('pushes once while open, though every render brings a new router, and again after it re-opens', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const tree = () => <GameStoreProvider store={store}><Gate /></GameStoreProvider>;
        const view = render(tree());
        const rerender = () => { for (let i = 0; i < 3; i += 1) act(() => { view.rerender(tree()); }); };
        rerender();
        expect(mockPush).not.toHaveBeenCalled();

        act(() => { open(store); });
        rerender();
        expect(mockPush.mock.calls).toEqual([[route]]);

        act(() => { close(store); });
        rerender();
        expect(mockPush).toHaveBeenCalledTimes(1);

        act(() => { open(store); });
        rerender();
        expect(mockPush.mock.calls).toEqual([[route], [route]]);
    });
});
