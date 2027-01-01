/**
 * Self shows the character's whole name at the arch's foot ("The Chosen", not
 * "The Ch..."), at 360, 390 and 430 wide: one line, its font stepped down only
 * until the name fits, and a second line for a name too long for that.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';

import CharacterScreen from '@/app/(tabs)/character';
import { createMemorySlotStore } from '@/state/persistence/memorySlotStore';
import { createAppStore } from '@/state/store';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => ({}),
}));

const layout = (width: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height: 28 } } });

/** The room for the name in the arch at each width: the arch less 14 a side. */
const ROOM = { 360: 276, 390: 292, 430: 292 } as const;

/** Mount Self, give the name its measured widths, read what it draws. */
function drawnName(name: string, natural: number, room: number) {
    const slots = createMemorySlotStore({ activeSlot: 1 });
    const store = createAppStore({ adapter: slots });
    store.setState({ player: { ...store.getState().player, name } });
    const view = render(withAllProviders(<CharacterScreen />, { store, slots }).tree);
    act(() => {
        fireEvent(screen.getByTestId('self-character-name-probe', { includeHiddenElements: true }), 'layout', layout(natural));
        fireEvent(screen.getByTestId('self-character-name'), 'layout', layout(room));
    });
    const drawn = screen.getByTestId('self-character-name');
    const out = { text: drawn.props.children, lines: drawn.props.numberOfLines, size: StyleSheet.flatten(drawn.props.style).fontSize as number };
    view.unmount();
    return out;
}

describe('Self name', () => {
    it('is whole and at its full size at every phone width', () => {
        for (const room of Object.values(ROOM)) {
            // "The Chosen" at 31 points in Grenze Gotisch is about 132 wide.
            expect(drawnName('The Chosen', 132, room)).toMatchObject({ text: 'The Chosen', size: 31 });
        }
    });

    it('steps a longer name down to fit, and lets one longer still take a second line', () => {
        const long = drawnName('Grief-for-No-One the Elder', 400, ROOM[360]);
        expect(long.text).toBe('Grief-for-No-One the Elder');
        expect(long.size).toBeLessThan(31);
        expect(400 * (long.size / 31)).toBeLessThanOrEqual(ROOM[360]);
        const longest = drawnName('A name that goes on and on past any arch', 900, ROOM[360]);
        expect(longest.size).toBe(15);
        expect(longest.lines).toBe(2);
    });
});
