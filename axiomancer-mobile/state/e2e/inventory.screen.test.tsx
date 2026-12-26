/**
 * Hermetic component render test — inventory screen.
 *
 * Pins that the screen renders without throwing for both empty and
 * populated inventories, and that the modal confirmation routes
 * through the action layer.
 *
 * Hermetic = self-contained + deterministic + isolated.
 * See docs/testing.md for the full standard.
 */

import { afterEach, describe, it, expect, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import {
    createCharacter,
    type Consumable,
    type Equipment,
    type Item,
    type Material,
} from '@mechanics';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({
        replace: jest.fn(),
        push: jest.fn(),
        back: jest.fn(),
    }),
}));

import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

import InventoryScreen from '@/app/(tabs)/inventory';

afterEach(() => {
    jest.restoreAllMocks();
});

function withProviders(store: AppStore) {
    return (
        <CombatModeProvider>
            <GameStoreProvider store={store}>
                <InventoryScreen />
            </GameStoreProvider>
        </CombatModeProvider>
    );
}

function makeStore(inventory: readonly (Consumable | Equipment | Material)[] = []): AppStore {
    const base = createCharacter({
        name: 'Pilgrim',
        level: 1,
        baseStats: { heart: 4, body: 4, mind: 4 },
    });
    const player = { ...base, health: 5, inventory: [...inventory] };
    return createAppStore({ adapter: createMemoryAdapter(), overrides: { player } });
}

const potion: Consumable = {
    id: 'phial',
    name: 'Potion of Heart',
    description: 'A small phial of ruby liquor.',
    category: 'consumable',
    healAmount: 6,
    quantity: 1,
};

const sword: Equipment = {
    id: 'long-blade',
    name: 'Long Blade',
    description: 'Iron, notched.',
    category: 'equipment',
    slot: 'weapon',
    
    
};

describe('inventory screen: rendering', () => {
    it('renders the empty-state placeholder when the player carries nothing', () => {
        const store = makeStore([]);

        const tree = render(withProviders(store));

        expect(tree.getByTestId('inventory-empty')).toBeTruthy();
    });

    it('renders item cards for a populated inventory', () => {
        const store = makeStore([sword, potion]);

        const tree = render(withProviders(store));

        // The screen opens on the gear; the phials are behind their word.
        expect(tree.getByTestId('item-long-blade')).toBeTruthy();
        expect(tree.queryByTestId('item-phial')).toBeNull();

        fireEvent.press(tree.getByTestId('tab-consumable'));
        expect(tree.getByTestId('item-phial')).toBeTruthy();
    });
});

describe('inventory screen: the Stuff tab', () => {
    const ash: Material = {
        id: 'ash',
        name: 'Ash',
        description: 'For warding lines.',
        category: 'material',
        quantity: 1,
    };

    function hold(store: AppStore, inventory: Item[]) {
        act(() => {
            store.setState({ player: { ...store.getState().player, inventory } });
        });
    }

    it('comes and goes with what is held, and leaves Gear selected once it has gone', () => {
        const store = makeStore([sword]);
        const tree = render(withProviders(store));
        expect(tree.queryByTestId('tab-material')).toBeNull();

        hold(store, [sword, ash]);
        fireEvent.press(tree.getByTestId('tab-material'));
        expect(tree.queryByTestId('item-long-blade')).toBeNull();

        hold(store, [sword]);
        expect(tree.queryByTestId('tab-material')).toBeNull();
        expect(tree.getByTestId('tab-equipment').props.accessibilityState).toEqual({ selected: true });
        expect(tree.getByTestId('item-long-blade')).toBeTruthy();

        hold(store, [sword, ash]);
        expect(tree.getByTestId('tab-equipment').props.accessibilityState).toEqual({ selected: true });
        expect(tree.getByTestId('tab-material').props.accessibilityState).toEqual({ selected: false });
    });
});

describe('inventory screen: a phial', () => {
    it('opens the panel and applies the heal on Drink', () => {
        const store = makeStore([potion]);

        const tree = render(withProviders(store));

        fireEvent.press(tree.getByTestId('tab-consumable'));
        fireEvent.press(tree.getByTestId('item-phial'));
        expect(tree.getByText('Heal 6 VITAE')).toBeTruthy();
        fireEvent.press(tree.getByTestId('panel-action'));

        // Potion consumed → no row, and HP increased.
        const after = store.getState().player;
        const inv = after.inventory as readonly Item[];
        expect(inv.find((i: Item) => i.id === 'phial')).toBeUndefined();
        expect(after.health).toBeGreaterThan(5);
    });

    it('a stack is drunk down by the same two taps, one phial at a time (`scripts/mend-if-low.mjs` takes them)', () => {
        const store = makeStore([sword, { ...potion, quantity: 3 }]);
        act(() => { store.setState({ player: { ...store.getState().player, health: 1, maxHealth: 100 } }); });
        const tree = render(withProviders(store));

        fireEvent.press(tree.getByTestId('tab-consumable'));
        for (const vitae of [7, 13, 19]) {
            fireEvent.press(tree.getByTestId('item-phial'));
            fireEvent.press(tree.getByTestId('panel-action'));
            expect(store.getState().player.health).toBe(vitae);
        }
        expect(tree.queryByTestId('item-phial')).toBeNull();
    });
});
