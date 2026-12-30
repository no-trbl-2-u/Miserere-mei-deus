/**
 * Hermetic screen test, NK1c: the village's paid rest and card shop.
 *
 * Drives the real `/village` screen over a real store and the real action
 * layer: the rest heals 25% of max VITAE for 6 shillings once per visit and is
 * shown refused (not hidden) when the purse is short (A8); a card shop card
 * costs 6 and joins the deck, sold for the rest of the visit (A9); removal
 * opens the deck, takes the removal price and thins the deck by one (A10); the
 * village shows no item stall and no SELL tab (A11). The village event stays
 * pending through every counter, so the hub never closes under the player.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { buildCombatDeck, STARTING_CARD_IDS, type GameState } from '@mechanics';
import VillageRestScreen from '@/app/village/rest';
import VillageShopScreen from '@/app/village/shop';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, EMPTY_EVENT_SLICE, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

// These cases are about the place itself: nobody comes in the night (spec 348).
jest.mock('../../../axiomancer-mechanics/src/World/RestVisit/restvisit.content', () => ({
    ...(jest.requireActual('../../../axiomancer-mechanics/src/World/RestVisit/restvisit.content') as object),
    visitorsFor: () => [],
}));

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({
        replace: jest.fn(),
        push: jest.fn(),
        back: jest.fn(),
        canGoBack: () => true,
    }),
}));

const CARDS = ['grey-strike', 'grey-ward', 'grey-word'];

/** A hurt player standing in a village with every counter. */
function makeStore(currency: number, adapter = createMemoryAdapter()): AppStore {
    const store = createAppStore({ adapter });
    const { player } = store.getState() as unknown as GameState;
    store.setState({
        player: {
            ...player,
            currency,
            health: 20,
            maxHealth: 100,
            cardRemovals: 0,
            knownCards: [...STARTING_CARD_IDS],
            combatRewardCards: ['grey-ward'],
        },
        flags: [],
        event: {
            ...EMPTY_EVENT_SLICE,
            pending: {
                state: undefined as never,
                event: {
                    kind: 'village',
                    villageName: 'The Fishing Hamlet',
                    merchants: [],
                    rest: { price: 6 },
                    cardShop: { cardIds: CARDS, price: 6 },
                    anvil: {},
                },
            },
        },
    } as never);
    return store;
}

/** 168.3: the paid rest has its own screen, opened from the hub's REST button. */
function renderRest(store: AppStore) {
    return render(
        <GameStoreProvider store={store}>
            <VillageRestScreen />
        </GameStoreProvider>,
    );
}

/** 168.3: the card shop moved, unchanged, onto the Shop's own screen. */
function renderShop(store: AppStore) {
    return render(
        <GameStoreProvider store={store}>
            <VillageShopScreen />
        </GameStoreProvider>,
    );
}

const playerOf = (store: AppStore) => (store.getState() as unknown as GameState).player;
const deckOf = (store: AppStore) => buildCombatDeck(playerOf(store));

describe('the village paid rest (NK1c A8)', () => {
    it('heals 25% of max VITAE for 6 shillings, once per visit', () => {
        const store = makeStore(20);
        renderRest(store);
        fireEvent.press(screen.getByTestId('village-rest'));
        expect(playerOf(store).health).toBe(45);
        expect(playerOf(store).currency).toBe(14);
        expect(store.getState().event.pending?.event.kind).toBe('village');
        expect(screen.getByTestId('village-rest-refusal').props.children).toBe('you have rested here this visit');
        fireEvent.press(screen.getByTestId('village-rest'));
        expect(playerOf(store).health).toBe(45);
    });

    it('is shown, refused, when the purse is short', () => {
        const store = makeStore(4);
        renderRest(store);
        expect(screen.getByTestId('village-rest')).toBeTruthy();
        expect(screen.getByTestId('village-rest').props.accessibilityState).toEqual({ disabled: true });
        expect(screen.getByTestId('village-rest-refusal').props.children).toBe("you can't cover the 6 it costs");
    });

    it('mends a hazard scar at full VITAE, and the save keeps it mended', () => {
        const adapter = createMemoryAdapter();
        const store = makeStore(20, adapter);
        store.setState({
            player: { ...playerOf(store), health: 95, maxHealth: 95 },
            flags: ['hazard-scar:5'],
        } as never);
        renderRest(store);
        expect(screen.getByTestId('village-rest').props.accessibilityState).toEqual({ disabled: false });
        expect(screen.getByTestId('village-rest-effect').props.children).toBe('restores 5 VITAE');
        fireEvent.press(screen.getByTestId('village-rest'));
        expect(playerOf(store)).toMatchObject({ health: 100, maxHealth: 100, currency: 14 });
        expect((store.getState() as unknown as GameState).flags).toEqual([]);
        const saved = adapter.load()!;
        expect(saved.player).toMatchObject({ health: 100, maxHealth: 100, currency: 14 });
        expect(saved.flags).toEqual([]);
    });

    it('says the old wound has closed, only once a rest has mended a scar', () => {
        const scarred = makeStore(20);
        scarred.setState({ player: { ...playerOf(scarred), maxHealth: 95 }, flags: ['hazard-scar:5'] } as never);
        const view = renderRest(scarred);
        expect(screen.queryByTestId('village-rest-mended')).toBeNull();
        fireEvent.press(screen.getByTestId('village-rest'));
        expect(screen.getByTestId('village-rest-mended').props.children).toBe('The old wound has closed.');
        expect(screen.getByTestId('village-note').props.children).toBe('Rested for 6 shillings.');
        view.unmount();

        renderRest(makeStore(20));
        fireEvent.press(screen.getByTestId('village-rest'));
        expect(screen.getByTestId('village-note')).toBeTruthy();
        expect(screen.queryByTestId('village-rest-mended')).toBeNull();
    });

    it('refuses an unscarred player at full VITAE', () => {
        const store = makeStore(20);
        store.setState({ player: { ...playerOf(store), health: 100 } } as never);
        renderRest(store);
        expect(screen.getByTestId('village-rest').props.accessibilityState).toEqual({ disabled: true });
        expect(screen.getByTestId('village-rest-refusal').props.children).toBe('your VITAE is already full');
    });
});

describe('the village card shop (NK1c A9, A10, A11)', () => {
    it('sells one of five cards for 6; it joins the deck and is sold for the visit', () => {
        const store = makeStore(20);
        renderShop(store);
        // 168.4: one card in the middle at a time; step to the third to buy it.
        expect(screen.getByTestId(`village-card-${CARDS[0]}`)).toBeTruthy();
        fireEvent.press(screen.getByTestId('village-shop-peek-next'));
        fireEvent.press(screen.getByTestId('village-shop-peek-next'));
        const before = deckOf(store).length;
        fireEvent.press(screen.getByTestId('village-card-grey-word-buy'));
        expect(playerOf(store).currency).toBe(14);
        expect(deckOf(store)).toHaveLength(before + 1);
        expect(screen.getByTestId('village-card-grey-word-buy')).toHaveProp('accessibilityState', { disabled: true });
        expect(screen.getByText('SOLD')).toBeTruthy();
        fireEvent.press(screen.getByTestId('village-card-grey-word-buy'));
        expect(deckOf(store)).toHaveLength(before + 1);
    });

    it('removes a chosen card for the removal price', () => {
        const store = makeStore(20);
        renderShop(store);
        const before = deckOf(store).length;
        fireEvent.press(screen.getByTestId('village-remove'));
        expect(screen.getByTestId('village-remove-sheet')).toBeTruthy();
        fireEvent.press(screen.getByTestId('village-remove-card-grey-ward'));
        expect(deckOf(store)).toHaveLength(before - 1);
        expect(playerOf(store).currency).toBe(15);
        expect(playerOf(store).cardRemovals).toBe(1);
        expect(screen.queryByTestId('village-remove-sheet')).toBeNull();
        expect(screen.getByTestId('village-remove-price').props.children).toEqual([10, ' SHILLINGS']);
    });

    it('shows no item stall and no SELL tab', () => {
        renderShop(makeStore(20));
        expect(screen.queryByTestId('village-tab-sell')).toBeNull();
        expect(screen.queryByTestId('village-tab-buy')).toBeNull();
        expect(screen.queryByText('THE STALLS')).toBeNull();
    });
});
