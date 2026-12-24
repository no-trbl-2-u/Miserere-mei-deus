/**
 * Hermetic component render test — Self tab, Afflictions and Blessings.
 *
 * The section, heading included, is drawn only while the character carries
 * an effect. See docs/testing.md for the full standard.
 */

import React from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { applyEffect, effectsLibrary } from '@mechanics';

import CharacterScreen from '@/app/(tabs)/character';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => ({}),
}));

afterEach(() => {
    jest.restoreAllMocks();
});

const HEADING = /AFFLICTIONS & BLESSINGS/;

describe('Self tab: Afflictions and Blessings', () => {
    it('is absent with no effect, appears with one, and leaves with the last', () => {
        const { tree, store } = withAllProviders(<CharacterScreen />);
        render(tree);
        expect(screen.queryByText(HEADING)).toBeNull();
        expect(screen.queryByLabelText(/active effects/i)).toBeNull();

        const effect = [...effectsLibrary.registry.values()][0];
        act(() => {
            const player = store.getState().player;
            store.setState({ player: { ...player, effects: applyEffect([], effect, 0).activeEffects } });
        });
        expect(screen.getByText(HEADING)).toBeTruthy();
        expect(screen.getByTestId(`self-effect-${effect.id}`, { includeHiddenElements: true })).toBeTruthy();

        act(() => {
            store.setState({ player: { ...store.getState().player, effects: [] } });
        });
        expect(screen.queryByText(HEADING)).toBeNull();
    });
});
