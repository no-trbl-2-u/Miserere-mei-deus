/**
 * The satchel's one panel, on the whole screen over a real store: opening a
 * piece previews the swap in the window and changes nothing, the player picks
 * which relic comes off, and every action goes through the panel with no other
 * pop-up on the screen.
 */

import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import { BackHandler, Modal, Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import {
    createCharacter,
    getEquipmentPieceById,
    getRelicById,
    type Consumable,
    type Equipment,
    type Item,
} from '@mechanics';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn() }),
}));

import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

import InventoryScreen from '@/app/(tabs)/inventory';

const RUBY = getRelicById('relic-ruby-signet')!;
const CIRCLET = getRelicById('relic-crimson-circlet')!;
const RING = getRelicById('relic-disarming-plea')!;
const ELEMENTAL = getRelicById('relic-elementalist-signet')!;
const MAIL = getEquipmentPieceById('armor-bloodward-mail')!;
const BLADE = getEquipmentPieceById('weapon-siphoning-blade')!;
const PHIAL: Consumable = {
    id: 'phial', name: 'Phial', description: 'Red.', category: 'consumable', healAmount: 6, quantity: 2,
};
const WRIT = { id: 'writ', name: 'Writ', description: 'Shut.', category: 'quest-item' } as unknown as Item;

const os = Platform.OS;
afterEach(() => {
    Platform.OS = os;
    jest.restoreAllMocks();
    delete (globalThis as { __AXM_JUICE_INSTANT__?: unknown }).__AXM_JUICE_INSTANT__;
});

function open(worn: Equipment[], carried: Item[] = []) {
    // The cross-fade has its own test; here a pane changes at once.
    (globalThis as { __AXM_JUICE_INSTANT__?: unknown }).__AXM_JUICE_INSTANT__ = true;
    const player = createCharacter({
        name: 'Pilgrim', level: 1, baseStats: { heart: 5, body: 5, mind: 5 },
        inventory: [...worn, ...carried], equipment: worn,
    });
    const store = createAppStore({ adapter: createMemoryAdapter(), overrides: { player } });
    const tree = render(
        <CombatModeProvider>
            <GameStoreProvider store={store}><InventoryScreen /></GameStoreProvider>
        </CombatModeProvider>,
    );
    const press = (id: string) => fireEvent.press(tree.getByTestId(id));
    const worns = () => store.getState().player.equipment.relics.map((r) => r?.id ?? null);
    const paneName = (row: string) =>
        within(tree.getByTestId(`dock-slot-${row}`)).getByTestId(`pane-name-${row}`, { includeHiddenElements: true });
    return { store, tree, press, worns, paneName, panel: () => tree.queryByTestId('satchel-panel') };
}

describe('opening a carried piece (A11)', () => {
    it('shows the swap in the window and the counts, and changes nothing until the button', () => {
        const s = open([RING, ELEMENTAL, RUBY, MAIL], [CIRCLET, BLADE]);
        const before = s.store.getState();
        const saved = JSON.stringify(before.player);
        expect(s.tree.getByTestId('satchel-set-blood-price')).toHaveTextContent('Blood Price 2 of 5');

        s.press(`item-${BLADE.id}`);
        expect(s.paneName('weapon')).toHaveTextContent('Siphoning Blade');
        expect(s.tree.getByTestId('satchel-set-blood-price')).toHaveTextContent('Blood Price 3 of 5');
        expect(s.tree.getByTestId('pane-outline-weapon', { includeHiddenElements: true })).toBeTruthy();

        expect(s.store.getState()).toBe(before);
        expect(JSON.stringify(s.store.getState().player)).toBe(saved);

        s.press('panel-action');
        expect(s.store.getState().player.equipment.weapon?.id).toBe(BLADE.id);
        expect(s.panel()).toBeNull();
        expect(s.tree.queryByTestId(`item-${BLADE.id}`)).toBeNull();
    });

    it('closing it puts the window back', () => {
        const s = open([RUBY, MAIL], [BLADE]);
        s.press(`item-${BLADE.id}`);
        s.press('dock-slot-weapon');
        expect(s.panel()).toBeNull();
        expect(s.paneName('weapon')).toHaveTextContent('Empty');
        expect(s.store.getState().player.equipment.weapon).toBeNull();
        expect(s.tree.getByTestId('dock-slot-weapon').props.accessibilityState.selected).toBe(false);
    });
});

describe('which relic comes off (A12)', () => {
    it.each([['relic-0', 0], ['relic-1', 1], ['relic-2', 2]])('the player picks %s, and that one does', (row, at) => {
        const s = open([RING, ELEMENTAL, RUBY], [CIRCLET]);
        s.press(`item-${CIRCLET.id}`);
        s.press(`panel-choice-${row}`);
        expect(s.paneName(row)).toHaveTextContent('Crimson Circlet');
        s.press('panel-action');
        const left = [RING.id, ELEMENTAL.id, RUBY.id];
        left[at] = CIRCLET.id;
        expect(s.worns()).toEqual(left);
    });

    it('opens on the picked pane\'s relic, and a choice is not carried to the next piece', () => {
        const s = open([RING, ELEMENTAL, RUBY], [CIRCLET, getRelicById('relic-bleeding-signet')!]);
        s.press('dock-slot-relic-0');
        s.press(`item-${CIRCLET.id}`);
        expect(s.tree.getByTestId('panel-choice-relic-0').props.accessibilityState.selected).toBe(true);
        s.press('panel-choice-relic-1');
        s.press('dock-slot-relic-1');
        s.press('item-relic-bleeding-signet');
        expect(s.tree.getByTestId('panel-choice-relic-0').props.accessibilityState.selected).toBe(true);
    });
});

it('a hold on the previewed pane keeps the relic chosen to come off', () => {
    const s = open([RING, ELEMENTAL, RUBY], [CIRCLET]);
    s.press(`item-${CIRCLET.id}`);
    s.press('panel-choice-relic-0');
    fireEvent(s.tree.getByTestId('dock-slot-relic-0'), 'longPress');
    expect(s.tree.getByTestId('panel-choice-relic-0').props.accessibilityState.selected).toBe(true);
});

describe('every action from the one panel (A13)', () => {
    it('a long press on a pane opens the worn piece, and Unequip takes it off', () => {
        const s = open([RUBY, MAIL]);
        fireEvent(s.tree.getByTestId('dock-slot-relic-0'), 'longPress');
        expect(s.tree.getByText('Blood Price 2 → 0')).toBeTruthy();
        expect(s.paneName('relic-0')).toHaveTextContent('Ruby Signet');
        s.press('panel-action');
        expect(s.worns()).toEqual([null, null, null]);
        expect(s.tree.getByTestId(`item-${RUBY.id}`)).toBeTruthy();
    });

    it('drinks one phial and keeps the rest', () => {
        const s = open([], [PHIAL]);
        act(() => { s.store.setState({ player: { ...s.store.getState().player, health: 5 } }); });
        s.press('tab-consumable');
        s.press('item-phial');
        s.press('panel-action');
        const { player } = s.store.getState();
        expect(player.health).toBeGreaterThan(5);
        expect((player.inventory[0] as Consumable).quantity).toBe(1);
    });

    it('discards a carried piece; a sealed one offers no button', () => {
        const s = open([], [CIRCLET, WRIT]);
        s.press(`item-${CIRCLET.id}`);
        s.press('panel-discard');
        expect(s.store.getState().player.inventory.map((i) => i.id)).toEqual(['writ']);
        s.press('tab-quest');
        s.press('item-writ');
        expect(s.panel()).not.toBeNull();
        expect(s.tree.queryByTestId('panel-action')).toBeNull();
        expect(s.tree.queryByTestId('panel-discard')).toBeNull();
    });

    it('opens no other pop-up, and takes the grid\'s place', () => {
        const s = open([RUBY], [CIRCLET]);
        s.press(`item-${CIRCLET.id}`);
        expect(s.tree.UNSAFE_queryAllByType(Modal).filter((m) => m.props.visible !== false)).toEqual([]);
        expect(s.tree.queryByTestId(`item-${CIRCLET.id}`, { includeHiddenElements: false })).toBeNull();
        expect(StyleSheet.flatten(s.tree.getByTestId('satchel-panel').props.style as ViewStyle).flex).toBe(1);
    });
});

describe('dragging a pane while a carried piece is open', () => {
    const at = { absoluteX: 10, absoluteY: 10 };
    const gesture = (row: string) =>
        (getByGestureTestId(`dock-drag-${row}`) as unknown as { handlers: Record<string, (e: unknown) => void> }).handlers;

    it('lifts any worn piece but not the previewed one', () => {
        const s = open([RING, ELEMENTAL, RUBY], [CIRCLET]);
        s.press(`item-${CIRCLET.id}`);
        act(() => gesture('relic-2').onStart(at));
        expect(s.tree.queryByTestId('dock-drag-ghost')).toBeNull();
        act(() => gesture('relic-0').onStart(at));
        expect(s.tree.getByTestId('dock-drag-ghost')).toHaveTextContent("Suppliant's Ring");
    });

    it('a drop changes the real loadout and leaves the window showing it', async () => {
        // Every view measures as a strip of its own, in the order the drag asks: relic II is the fourth.
        let asked = 0;
        const measure = jest.fn((done: (...a: number[]) => void) => { done(0, 0, 10, 10, 100 * asked++, 0); });
        const real = View.prototype.measure;
        View.prototype.measure = measure as unknown as typeof real;
        try {
            const s = open([RING, ELEMENTAL, RUBY], [CIRCLET]);
            s.press(`item-${CIRCLET.id}`);
            act(() => gesture('relic-0').onStart(at));
            await act(async () => { gesture('relic-0').onEnd({ absoluteX: 305, absoluteY: 5 }); });
            expect(s.worns()).toEqual([ELEMENTAL.id, RING.id, RUBY.id]);
            expect(s.panel()).toBeNull();
            expect(s.paneName('relic-0')).toHaveTextContent("Elementalist's Signet");
            expect(s.paneName('relic-2')).toHaveTextContent('Ruby Signet');
        } finally {
            View.prototype.measure = real;
        }
    });
});

describe('closing the panel', () => {
    it('any filter closes it and still filters', () => {
        const s = open([RUBY], [CIRCLET, BLADE]);
        s.press(`item-${CIRCLET.id}`);
        s.press('set-none');
        expect(s.panel()).toBeNull();
        expect(s.tree.queryByTestId(`item-${BLADE.id}`)).toBeNull();

        s.press('set-all');
        s.press(`item-${CIRCLET.id}`);
        s.press('dock-slot-weapon');
        expect(s.panel()).toBeNull();
        expect(s.tree.queryByTestId(`item-${CIRCLET.id}`)).toBeNull();
        expect(s.tree.getByTestId(`item-${BLADE.id}`)).toBeTruthy();
    });

    it('the phone\'s back button closes it, and is left alone once it is closed', () => {
        Platform.OS = 'android';
        const handlers = new Set<() => boolean | null | undefined>();
        jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
            handlers.add(handler);
            return { remove: () => { handlers.delete(handler); } };
        });
        const s = open([], [CIRCLET]);
        expect(handlers.size).toBe(0);
        s.press(`item-${CIRCLET.id}`);
        expect(handlers.size).toBe(1);
        act(() => { expect([...handlers][0]()).toBe(true); });
        expect(s.panel()).toBeNull();
        expect(handlers.size).toBe(0);
    });
});
