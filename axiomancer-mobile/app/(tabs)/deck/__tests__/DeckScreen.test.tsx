/**
 * DECK, the fifth tab, rendered as the ledger.
 *
 * The presenter is pinned separately in
 * `state/presenters/__tests__/deck.engine.test.ts`. What this file pins:
 *
 *   · one row per distinct card of a real deck, under its type's heading;
 *   · a tap opens a card in place in its row, a second tap closes it;
 *   · the count line says "rare" only above zero, and "1 card" for one;
 *   · the empty run says so instead of rendering a bare screen.
 */

import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';

import { getCardById, getCardLane } from '@mechanics';

import DeckScreen from '@/app/(tabs)/deck/index';
import { selectDeckViewModel } from '@/state/presenters/deck.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';

const DECK = getCardLane('blood-price')!.testDeck;
// The grey office is the whole library.
const BLOW = 'grey-strike';
const GUARD = 'grey-ward';

function mount(knownCards: readonly string[]) {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const player = store.getState().player;
    store.setState({ player: { ...player, knownCards: [...knownCards], combatRewardCards: [] } } as never);
    const vm = selectDeckViewModel(store.getState());
    return { vm, ...render(withAllProviders(<DeckScreen />, { store }).tree) };
}

const row = (id: string) => screen.getByTestId(`deck-row-${id}`);

describe('DeckScreen: the ledger', () => {
    it('shows every card of a real 20-card deck, each labelled, none open', () => {
        mount(DECK);

        expect(DECK).toHaveLength(20);
        for (const id of new Set(DECK)) {
            const card = screen.getByTestId(`deck-card-${id}`);
            expect(card.props.accessibilityLabel).toContain(getCardById(id)!.name);
            expect(card.props.accessibilityState.expanded).toBe(false);
            expect(screen.queryByTestId(`deck-detail-${id}`)).toBeNull();
        }
    });

    it('opens a tapped card in place in its row, and a second tap closes it', () => {
        mount([BLOW, GUARD]);

        fireEvent.press(screen.getByTestId(`deck-card-${GUARD}`));
        expect(within(row(GUARD)).getByTestId(`deck-detail-${GUARD}`)).toBeTruthy();
        expect(within(row(GUARD)).getByTestId('deck-detail-face')).toBeTruthy();
        expect(within(row(BLOW)).queryByTestId(`deck-detail-${BLOW}`)).toBeNull();
        expect(screen.getByTestId(`deck-card-${GUARD}`).props.accessibilityState.expanded).toBe(true);

        fireEvent.press(screen.getByTestId(`deck-card-${GUARD}`));
        expect(screen.queryByTestId(`deck-detail-${GUARD}`)).toBeNull();
    });

    it('keeps one card open at a time', () => {
        mount([BLOW, GUARD]);

        fireEvent.press(screen.getByTestId(`deck-card-${BLOW}`));
        fireEvent.press(screen.getByTestId(`deck-card-${GUARD}`));

        expect(screen.queryByTestId(`deck-detail-${BLOW}`)).toBeNull();
        expect(screen.getByTestId(`deck-detail-${GUARD}`)).toBeTruthy();
    });

    it('marks the copy count only where there is more than one copy', () => {
        mount([BLOW, BLOW, GUARD]);

        expect(within(row(BLOW)).getByText('×2')).toBeTruthy();
        expect(within(row(GUARD)).queryByText(/×/)).toBeNull();
    });
});

describe('DeckScreen: the count line', () => {
    it('says "1 card" for a one-card deck, in the header and the heading label', () => {
        mount([BLOW]);

        expect(screen.getByText('1 card · 1 different')).toBeTruthy();
        expect(screen.getByLabelText('Attacks, 1 card')).toBeTruthy();
    });

    it('shows "rare" only above zero', () => {
        const none = mount([BLOW, GUARD]);
        expect(none.vm.rareCards).toBe(0);
        expect(screen.getByText('2 cards · 2 different')).toBeTruthy();
        expect(screen.queryByText(/rare/)).toBeNull();
        none.unmount();

        // Rarity is banded from rank, so ask the engine which card is rare.
        const rare = DECK.find((id) => mountedRare(id));
        expect(rare).toBeDefined();
        mount([BLOW, rare!]);
        expect(screen.getByText('2 cards · 2 different · 1 rare')).toBeTruthy();
    });
});

/** Whether the deck presenter bands this card rare. */
function mountedRare(id: string): boolean {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const player = store.getState().player;
    store.setState({ player: { ...player, knownCards: [id], combatRewardCards: [] } } as never);
    return selectDeckViewModel(store.getState()).rareCards > 0;
}

describe('DeckScreen: empty run', () => {
    it('says the deck is not dealt yet instead of rendering a bare screen', () => {
        mount([]);

        expect(screen.getByTestId('deck-empty')).toBeTruthy();
        expect(screen.queryByTestId('deck-ledger')).toBeNull();
    });
});
