/**
 * Hermetic component test: the satchel window's five panes.
 *
 * Their order and glass by what is worn and what counts, the sign and the set
 * lines, the names at both phone widths, and one picked pane at a time.
 */

import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import React, { useState } from 'react';
import {
    createCharacter,
    equipmentLibrary,
    getRelicById,
    relicLibrary,
    type Character,
    type Equipment,
} from '@mechanics';

import { SatchelWindow, longestNamePart, satchelPaneWidth } from '../SatchelWindow';
import type { DockRowId } from '@/state/presenters/loadout';
import { selectSatchelWindow } from '@/state/presenters/satchel-window.engine';
import { HUE } from '@/theme/axm';
import { withAllProviders } from '@/test-utils/withAllProviders';

const ROWS: readonly DockRowId[] = ['weapon', 'relic-0', 'relic-1', 'relic-2', 'armor'];

const relic = (id: string): Equipment => getRelicById(id)!;
const gear = (name: string): Equipment => equipmentLibrary.find((p) => p.name === name)!;

/** A player wearing `worn` (weapon, armor and up to three relics in order). */
function playerWearing(worn: Equipment[]): Character {
    return createCharacter({
        name: 'Pilgrim', level: 1, baseStats: { heart: 5, body: 5, mind: 5 },
        inventory: [...worn], equipment: worn,
    });
}

const RING = () => relic('relic-disarming-plea');

function Harness({ player, onDetail }: { player: Character; onDetail?: (id: string) => void }) {
    const [row, setRow] = useState<DockRowId | null>(null);
    return <SatchelWindow vm={selectSatchelWindow(player)} selectedRow={row} onSelectRow={setRow} onShowItemDetail={onDetail} />;
}

function mount(player: Character, onDetail?: (id: string) => void) {
    const { tree } = withAllProviders(<Harness player={player} onDetail={onDetail} />);
    return render(tree);
}

const picked = (screen: ReturnType<typeof mount>): DockRowId[] =>
    ROWS.filter((id) => screen.getByTestId(`dock-slot-${id}`).props.accessibilityState.selected === true);

describe('the five panes (A3)', () => {
    it('stand weapon, three relics, armor, the middle one tallest and the outer two shortest', () => {
        const screen = mount(playerWearing([]));
        const panes = screen.getAllByTestId(/^dock-slot-/);
        expect(panes.map((p) => p.props.testID)).toEqual(ROWS.map((id) => `dock-slot-${id}`));
        const heights = panes.map((p) => (p.props.style as { height: number }).height);
        expect(heights[2]).toBeGreaterThan(heights[1]);
        expect(heights[1]).toBeGreaterThan(heights[0]);
        expect([heights[3], heights[4]]).toEqual([heights[1], heights[0]]);
    });

    it('are empty, clear, coloured or dark by the piece and what counts', () => {
        // A Merciful ring, the Blood Price armor with no Blood Price relic, and a weapon in no set.
        const vm = selectSatchelWindow(playerWearing([gear('Opening Blade'), gear('Bloodward Mail'), RING()]));
        const byId = Object.fromEntries(vm.panes.map((p) => [p.id, p]));
        expect(byId['relic-1']).toMatchObject({ light: 'empty', glass: HUE.glassEmpty, sign: null, item: null });
        expect(byId.weapon).toMatchObject({ light: 'clear', glass: HUE.glassClear, sign: null, setName: null });
        expect(byId['relic-0']).toMatchObject({ light: 'set', sign: 'effect-regen', setName: 'Merciful' });
        expect([HUE.glassClear, HUE.glassDark, HUE.glassEmpty]).not.toContain(byId['relic-0'].glass);
        expect(byId.armor).toMatchObject({ light: 'dark', glass: HUE.glassDark, sign: 'effect-bleed' });
        expect(vm.sets.map((s) => `${s.name} ${s.count}`)).toEqual(['Merciful 1 of 5']);
    });

    it('draw a sign over a set piece only, the word Empty where nothing is worn, and each kind', () => {
        const screen = mount(playerWearing([gear('Opening Blade'), RING()]));
        expect(screen.getByTestId('pane-sign-relic-0')).toBeTruthy();
        expect(screen.queryByTestId('pane-sign-weapon')).toBeNull();
        expect(screen.queryByTestId('pane-sign-armor')).toBeNull();
        const pane = (id: DockRowId) => within(screen.getByTestId(`dock-slot-${id}`));
        expect(pane('armor').getByText('Empty')).toBeTruthy();
        expect(pane('armor').getByText('Armor')).toBeTruthy();
        expect(screen.getByTestId('pane-name-weapon')).toHaveTextContent('Opening Blade');
        expect(screen.getByTestId('satchel-set-merciful')).toHaveTextContent('Merciful 1 of 5');
    });

    it('names each pane and each set line for a screen reader', () => {
        const screen = mount(playerWearing([gear('Opening Blade'), RING()]));
        const said = (id: string) => screen.getByTestId(id).props.accessibilityLabel;
        expect(said('dock-slot-weapon')).toBe('WEAPON slot, Opening Blade');
        expect(said('dock-slot-relic-0')).toBe("RELIC I slot, Suppliant's Ring, Merciful set");
        expect(said('dock-slot-armor')).toBe('ARMOR slot, empty');
        expect(said('satchel-set-merciful')).toBe('Merciful set, 1 of 5 worn');
    });

    it('draws no set line when nothing counts', () => {
        const screen = mount(playerWearing([gear('Opening Blade'), gear('Bloodward Mail')]));
        expect(screen.queryByTestId(/^satchel-set-/)).toBeNull();
    });
});

describe('the names (A5)', () => {
    it.each([360, 390])('five panes fit a %i wide screen', (width) => {
        expect(satchelPaneWidth(width) * 5).toBeLessThanOrEqual(width);
        expect(satchelPaneWidth(width)).toBeGreaterThanOrEqual(60);
    });

    it('step down for their longest part and may take three lines, never an ellipsis', () => {
        expect(longestNamePart("Wreck-Salvor's Harness")).toBe("Salvor's");
        expect(longestNamePart("Elementalist's Brooch")).toBe("Elementalist's");
        for (const piece of [...relicLibrary, ...equipmentLibrary]) {
            const screen = mount(playerWearing([piece]));
            const row = piece.slot === 'relic' ? 'relic-0' : piece.slot;
            const name = screen.getByTestId(`pane-name-${row}`);
            expect(name).toHaveTextContent(piece.name);
            expect(name.props.numberOfLines).toBe(3);
            screen.unmount();
        }
    });
});

describe('one picked pane at a time', () => {
    it.each(ROWS)('tapping %s picks that pane and no other', (id) => {
        const screen = mount(playerWearing([RING()]));
        expect(picked(screen)).toEqual([]);
        fireEvent.press(screen.getByTestId(`dock-slot-${id}`));
        expect(picked(screen)).toEqual([id]);
        expect(screen.getByTestId(`pane-outline-${id}`, { includeHiddenElements: true })).toBeTruthy();
    });

    it('tapping another pane moves the pick, and re-tapping the picked pane clears it', () => {
        const screen = mount(playerWearing([RING()]));
        fireEvent.press(screen.getByTestId('dock-slot-relic-0'));
        fireEvent.press(screen.getByTestId('dock-slot-relic-2'));
        expect(picked(screen)).toEqual(['relic-2']);
        fireEvent.press(screen.getByTestId('dock-slot-relic-2'));
        expect(picked(screen)).toEqual([]);
    });

    it('a long press on a filled pane opens its piece; on an empty one it opens none', () => {
        const onDetail = jest.fn();
        const screen = mount(playerWearing([RING()]), onDetail);
        fireEvent(screen.getByTestId('dock-slot-relic-0'), 'longPress');
        fireEvent(screen.getByTestId('dock-slot-relic-1'), 'longPress');
        expect(onDetail.mock.calls).toEqual([['relic-disarming-plea']]);
    });
});

describe('a preview', () => {
    const RUBY = relic('relic-ruby-signet');
    /** Ruby Signet and Bloodward Mail worn, with the ring open in the Ruby's place. */
    const player = playerWearing([gear('Bloodward Mail'), RUBY]);
    const preview = {
        player: { ...player, equipment: { ...player.equipment, relics: [RING(), null, null] } } as Character,
        row: 'relic-0' as const,
    };
    const hidden = { includeHiddenElements: true };
    const window = (previewing: boolean) => (
        <SatchelWindow vm={selectSatchelWindow(player, previewing ? preview : null)} selectedRow={null} onSelectRow={() => {}} />
    );

    afterEach(() => {
        delete (globalThis as { __AXM_JUICE_INSTANT__?: unknown }).__AXM_JUICE_INSTANT__;
    });

    it('stands the piece in its pane, darkens a pane that stops counting, and counts as it would be', () => {
        const vm = selectSatchelWindow(player, preview);
        const byId = Object.fromEntries(vm.panes.map((p) => [p.id, p]));
        expect(byId['relic-0'].item?.id).toBe('relic-disarming-plea');
        expect(byId.armor).toMatchObject({ light: 'dark', glass: HUE.glassDark });
        expect(vm.sets.map((s) => `${s.name} ${s.count}`)).toEqual(['Merciful 1 of 5', 'Blood Price 0 of 5']);
        expect(selectSatchelWindow(player).sets.map((s) => `${s.name} ${s.count}`)).toEqual(['Blood Price 2 of 5']);
    });

    it('outlines the open pane and no other', () => {
        const screen = render(withAllProviders(window(true)).tree);
        expect(screen.getByTestId('pane-outline-relic-0', hidden)).toBeTruthy();
        expect(screen.queryByTestId('pane-outline-relic-1', hidden)).toBeNull();
    });

    function change() {
        let show: (on: boolean) => void = () => {};
        function Switch() {
            const [on, setOn] = useState(false);
            show = setOn;
            return window(on);
        }
        const screen = render(withAllProviders(<Switch />).tree);
        expect(screen.queryByTestId(/^pane-leaving-/, hidden)).toBeNull();
        act(() => show(true));
        return screen;
    }

    it('cross-fades only the panes that change, then drops the old face', () => {
        jest.useFakeTimers();
        const screen = change();
        const leaving = screen.getAllByTestId(/^pane-leaving-/, hidden).map((n) => n.props.testID);
        expect(leaving).toEqual(['pane-leaving-relic-0', 'pane-leaving-armor']);
        act(() => { jest.advanceTimersByTime(1000); });
        expect(screen.queryByTestId(/^pane-leaving-/, hidden)).toBeNull();
        jest.useRealTimers();
    });

    it('changes at once when motion is off', () => {
        (globalThis as { __AXM_JUICE_INSTANT__?: unknown }).__AXM_JUICE_INSTANT__ = true;
        expect(change().queryByTestId(/^pane-leaving-/, hidden)).toBeNull();
    });
});
