/**
 * Hermetic component test: the satchel's panel, drawn from the presenter's own
 * view model: the strip of five, the swap, the button and Discard.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import {
    GREY_WEAPON_ID,
    createCharacter,
    getEquipmentPieceById,
    getRelicById,
    type Equipment,
    type GameStore,
    type Item,
} from '@mechanics';

import { SatchelPanel } from '../SatchelPanel';
import { selectSatchelPanel } from '@/state/presenters/satchel-panel.engine';
import { withAllProviders } from '@/test-utils/withAllProviders';

const RUBY = getRelicById('relic-ruby-signet')!;
const CIRCLET = getRelicById('relic-crimson-circlet')!;
const RING = getRelicById('relic-disarming-plea')!;
const ELEMENTAL = getRelicById('relic-elementalist-signet')!;
const MAIL = getEquipmentPieceById('armor-bloodward-mail')!;
const GREY = getEquipmentPieceById(GREY_WEAPON_ID)!;

function mount(worn: Equipment[], carried: Item[], id: string) {
    const player = createCharacter({
        name: 'Pilgrim', level: 1, baseStats: { heart: 5, body: 5, mind: 5 },
        inventory: [...worn, ...carried], equipment: worn,
    });
    const vm = selectSatchelPanel({ player } as GameStore, id)!;
    const on = { onAction: jest.fn(), onDiscard: jest.fn(), onGiveUp: jest.fn(), onClose: jest.fn() };
    return { ...on, screen: render(withAllProviders(<SatchelPanel vm={vm} {...on} />).tree) };
}

describe('a relic with three worn', () => {
    it('shows all three with the one that comes off picked, and a tap picks another', () => {
        const { screen, onGiveUp } = mount([RUBY, RING, ELEMENTAL, MAIL], [CIRCLET], CIRCLET.id);
        const choices = screen.getAllByTestId(/^panel-choice-/);
        expect(choices.map((c) => c.props.accessibilityState.selected)).toEqual([false, false, true]);
        expect(screen.getByText('In place of')).toBeTruthy();
        expect(screen.getByText('Elementalist 1 → 0')).toBeTruthy();
        fireEvent.press(choices[0]);
        expect(onGiveUp.mock.calls).toEqual([['relic-0']]);
    });

    it('marks each of the set\'s five places, and a missing one says so aloud', () => {
        const { screen } = mount([RUBY, MAIL], [CIRCLET], CIRCLET.id);
        const said = screen.getAllByTestId(/^panel-place-/).map((p) => p.props.accessibilityLabel);
        expect(said).toEqual(expect.arrayContaining([
            'Weapon, not owned', 'Crimson Circlet, now', 'Ruby Signet, worn', 'Bloodward Mail, worn',
        ]));
        expect(said).toHaveLength(5);
        expect(screen.queryByTestId('panel-in-place-of')).toBeNull();
    });
});

describe('the buttons', () => {
    it('wear and discard a carried piece', () => {
        const { screen, onAction, onDiscard } = mount([], [CIRCLET], CIRCLET.id);
        fireEvent.press(screen.getByLabelText('Wear Crimson Circlet'));
        fireEvent.press(screen.getByLabelText('Discard Crimson Circlet'));
        expect([onAction.mock.calls.length, onDiscard.mock.calls.length]).toEqual([1, 1]);
    });

    it('offer only Unequip on a worn piece in no set, which has no strip', () => {
        const { screen } = mount([GREY], [], GREY.id);
        expect(screen.getByLabelText(`Unequip ${GREY.name}`)).toBeTruthy();
        expect(screen.queryByTestId('panel-discard')).toBeNull();
        expect(screen.queryByTestId('panel-set')).toBeNull();
    });

    it('are both absent on a sealed item', () => {
        const writ = { id: 'writ', name: 'Writ', description: 'Shut.', category: 'quest-item' } as unknown as Item;
        const { screen } = mount([], [writ], 'writ');
        expect(screen.getByText('Shut.')).toBeTruthy();
        expect(screen.queryByTestId('panel-action')).toBeNull();
        expect(screen.queryByTestId('panel-discard')).toBeNull();
    });

    it('a screen reader\'s escape closes it', () => {
        const { screen, onClose } = mount([], [CIRCLET], CIRCLET.id);
        fireEvent(screen.getByTestId('satchel-panel'), 'accessibilityEscape');
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
