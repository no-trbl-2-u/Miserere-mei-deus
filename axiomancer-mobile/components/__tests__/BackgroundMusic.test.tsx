/**
 * BackgroundMusic: the theme loops under exploration, the combat track under a
 * fight or a hazard. The audio seam is mocked; each player records its calls.
 *
 * The web first-gesture start lives in `BackgroundMusic.web.test.tsx` (jsdom).
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render } from '@testing-library/react-native';
import React from 'react';
import { AppState, type AppStateStatus } from 'react-native';

interface MockPlayer { source: unknown; play: jest.Mock; pause: jest.Mock; setVolume: jest.Mock; release: jest.Mock; isPlaying: jest.Mock }
const mockPlayers: MockPlayer[] = [];
// Jest stubs every asset with the same value; name the two tracks apart.
jest.mock('@/assets/audio/miserere-theme.mp3', () => 101);
jest.mock('@/assets/audio/combat-track.mp3', () => 202);
jest.mock('@/lib/platform/audio', () => ({
    configureGameAudio: jest.fn(),
    createLoopingPlayer: jest.fn((source: unknown) => {
        const player = { source, play: jest.fn(), pause: jest.fn(), setVolume: jest.fn(), release: jest.fn(), isPlaying: jest.fn(() => true) };
        mockPlayers.push(player);
        return player;
    }),
}));

import { BackgroundMusic } from '@/components/BackgroundMusic';
import { configureGameAudio, createLoopingPlayer } from '@/lib/platform/audio';
import { useCombatMode, type CombatModeApi } from '@/state/combat-mode';
import { createSettingsStore } from '@/state/settings';
import { withAllProviders } from '@/test-utils/withAllProviders';

const NO_STORAGE = {
    getItem: async () => null,
    setItem: async () => undefined,
    removeItem: async () => undefined,
};

const FOE = { enemies: [{ id: 'x' }] } as never;

function mount(initialVolume = 70) {
    const settings = createSettingsStore({ storage: NO_STORAGE, initial: { musicVolume: initialVolume } });
    const { store, tree } = withAllProviders(<BackgroundMusic />, { settings });
    const rendered = render(tree);
    return { store, settings, rendered, tree };
}

/** The first player created is the theme's in every test that mounts outside a fight. */
const player = () => mockPlayers[0]!;
const combat = () => mockPlayers[1]!;
const volumeOf = (p: MockPlayer) => p.setVolume.mock.calls.at(-1)?.[0] as number;
const lastVolume = () => volumeOf(player());
/** Whether a player was last told to play, not to pause. */
const sounding = (p: MockPlayer) =>
    Math.max(0, ...p.play.mock.invocationCallOrder) > Math.max(0, ...p.pause.mock.invocationCallOrder);
const advance = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });

beforeEach(() => {
    jest.useFakeTimers();
    mockPlayers.length = 0;
    (createLoopingPlayer as jest.Mock).mockClear();
    (configureGameAudio as jest.Mock).mockClear();
});

afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
});

describe('BackgroundMusic', () => {
    it('starts on mount and fades in to musicVolume / 100', () => {
        mount(70);
        expect(createLoopingPlayer).toHaveBeenCalledTimes(1);
        expect(player().play).toHaveBeenCalledTimes(1);
        expect(lastVolume()).toBeLessThan(0.7);

        advance(2000);
        expect(lastVolume()).toBeCloseTo(0.7, 5);
        expect(player().pause).not.toHaveBeenCalled();
    });

    it('stays silent and unstarted at volume 0', () => {
        mount(0);
        advance(3000);
        expect(mockPlayers.every((p) => p.play.mock.calls.length === 0)).toBe(true);
    });

    it('swaps to the combat track for a fight and back to the theme after it, never both at once', () => {
        const { store } = mount(70);
        advance(2000);
        expect(player().source).toBe(101);

        act(() => { store.setState({ currentEncounter: FOE }); });
        advance(250);
        expect(lastVolume()).toBeLessThan(0.7);
        expect(player().pause).not.toHaveBeenCalled();
        expect(mockPlayers).toHaveLength(1);
        advance(300);
        expect(lastVolume()).toBe(0);
        expect(player().pause).toHaveBeenCalledTimes(1);
        expect(mockPlayers).toHaveLength(2);
        expect(combat().source).toBe(202);
        expect(sounding(combat())).toBe(true);
        expect(sounding(player())).toBe(false);
        advance(2000);
        expect(volumeOf(combat())).toBeCloseTo(0.7, 5);

        player().play.mockClear();
        act(() => { store.setState({ currentEncounter: undefined } as never); });
        expect(player().play).not.toHaveBeenCalled();
        advance(600);
        expect(combat().pause).toHaveBeenCalledTimes(1);
        expect(player().play).toHaveBeenCalledTimes(1);
        expect(sounding(combat())).toBe(false);
        advance(2000);
        expect(lastVolume()).toBeCloseTo(0.7, 5);

        // A second fight reuses both players: resuming never reloads a track.
        act(() => { store.setState({ currentEncounter: FOE }); });
        advance(600);
        expect(sounding(combat())).toBe(true);
        expect(createLoopingPlayer).toHaveBeenCalledTimes(2);
    });

    it('keeps the theme when a fight ends before it has finished fading out', () => {
        const { store } = mount(70);
        advance(2000);
        act(() => { store.setState({ currentEncounter: FOE }); });
        advance(200);
        act(() => { store.setState({ currentEncounter: undefined } as never); });
        advance(2100);
        expect(lastVolume()).toBeCloseTo(0.7, 5);
        expect(player().pause).not.toHaveBeenCalled();
        expect(createLoopingPlayer).toHaveBeenCalledTimes(1);
    });

    it('plays the combat track for a hazard and returns to the theme after it', () => {
        const { store } = mount(70);
        advance(2000);
        act(() => { store.setState({ hazard: { session: {} } } as never); });
        advance(2600);
        expect(combat().source).toBe(202);
        expect(sounding(combat())).toBe(true);
        expect(sounding(player())).toBe(false);

        act(() => { store.setState({ hazard: undefined } as never); });
        advance(2600);
        expect(sounding(player())).toBe(true);
        expect(sounding(combat())).toBe(false);
    });

    it('leaves the combat track running between a hazard and a fight, without a restart', () => {
        const { store } = mount(70);
        advance(2000);
        act(() => { store.setState({ hazard: { session: {} } } as never); });
        advance(2600);

        act(() => { store.setState({ currentEncounter: FOE }); });
        advance(600);
        act(() => { store.setState({ hazard: undefined } as never); });
        advance(600);
        act(() => { store.setState({ hazard: { session: {} }, currentEncounter: undefined } as never); });
        advance(600);

        expect(createLoopingPlayer).toHaveBeenCalledTimes(2);
        expect(combat().play).toHaveBeenCalledTimes(1);
        expect(combat().pause).not.toHaveBeenCalled();
        expect(volumeOf(combat())).toBeCloseTo(0.7, 5);
    });

    it('applies a volume change at once, without a restart', () => {
        const { settings } = mount(70);
        advance(2000);

        act(() => { settings.set({ musicVolume: 30 }); });
        expect(lastVolume()).toBeCloseTo(0.3, 5);
        expect(player().play).toHaveBeenCalledTimes(1);
        expect(createLoopingPlayer).toHaveBeenCalledTimes(1);
    });

    it('fades out and pauses when the volume is set to 0', () => {
        const { settings } = mount(70);
        advance(2000);
        act(() => { settings.set({ musicVolume: 0 }); });
        advance(600);
        expect(player().pause).toHaveBeenCalledTimes(1);
    });

    it('does not reload or restart when unrelated state changes (route changes, events, cutscenes)', () => {
        const { store } = mount(70);
        advance(2000);
        const calls = player().play.mock.calls.length;

        act(() => { store.setState({ _devSkipSeq: 1 } as never); });
        act(() => { store.setState({ _devSkipSeq: 2 } as never); });
        advance(1000);

        expect(createLoopingPlayer).toHaveBeenCalledTimes(1);
        expect(player().play.mock.calls.length).toBe(calls);
        expect(player().pause).not.toHaveBeenCalled();
        expect(player().release).not.toHaveBeenCalled();
    });

    it('pauses while the app is in the background and fades back in on return', () => {
        let listener: ((s: AppStateStatus) => void) | null = null;
        jest.spyOn(AppState, 'addEventListener').mockImplementation(((_e: string, cb: never) => {
            listener = cb as unknown as (s: AppStateStatus) => void;
            return { remove: jest.fn() } as never;
        }) as never);

        mount(70);
        advance(2000);

        act(() => { listener?.('background'); });
        advance(600);
        expect(player().pause).toHaveBeenCalledTimes(1);

        act(() => { listener?.('active'); });
        advance(2100);
        expect(lastVolume()).toBeCloseTo(0.7, 5);
        expect(player().play).toHaveBeenCalledTimes(2);
    });

    it('keeps the combat track through the summary and returns to the theme when the fight screen flag drops, without a reload', () => {
        let mode: CombatModeApi | null = null;
        const Probe = () => {
            mode = useCombatMode();
            return null;
        };
        const settings = createSettingsStore({ storage: NO_STORAGE, initial: { musicVolume: 70 } });
        const { store, tree } = withAllProviders(
            <>
                <BackgroundMusic />
                <Probe />
            </>,
            { settings },
        );
        render(tree);
        advance(2000);

        // The fight is staged and the fight screen opens.
        act(() => { store.setState({ currentEncounter: FOE }); });
        act(() => { mode!.enterCombat(); });
        advance(2600);
        expect(player().pause).toHaveBeenCalledTimes(1);

        // The outcome is written: the engine clears the staged fight, the screen is still up.
        player().play.mockClear();
        act(() => { store.setState({ currentEncounter: undefined } as never); });
        advance(3000);
        expect(player().play).not.toHaveBeenCalled();
        expect(sounding(combat())).toBe(true);
        expect((globalThis as { __AXM_MUSIC__?: unknown }).__AXM_MUSIC__).toEqual({ context: 'combat', playing: true });

        // The player leaves the screen: the theme's own player plays on, no seek, no reload.
        act(() => { mode!.exitCombat(); });
        advance(600);
        expect(combat().pause).toHaveBeenCalledTimes(1);
        expect(player().play).toHaveBeenCalledTimes(1);
        expect(player()).not.toHaveProperty('seekTo');
        advance(2100);
        expect(lastVolume()).toBeCloseTo(0.7, 5);
        expect(createLoopingPlayer).toHaveBeenCalledTimes(2);
        expect((globalThis as { __AXM_MUSIC__?: unknown }).__AXM_MUSIC__).toEqual({
            context: 'exploration',
            playing: true,
        });
    });

    it('starts the theme again when the native player was stopped behind its back', () => {
        let listener: ((s: AppStateStatus) => void) | null = null;
        jest.spyOn(AppState, 'addEventListener').mockImplementation(((_e: string, cb: never) => {
            listener = cb as unknown as (s: AppStateStatus) => void;
            return { remove: jest.fn() } as never;
        }) as never);

        mount(70);
        advance(2100);
        expect(player().play).toHaveBeenCalledTimes(1);

        // An Android focus loss pauses the player; nothing told the director.
        player().isPlaying.mockReturnValue(false);
        act(() => { listener?.('active'); });
        expect(player().play).toHaveBeenCalledTimes(2);

        // A player that is still playing is left alone.
        player().isPlaying.mockReturnValue(true);
        act(() => { listener?.('active'); });
        expect(player().play).toHaveBeenCalledTimes(2);
    });

    it('sets the audio mode once at start', () => {
        mount(70);
        expect(configureGameAudio).toHaveBeenCalledTimes(1);
    });

    it('releases every player on unmount', () => {
        const { store, rendered } = mount(70);
        advance(100);
        act(() => { store.setState({ currentEncounter: FOE }); });
        advance(600);
        rendered.unmount();
        expect(player().release).toHaveBeenCalledTimes(1);
        expect(combat().release).toHaveBeenCalledTimes(1);
    });
});
