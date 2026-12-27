/**
 * Self no longer carries the DEV TOOLS link (it moved to Settings), and its
 * three small stat arches are one width, from the page's own.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';

import CharacterScreen from '@/app/(tabs)/character';
import { altarpieceLayout } from '@/components/character/altarpiece';
import { createMemorySlotStore } from '@/state/persistence/memorySlotStore';
import { createAppStore } from '@/state/store';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => ({}),
}));

function mount() {
    const slots = createMemorySlotStore({ activeSlot: 1 });
    const store = createAppStore({ adapter: slots });
    render(withAllProviders(<CharacterScreen />, { store, slots }).tree);
}

describe('Self screen', () => {
    it('renders no dev tools link in a dev build', () => {
        mount();
        expect(screen.queryByTestId('settings-dev-tools-link')).toBeNull();
    });

    it.each([320, 360, 390, 430])('sizes HEART, BODY and MIND alike from a page %i wide', (width) => {
        mount();
        act(() => {
            fireEvent(screen.getByTestId('self-page'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width, height: 700 } } });
        });
        const expected = altarpieceLayout({ width, height: 700, insetTop: 0, hasEffects: false }).statWidth;
        expect(expected).toBeGreaterThan(70);
        for (const k of ['heart', 'body', 'mind']) {
            expect(StyleSheet.flatten(screen.getByTestId(`self-base-arch-${k}`).props.style).width).toBe(expected);
        }
    });
});
