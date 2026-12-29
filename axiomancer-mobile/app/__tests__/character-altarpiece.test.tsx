/**
 * The Character screen as an altarpiece: what a screen reader hears, when the
 * Ascend bar shows and what it does, and what is gone from the old sheet.
 */

import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';
import { applyEffect, effectsLibrary } from '@mechanics';

import CharacterScreen from '@/app/(tabs)/character';
import { beadsLit } from '@/components/character/altarpiece';
import { createMemorySlotStore } from '@/state/persistence/memorySlotStore';
import { createAppStore, type AppStore } from '@/state/store';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => ({}),
}));

type Player = ReturnType<AppStore['getState']>['player'];

function mount(player: Partial<Player> = {}) {
    const slots = createMemorySlotStore({ activeSlot: 1 });
    const store = createAppStore({ adapter: slots });
    store.setState({ player: { ...store.getState().player, ...player } });
    render(withAllProviders(<CharacterScreen />, { store, slots }).tree);
    return store;
}

const HIDDEN = { includeHiddenElements: true } as const;

describe('what the altarpiece shows and says (A10, A12)', () => {
    it('says the name, the level and the experience, then VITAE, then each stat with its number', () => {
        const store = mount({ name: 'The Chosen', level: 2, experience: 89, experienceToNextLevel: 147, health: 150, maxHealth: 158 });
        const { heart, body, mind } = store.getState().player.baseStats;
        expect(screen.getByLabelText('Character name: The Chosen. Level 2. Experience: 89 of 147.')).toBeTruthy();
        expect(screen.getByLabelText('VITAE 150 of 158')).toBeTruthy();
        for (const [label, value] of [['HEART', heart], ['BODY', body], ['MIND', mind]] as const) {
            expect(screen.getByLabelText(`${label} ${value}`).props.accessibilityHint).toBe('tap to read description');
        }
    });

    it('prints the experience line and lights the beads by the same share', () => {
        mount({ level: 2, experience: 89, experienceToNextLevel: 147 });
        expect(screen.getByTestId('self-experience').props.children).toBe('PILGRIM · 89 / 147 XP TO LVL 3');
        const lit = new Set(screen.UNSAFE_getAllByProps({ testID: 'self-bead-lit' }).map((n) => `${n.props.cx},${n.props.cy}`));
        expect(lit.size).toBe(beadsLit(89, 147));
    });

    it('stands the pilgrim before the lighthouse on the Breakwater', () => {
        mount();
        expect(screen.getByTestId('self-painting', HIDDEN)).toBeTruthy();
    });

    it('drops the headings, the risen line and the dividers of the old sheet', () => {
        mount({ level: 2, availableStatPoints: 1 });
        for (const gone of [/POOLS/, /risen to level/, /AFFLICTIONS/, /FALLACIES/, /threshold crossed/]) {
            expect(screen.queryByText(gone)).toBeNull();
        }
    });

    it('keeps its layout when the tab is hidden and measures nothing', () => {
        mount();
        const pageBox = (width: number, height: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height } } });
        act(() => { fireEvent(screen.getByTestId('self-page'), 'layout', pageBox(390, 768)); });
        const shown = StyleSheet.flatten(screen.getByTestId('self-arch', HIDDEN).props.style);
        act(() => { fireEvent(screen.getByTestId('self-page'), 'layout', pageBox(0, 0)); });
        expect(StyleSheet.flatten(screen.getByTestId('self-arch', HIDDEN).props.style)).toEqual(shown);
    });

    it('shows a chip for each effect, with its turns and its stacks', () => {
        const effects = [...effectsLibrary.registry.values()].slice(0, 3);
        mount({ effects: effects.reduce((all, e) => applyEffect(all, e, 0).activeEffects, [] as Player['effects']) });
        for (const e of effects) expect(screen.getByTestId(`self-effect-${e.id}`)).toBeTruthy();
        expect(screen.getAllByText(/^(∞|\d+r) ×\d+$/)).toHaveLength(effects.length);
    });
});

describe('more effects than fit (A10)', () => {
    it('wrap in the column\'s width inside the scrolling page, so the page scrolls rather than cuts a chip', () => {
        const effects = [...effectsLibrary.registry.values()].slice(0, 12);
        expect(effects.length).toBeGreaterThan(6);
        mount({ effects: effects.reduce((all, e) => applyEffect(all, e, 0).activeEffects, [] as Player['effects']) });
        for (const e of effects) expect(screen.getByTestId(`self-effect-${e.id}`)).toBeTruthy();
        const chips = StyleSheet.flatten(screen.getByTestId('self-effects').props.style);
        expect(chips.flexWrap).toBe('wrap');
        expect(chips.maxWidth).toBeLessThanOrEqual(320);
        const scroll = screen.UNSAFE_getByType(ScrollView);
        expect(scroll.props.scrollEnabled).not.toBe(false);
        expect(scroll.findAll((n: { props: { testID?: string } }) => n.props.testID === 'self-effects').length).toBeGreaterThan(0);
    });
});

describe('Ascend (A13)', () => {
    it('is absent with no point waiting and no level ready', () => {
        mount({ level: 2, availableStatPoints: 0, experience: 0, experienceToNextLevel: 147 });
        expect(screen.queryByTestId('ascend-bar')).toBeNull();
    });

    it('with a point waiting, says how many and opens the sheet without taking a level', () => {
        const store = mount({ level: 2, availableStatPoints: 2, experience: 0, experienceToNextLevel: 147 });
        expect(screen.getByLabelText('Ascend: 2 points unspent')).toBeTruthy();
        fireEvent.press(screen.getByTestId('ascend-bar'));
        expect(screen.getByTestId('levelup-modal')).toBeTruthy();
        expect(store.getState().player).toMatchObject({ level: 2, availableStatPoints: 2 });
    });

    it('with a level ready, names it, takes it and opens the sheet with its point', () => {
        const slots = createMemorySlotStore({ activeSlot: 1 });
        const store = createAppStore({ adapter: slots });
        const before = store.getState().player;
        store.setState({ player: { ...before, availableStatPoints: 0, experience: before.experienceToNextLevel } });
        render(withAllProviders(<CharacterScreen />, { store, slots }).tree);
        expect(screen.getByLabelText(`Ascend: step into level ${before.level + 1}`)).toBeTruthy();
        act(() => { fireEvent.press(screen.getByTestId('ascend-bar')); });
        expect(store.getState().player.level).toBe(before.level + 1);
        expect(store.getState().player.availableStatPoints).toBeGreaterThan(0);
        expect(screen.getByTestId('levelup-modal')).toBeTruthy();
    });

    it('spends a waiting point before it takes another level', () => {
        const store = mount({ level: 2, availableStatPoints: 1, experience: 9999, experienceToNextLevel: 147 });
        expect(screen.getByLabelText('Ascend: 1 point unspent')).toBeTruthy();
        fireEvent.press(screen.getByTestId('ascend-bar'));
        expect(store.getState().player.level).toBe(2);
    });

    it('grows the sheet from where the small arches stand, scrolled or not', () => {
        mount({ level: 2, availableStatPoints: 1 });
        const pageBox = (width: number, height: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height } } });
        act(() => { fireEvent(screen.getByTestId('self-page'), 'layout', pageBox(390, 768)); });
        fireEvent.scroll(screen.UNSAFE_getByType(ScrollView), { nativeEvent: { contentOffset: { x: 0, y: 30 } } });
        fireEvent.press(screen.getByTestId('ascend-bar'));
        const modal = screen.UNSAFE_getAllByProps({ toLevel: 2 }).find((n) => n.props.growFrom)!;
        expect(modal.props.room).toEqual({ width: 390, height: 768 });
        expect(modal.props.growFrom).toHaveLength(3);
        const arch = StyleSheet.flatten(screen.getByTestId('self-base-arch-heart', HIDDEN).props.style);
        expect(modal.props.growFrom[0]).toMatchObject({ width: arch.width, height: arch.height });
        // The row's own place on the page, less the 30 points scrolled away.
        expect(modal.props.growFrom[0].y).toBeCloseTo(6 + 37 + 435 + 10 + 38 + 10 - 30);
    });
});
