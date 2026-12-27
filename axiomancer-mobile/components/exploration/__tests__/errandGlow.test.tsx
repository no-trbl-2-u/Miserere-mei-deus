/**
 * The errand's eye glows when the player waits: 12 seconds
 * with no tap on a place, restarted by a tap, another screen or the app
 * leaving, never by a drag, and steady with reduced motion.
 */

import React from 'react';
import { AppState, StyleSheet, type AppStateStatus } from 'react-native';
import { act, fireEvent, render, renderHook } from '@testing-library/react-native';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import type { PanGesture } from 'react-native-gesture-handler';

let mockNavigated: (() => void) | null = null;
const mockPush = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: mockPush, back: jest.fn(), canGoBack: () => false }),
    onNavigation: (listener: () => void) => {
        mockNavigated = listener;
        return () => { mockNavigated = null; };
    },
}));

import { BREAKWATER_CHAPTER_QUESTLINE_ID, createStartingWorld, giveQuestStep, type GameState } from '@mechanics';
import ExplorationScreen from '@/app/(tabs)/exploration';
import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore } from '@/state/store';
import { settingsStore } from '@/state/settings';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { rayPath, AURA_SIZE } from '../EyeAura';
import { EYE_WAIT_MS, useErrandGlow } from '../useErrandGlow';

let appChanged: ((s: AppStateStatus) => void)[] = [];

beforeEach(() => {
    jest.useFakeTimers();
    appChanged = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
        appChanged.push(listener as (s: AppStateStatus) => void);
        return { remove: () => { appChanged = appChanged.filter((l) => l !== listener); } } as never;
    });
    settingsStore.set({ reducedMotion: 'off' });
});

afterEach(() => {
    settingsStore.set({ reducedMotion: 'system' });
    jest.useRealTimers();
    jest.clearAllMocks();
    jest.restoreAllMocks();
});

const wait = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });

function mountMap() {
    const w = createStartingWorld('breakwater');
    const map = { ...w.currentMap, pendingArrival: null, consumedNodes: [...w.currentMap.consumedNodes, 'bw-w1'] };
    const store = createAppStore({ adapter: createMemoryAdapter(), overrides: { world: { ...w, currentMap: map } } });
    const given = giveQuestStep(store.getState() as unknown as GameState, BREAKWATER_CHAPTER_QUESTLINE_ID, 1);
    store.setState({ quests: given.quests } as never);
    return render(
        <CombatModeProvider>
            <GameStoreProvider store={store}><ExplorationScreen /></GameStoreProvider>
        </CombatModeProvider>,
    );
}
const glows = (t: ReturnType<typeof render>) => t.queryByTestId('errand-eye-aura') !== null;

describe('A6: the aura on the map', () => {
    it('shows after 12 seconds and not before', () => {
        expect(EYE_WAIT_MS).toBe(12_000);
        const t = mountMap();
        wait(EYE_WAIT_MS - 1);
        expect(glows(t)).toBe(false);
        wait(1);
        expect(glows(t)).toBe(true);
    });

    it('a tap on a place starts the wait again', () => {
        const t = mountMap();
        wait(EYE_WAIT_MS - 100);
        act(() => { fireEvent.press(t.getByTestId('node-bw-t4')); });
        wait(EYE_WAIT_MS - 1);
        expect(glows(t)).toBe(false);
        wait(1);
        expect(glows(t)).toBe(true);
        act(() => { fireEvent.press(t.getByTestId('node-bw-t4')); });
        expect(glows(t)).toBe(false);
    });

    it('a drag of the map does not', () => {
        const t = mountMap();
        fireEvent(t.getByTestId('map-canvas-wrapper'), 'layout', { nativeEvent: { layout: { width: 340, height: 600 } } });
        wait(EYE_WAIT_MS - 100);
        act(() => {
            fireGestureHandler<PanGesture>(getByGestureTestId('map-pan') as PanGesture, [
                { translationX: 0, translationY: 0 }, { translationX: -60, translationY: -20 },
            ]);
        });
        wait(100);
        expect(glows(t)).toBe(true);
    });

    it('is put out by the touch that lights the lamps, and stays out while they burn', () => {
        const t = mountMap();
        wait(EYE_WAIT_MS);
        act(() => { fireEvent.press(t.getByTestId('errand-eye')); });
        expect(glows(t)).toBe(false);
        wait(EYE_WAIT_MS * 3);
        expect(t.getByTestId('way-lamps')).toBeTruthy();
        expect(glows(t)).toBe(false);
        act(() => { fireEvent.press(t.getByTestId('errand-eye')); });
        wait(EYE_WAIT_MS - 1);
        expect(glows(t)).toBe(false);
        wait(1);
        expect(glows(t)).toBe(true);
    });

    it('is one steady gold ring with reduced motion', () => {
        settingsStore.set({ reducedMotion: 'on' });
        const t = mountMap();
        wait(EYE_WAIT_MS);
        expect(glows(t)).toBe(false);
        const ring = StyleSheet.flatten(t.getByTestId('errand-eye-ring').props.style) as { borderWidth: number };
        expect(ring.borderWidth).toBeGreaterThan(0);
    });
});

describe('useErrandGlow', () => {
    it.each([
        ['another screen opening or closing', () => mockNavigated?.()],
        ['the app leaving or returning', () => appChanged.forEach((l) => l('background'))],
    ])('%s ends the glow and starts the wait again', (_name, happen) => {
        const { result } = renderHook(() => useErrandGlow(true));
        wait(EYE_WAIT_MS);
        expect(result.current.glowing).toBe(true);
        act(() => { happen(); });
        expect(result.current.glowing).toBe(false);
        wait(EYE_WAIT_MS - 1);
        expect(result.current.glowing).toBe(false);
        wait(1);
        expect(result.current.glowing).toBe(true);
    });

    it('never glows with no eye to glow, and listens to nothing then', () => {
        const { result, rerender } = renderHook((p: { on: boolean }) => useErrandGlow(p.on), { initialProps: { on: false } });
        wait(EYE_WAIT_MS * 2);
        expect(result.current.glowing).toBe(false);
        expect(mockNavigated).toBeNull();
        rerender({ on: true });
        expect(mockNavigated).not.toBeNull();
        wait(EYE_WAIT_MS);
        expect(result.current.glowing).toBe(true);
        rerender({ on: false });
        expect(result.current.glowing).toBe(false);
        expect(mockNavigated).toBeNull();
        expect(appChanged).toHaveLength(0);
    });
});

it('the rays stay inside the aura', () => {
    const numbers = rayPath().match(/-?\d+\.\d+/g)!.map(Number);
    expect(Math.min(...numbers)).toBeGreaterThan(0);
    expect(Math.max(...numbers)).toBeLessThan(AURA_SIZE);
});
