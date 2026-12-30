/**
 * Hermetic store and screen tests: the Gambler's Boots on a
 * won fight's draft, the Lamplighter's Boots at a cache and the Carrier's
 * Boots at a camp.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { COMBAT_REWARD_POOL, getCardById, type BootsId, type GameState } from '@mechanics';
import RestScreen from '@/app/rest/index';
import VillageShopScreen from '@/app/village/shop';
import CacheScreen from '@/app/cache/index';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { beginLootCacheChoiceAction } from '@/state/cache/store-actions';
import {
    claimCombatRewardAction,
    reopenOwedRewardAction,
    rethrowCombatRewardAction,
    rollCombatRewardAction,
} from '@/state/combat/store-actions';
import { beginRestAction } from '@/state/rest/store-actions';
import { createAppStore, type AppStore } from '@/state/store';
import { selectCacheVM } from '@/state/presenters/cache.engine';
import { buyVillageCardAction, removeVillageCardAction } from '@/state/village/store-actions';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

const CARDS = [...COMBAT_REWARD_POOL.slice(0, 3)];

function storeWearing(worn: BootsId, adapter = createMemoryAdapter()): AppStore {
    const store = createAppStore({ adapter });
    const { player } = store.getState() as unknown as GameState;
    store.setState({
        player: { ...player, currency: 40, knownCards: [...COMBAT_REWARD_POOL.slice(0, 6)], combatRewardCards: [] },
        boots: { worn, left: {}, used: [] },
        flags: [],
    } as never);
    return store;
}

const mount = (store: AppStore, screen: React.ReactElement) =>
    render(<GameStoreProvider store={store}>{screen}</GameStoreProvider>);

describe("the Gambler's Boots at a won fight", () => {
    it('swap three cards for two once, and a reload gives neither back', () => {
        const adapter = createMemoryAdapter();
        const store = storeWearing('gambler', adapter);
        const thrown = [...rollCombatRewardAction(store)];
        expect(rethrowCombatRewardAction(store)).toBe(true);
        const offers = [...store.getState().combatReward.offers];
        expect(offers).toHaveLength(2);
        for (const id of offers) expect(thrown).not.toContain(id);
        expect(rethrowCombatRewardAction(store)).toBe(false);

        const loaded = createAppStore({ adapter });
        expect(reopenOwedRewardAction(loaded)).toBe('cards');
        expect(loaded.getState().combatReward.offers).toEqual(offers);
        expect(rethrowCombatRewardAction(loaded)).toBe(false);
        claimCombatRewardAction(loaded, offers[0]!);
        expect((loaded.getState() as unknown as GameState).player!.combatRewardCards).toContain(offers[0]);
    });

    it('do nothing in another pair', () => {
        const store = storeWearing('own');
        rollCombatRewardAction(store);
        expect(rethrowCombatRewardAction(store)).toBe(false);
    });
});

describe("the Lamplighter's Boots at a cache", () => {
    const open = (worn: BootsId) => {
        const store = storeWearing(worn);
        expect(beginLootCacheChoiceAction(store, { seed: 3, currency: 7 })).toBe(true);
        return { store, view: mount(store, <CacheScreen />) };
    };

    it('name both offers before the choice', () => {
        const { store, view } = open('lamplighter');
        const session = store.getState().cache.session!;
        expect(view.getByTestId('cache-choice-holds-card').props.children)
            .toContain(getCardById(session.cardCandidate)!.name);
        const goods = view.getByTestId('cache-choice-holds-item').props.children as string;
        expect(goods).toContain(session.itemCandidates[0]!.name);
        expect(goods).toContain('7 shillings');
    });

    it('offer one side only: no TAKE BOTH, which is the Patron pair alone', () => {
        const { store } = open('lamplighter');
        expect(store.getState().cache.session!.bothFee ?? null).toBeNull();
        expect(selectCacheVM(store.getState()).takeBoth).toBeNull();
    });

    it('name nothing in another pair', () => {
        expect(open('own').view.queryByTestId('cache-choice-holds-card')).toBeNull();
    });
});

describe("the Carrier's Boots at a camp", () => {
    const camp = (worn: BootsId, village = true) => {
        const store = storeWearing(worn);
        if (village) {
            store.setState({
                lastVillage: { nodeId: 'bw-w1', villageName: 'Saltmouth', cardShop: { cardIds: CARDS, price: 6 } },
            } as never);
        }
        expect(beginRestAction(store, { seed: 7, shelter: 'camp' })).toBe(true);
        return store;
    };

    it('offer the shop at the fire, dearer and with no removal', () => {
        const store = camp('carrier');
        expect(mount(store, <RestScreen />).getByTestId('rest-camp-shop')).toBeTruthy();
        const shop = mount(store, <VillageShopScreen />);
        expect(shop.queryByTestId('village-remove')).toBeNull();
        fireEvent.press(shop.getByTestId(`village-card-${CARDS[0]}-buy`));
        const state = store.getState() as unknown as GameState;
        expect(state.player!.currency).toBe(32);
        expect(state.player!.combatRewardCards).toContain(CARDS[0]);
        expect(buyVillageCardAction(store, CARDS[0]!).ok).toBe(false);
        expect(removeVillageCardAction(store, CARDS[0]!).ok).toBe(false);
    });

    it('offer nothing with no village entered, or in another pair', () => {
        expect(mount(camp('carrier', false), <RestScreen />).queryByTestId('rest-camp-shop')).toBeNull();
        expect(mount(camp('own'), <RestScreen />).queryByTestId('rest-camp-shop')).toBeNull();
    });
});
