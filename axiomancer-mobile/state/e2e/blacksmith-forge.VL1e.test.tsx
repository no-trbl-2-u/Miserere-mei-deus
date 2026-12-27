/**
 * Hermetic e2e — the Blacksmith's work screen (168.5, VL1e).
 *
 * The forge opens straight onto the work screen (no intro step): the bench
 * with all four dice open, six faces each. A tap on a dark face hones that
 * die; a die with no dark face to spare lies flat, says so aloud, and a tap on
 * it does nothing.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';

import BlacksmithScreen from '@/app/blacksmith/index';
import { beginBlacksmithAction } from '@/state/blacksmith/store-actions';
import { imageCount, unnamedImages } from '@/test-utils/unnamedImages';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

// The screen pops the route when its slice empties, so the router is stubbed.
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({
        replace: jest.fn(),
        push: jest.fn(),
        back: jest.fn(),
        canGoBack: () => true,
    }),
}));

function anvil(currency = 100): AppStore {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const { player } = store.getState();
    store.setState({ player: { ...player, currency } } as never);
    expect(beginBlacksmithAction(store, { seed: 7 })).toBe(true);
    return store;
}

function renderAnvil(store: AppStore) {
    return render(
        <GameStoreProvider store={store}>
            <BlacksmithScreen />
        </GameStoreProvider>,
    );
}

const DICE = ['heart', 'body', 'mind', 'wild'];

/** Each face of a die by what it says it is, in the places they lie. */
function faceKinds(r: ReturnType<typeof renderAnvil>, color: string): string[] {
    return [0, 1, 2, 3, 4, 5].map((i) => {
        const label = String(r.getByTestId(`blacksmith-die-${color}-face-${i}`).props.accessibilityLabel);
        return /face \d of 6, (BOON|MANA|MISS)/.exec(label)![1]!;
    });
}

describe('blacksmith work screen (VL1e)', () => {
    it('hides the smith from the reader: his line is the words', () => {
        const r = renderAnvil(anvil());
        expect(imageCount(r.UNSAFE_root)).toBeGreaterThan(0);
        expect(unnamedImages(r.UNSAFE_root)).toEqual([]);
    });

    it('opens straight onto the work screen with no intro step', () => {
        const store = anvil();
        expect(store.getState().blacksmith.session?.phase).toBe('forging');

        const r = renderAnvil(store);

        expect(r.getByTestId('blacksmith-forging')).toBeTruthy();
        expect(r.queryByTestId('blacksmith-intro')).toBeNull();
        expect(r.queryByTestId('blacksmith-begin')).toBeNull();
        expect(r.getByTestId('blacksmith-smith')).toBeTruthy();
        expect(r.getByTestId('blacksmith-trade-hone')).toBeTruthy();
        expect(r.getByTestId('blacksmith-trade-temper')).toBeTruthy();
        expect(r.getByTestId('blacksmith-bench')).toBeTruthy();
        expect(r.getByTestId('blacksmith-settle')).toBeTruthy();
        // No smith offers a variant today, so SWAP is not drawn.
        expect(r.queryByTestId('blacksmith-swap-swap:anything')).toBeNull();
    });

    it('lays all four dice open at once, and its tabs are the dice and the card', () => {
        const r = renderAnvil(anvil());

        for (const color of DICE) expect(r.getByTestId(`blacksmith-die-${color}`)).toBeTruthy();
        expect(faceKinds(r, 'heart')).toEqual(['BOON', 'MANA', 'MANA', 'MISS', 'MISS', 'MISS']);
        expect(r.getByTestId('blacksmith-tab-dice').props.accessibilityState).toMatchObject({ selected: true });
        // No smith stands here to sell iron, so there is no tab for it.
        expect(r.queryByTestId('blacksmith-tab-iron')).toBeNull();

        fireEvent.press(r.getByTestId('blacksmith-tab-card'));

        expect(r.queryByTestId('blacksmith-bench')).toBeNull();
        expect(r.getByTestId('blacksmith-offer-upgrade')).toBeTruthy();
        expect(r.getByTestId('blacksmith-tab-card').props.accessibilityState).toMatchObject({ selected: true });

        fireEvent.press(r.getByTestId('blacksmith-tab-dice'));
        expect(faceKinds(r, 'heart')).toEqual(['BOON', 'MANA', 'MANA', 'MISS', 'MISS', 'MISS']);
    });

    it('a hone adds a MANA face to the chosen die and charges its price', () => {
        const store = anvil(100);
        const r = renderAnvil(store);
        const before = store.getState().blacksmith.session!.rail.mind.manaFaces;

        const dark = faceKinds(r, 'mind').indexOf('MISS');
        fireEvent.press(r.getByTestId(`blacksmith-die-mind-face-${dark}`));

        // The bench stays open: no notice stands between one work and the next.
        expect(r.queryByTestId('blacksmith-card')).toBeNull();
        expect(r.getByTestId('blacksmith-forging')).toBeTruthy();
        expect(store.getState().blacksmith.session!.rail.mind.manaFaces).toBe(before + 1);
        expect(faceKinds(r, 'mind')[dark]).toBe('MANA');
        expect(within(r.getByLabelText('97 shillings')).getByTestId('blacksmith-budget')).toHaveTextContent('97');
    });

    it('a die with no MISS face to spare lies flat: disabled, reason said aloud, nothing happens', () => {
        const store = anvil(100);
        const s = store.getState().blacksmith.session!;
        store.setState({
            blacksmith: {
                session: { ...s, rail: { ...s.rail, heart: { ...s.rail.heart, specialFaces: 2, manaFaces: 3 } } },
            },
        } as never);

        const r = renderAnvil(store);

        expect(faceKinds(r, 'heart')).toEqual(['BOON', 'BOON', 'MANA', 'MANA', 'MANA', 'MISS']);
        for (let i = 0; i < 6; i += 1) {
            const face = r.getByTestId(`blacksmith-die-heart-face-${i}`);
            expect(face.props.accessibilityState).toMatchObject({ disabled: true });
            expect(r.queryByTestId(`blacksmith-die-heart-face-${i}-stands`)).toBeNull();
            fireEvent.press(face);
        }
        expect(r.getByTestId('blacksmith-die-heart-face-5').props.accessibilityLabel).toMatch(/MISS\. This one must stay\./);
        expect(r.getByTestId('blacksmith-die-heart-face-2').props.accessibilityLabel).toMatch(/capped at 2 BOON faces/);
        expect(store.getState().blacksmith.session!.phase).toBe('forging');
        expect(store.getState().blacksmith.session!.rail.heart.manaFaces).toBe(3);
        expect(store.getState().blacksmith.session!.work).toEqual([]);
    });
});
