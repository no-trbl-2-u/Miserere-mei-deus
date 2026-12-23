/**
 * The DECK tab's layout switch: today's screen is the default, the dev row
 * picks one of the three mocked directions, and each direction shows every
 * card of a real 20-card deck (the Blood Price lane's test deck) with its
 * label, and opens a card on the combat card face.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, describe, expect, it } from '@jest/globals';

import { getCardById, getCardLane } from '@mechanics';

import DeckScreen from '@/app/(tabs)/deck/index';
import { DebugDeckLayoutSwitch } from '@/components/DebugDeckLayoutSwitch';
import { DEFAULT_DEV_SETTINGS, devSettingsStore, sanitizeDevSettings } from '@/state/dev/dev-settings';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';

const DECK = getCardLane('blood-price')!.testDeck;
const DIRECTIONS = ['ledger', 'contact', 'reader'] as const;

function mount(node: React.ReactElement) {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const player = store.getState().player;
    store.setState({ player: { ...player, knownCards: [...DECK], combatRewardCards: [] } } as never);
    return render(withAllProviders(node, { store }).tree);
}

afterEach(() => {
    act(() => devSettingsStore.set({ deckLayout: 'today' }));
});

describe('the deck layout switch', () => {
    it('defaults to today, and reads an unknown value as today', () => {
        expect(DEFAULT_DEV_SETTINGS.deckLayout).toBe('today');
        expect(sanitizeDevSettings({ deckLayout: 'mosaic' }).deckLayout).toBe('today');
        expect(sanitizeDevSettings({ deckLayout: 'contact' }).deckLayout).toBe('contact');
    });

    it('draws today\'s tab until another layout is picked', () => {
        mount(<DeckScreen />);

        expect(screen.getByTestId('deck-open-card')).toBeTruthy();
        expect(screen.getByTestId('deck-type-tabs')).toBeTruthy();
        for (const id of DIRECTIONS) expect(screen.queryByTestId(`deck-layout-${id}`)).toBeNull();
    });

    it('changes the layout from the dev row, and back', () => {
        mount(<><DebugDeckLayoutSwitch /><DeckScreen /></>);

        for (const id of DIRECTIONS) {
            fireEvent.press(screen.getByTestId(`debug-deck-layout-${id}`));
            expect(screen.getByTestId(`deck-layout-${id}`)).toBeTruthy();
            expect(screen.queryByTestId('deck-type-tabs')).toBeNull();
        }
        fireEvent.press(screen.getByTestId('debug-deck-layout-today'));
        expect(screen.getByTestId('deck-type-tabs')).toBeTruthy();
    });
});

describe.each(DIRECTIONS)('deck direction %s', (layout) => {
    it('shows every card of a real 20-card deck, each labelled', () => {
        act(() => devSettingsStore.set({ deckLayout: layout }));
        mount(<DeckScreen />);

        expect(DECK).toHaveLength(20);
        for (const id of new Set(DECK)) {
            const card = screen.getByTestId(`deck-card-${id}`);
            expect(card.props.accessibilityLabel).toContain(getCardById(id)!.name);
        }
    });

    it('opens a tapped card on the combat card face', () => {
        act(() => devSettingsStore.set({ deckLayout: layout }));
        mount(<DeckScreen />);
        const id = DECK[DECK.length - 1]!;

        fireEvent.press(screen.getByTestId(`deck-card-${id}`));

        expect(screen.getByTestId(`deck-detail-${id}`)).toBeTruthy();
        expect(screen.getByTestId('deck-detail-face')).toBeTruthy();
    });
});

describe('deck direction contact', () => {
    it('closes its sheet', () => {
        act(() => devSettingsStore.set({ deckLayout: 'contact' }));
        mount(<DeckScreen />);

        fireEvent.press(screen.getByTestId(`deck-card-${DECK[0]}`));
        expect(screen.getByTestId('deck-sheet')).toBeTruthy();
        fireEvent.press(screen.getByTestId('deck-sheet-close'));

        expect(screen.queryByTestId('deck-sheet')).toBeNull();
    });
});
