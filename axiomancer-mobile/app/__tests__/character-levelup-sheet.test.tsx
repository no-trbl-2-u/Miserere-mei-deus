/**
 * The level-up sheet on the Character page.
 *
 * The sheet stands beside the page, not inside the page's scroll view, so it
 * covers the whole page however short the page behind it is. COMMIT then
 * allocates exactly what was shown.
 */

import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';

import CharacterScreen from '@/app/(tabs)/character';
import { createMemorySlotStore } from '@/state/persistence/memorySlotStore';
import { createAppStore } from '@/state/store';
import { withAllProviders } from '@/test-utils/withAllProviders';

/** A node of the rendered tree. */
type TestNode = ReturnType<typeof screen.getByTestId>;

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => ({}),
}));

function mountWithPoints(points: number) {
    const slots = createMemorySlotStore({ activeSlot: 1 });
    const store = createAppStore({ adapter: slots });
    store.setState({ player: { ...store.getState().player, level: 2, availableStatPoints: points } });
    render(withAllProviders(<CharacterScreen />, { store, slots }).tree);
    return store;
}

function ancestors(node: TestNode): TestNode[] {
    const out: TestNode[] = [];
    for (let p = node.parent; p; p = p.parent) out.push(p);
    return out;
}

describe('Character: the level-up sheet covers the whole page (A9)', () => {
    it('opens outside the page scroll view, pinned to every edge of the page', () => {
        mountWithPoints(1);
        fireEvent.press(screen.getByTestId('ascend-strip'));
        const sheet = screen.getByTestId('levelup-modal');
        expect(ancestors(sheet).some((n) => n.type === ScrollView)).toBe(false);
        // Its host is the page itself, the same box the scroll view fills.
        const page = screen.getByTestId('self-page');
        expect(ancestors(sheet)).toContain(page);
        const scroll = screen.UNSAFE_getByType(ScrollView);
        expect(ancestors(scroll)).toContain(page);
        expect(StyleSheet.flatten(sheet.props.style)).toMatchObject({
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        });
        expect(StyleSheet.flatten(page.props.style)).toMatchObject({ flex: 1 });
    });
});

describe('Character: COMMIT allocates what the sheet showed (A8)', () => {
    it('stays dark until the point is spent, then raises the stat shown and closes', () => {
        const store = mountWithPoints(1);
        const bodyBefore = store.getState().player.baseStats.body;
        fireEvent.press(screen.getByTestId('ascend-strip'));
        const commit = () => screen.getByTestId('levelup-modal-commit');
        expect(commit().props.accessibilityState?.disabled).toBe(true);
        fireEvent.press(commit());
        expect(store.getState().player.availableStatPoints).toBe(1);

        fireEvent.press(screen.getByTestId('levelup-modal-inc-body'));
        const row = within(screen.getByTestId('levelup-modal-row-body'));
        expect(row.queryByText(String(bodyBefore + 1))).not.toBeNull();
        expect(row.queryByText(`from ${bodyBefore}`)).not.toBeNull();
        act(() => { fireEvent.press(commit()); });
        expect(store.getState().player.baseStats.body).toBe(bodyBefore + 1);
        expect(store.getState().player.availableStatPoints).toBe(0);
        expect(screen.queryByTestId('levelup-modal')).toBeNull();
    });

    it('keep deliberating after a spend asks first, and stepping back spends nothing', () => {
        const store = mountWithPoints(1);
        const before = store.getState().player.baseStats;
        fireEvent.press(screen.getByTestId('ascend-strip'));
        fireEvent.press(screen.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(screen.getByTestId('levelup-modal-deliberate'));
        expect(screen.queryByTestId('levelup-modal-discard')).not.toBeNull();
        fireEvent.press(screen.getByTestId('levelup-modal-discard-confirm'));
        expect(screen.queryByTestId('levelup-modal')).toBeNull();
        expect(store.getState().player.baseStats).toEqual(before);
        expect(store.getState().player.availableStatPoints).toBe(1);
    });
});
