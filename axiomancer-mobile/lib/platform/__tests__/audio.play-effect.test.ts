/**
 * `playEffect`: one short sound, once, at the saved effects volume, beside the
 * music. Each test asks for its own id, since a player is made once per id and
 * kept.
 */

import { beforeEach, describe, expect, it, jest } from '@jest/globals';

interface MockPlayer {
    source: number;
    loop: boolean;
    volume: number;
    playing: boolean;
    play: jest.Mock;
    pause: jest.Mock;
    seekTo: jest.Mock<() => Promise<void>>;
    remove: jest.Mock;
}
const mockPlayers: MockPlayer[] = [];
let mockFailsToLoad = false;
jest.mock('expo-audio', () => ({
    createAudioPlayer: (source: number) => {
        if (mockFailsToLoad) throw new Error('no such asset');
        const player: MockPlayer = {
            source,
            loop: false,
            volume: 1,
            playing: false,
            play: jest.fn(),
            pause: jest.fn(),
            seekTo: jest.fn(() => Promise.resolve()),
            remove: jest.fn(),
        };
        mockPlayers.push(player);
        return player;
    },
    setAudioModeAsync: () => Promise.resolve(),
}));

import { createLoopingPlayer, playEffect } from '@/lib/platform/audio';
import { SOUND_EFFECTS, type EffectId } from '@/state/presenters/sound.engine';
import { settingsStore } from '@/state/settings';

/** Register a file for one id, as the table will hold it. */
const register = (id: EffectId, asset: number) => jest.replaceProperty(SOUND_EFFECTS, id, asset);

beforeEach(() => {
    jest.restoreAllMocks();
    mockPlayers.length = 0;
    mockFailsToLoad = false;
    settingsStore.set({ sfxVolume: 80 });
});

describe('playEffect', () => {
    it('plays the sound once at the effects volume, without looping', () => {
        register('card', 11);
        playEffect('card');
        expect(mockPlayers).toHaveLength(1);
        expect(mockPlayers[0]).toMatchObject({ source: 11, volume: 0.8, loop: false });
        expect(mockPlayers[0]!.play).toHaveBeenCalledTimes(1);
    });

    it('reuses the one player, from the start, at the volume of the moment', () => {
        register('die', 12);
        playEffect('die');
        settingsStore.set({ sfxVolume: 25 });
        playEffect('die');
        expect(mockPlayers).toHaveLength(1);
        expect(mockPlayers[0]!.seekTo).toHaveBeenCalledWith(0);
        expect(mockPlayers[0]!.play).toHaveBeenCalledTimes(2);
        expect(mockPlayers[0]!.volume).toBe(0.25);
    });

    it('leaves the music playing', () => {
        register('hit', 13);
        const music = createLoopingPlayer(1);
        music.play();
        playEffect('hit');
        expect(mockPlayers).toHaveLength(2);
        expect(mockPlayers[0]!.pause).not.toHaveBeenCalled();
        expect(mockPlayers[0]!.remove).not.toHaveBeenCalled();
    });

    it('plays nothing at volume 0', () => {
        register('block', 14);
        settingsStore.set({ sfxVolume: 0 });
        playEffect('block');
        expect(mockPlayers).toHaveLength(0);
    });

    it('is silent for an id with no file, and for an unknown id', () => {
        jest.replaceProperty(SOUND_EFFECTS, 'card', null);
        playEffect('card');
        playEffect('drum' as EffectId);
        expect(mockPlayers).toHaveLength(0);
    });

    it('does not throw when the file will not load or play', () => {
        register('fall', 15);
        mockFailsToLoad = true;
        expect(() => playEffect('fall')).not.toThrow();
        mockFailsToLoad = false;
        playEffect('fall');
        mockPlayers[0]!.play.mockImplementation(() => {
            throw new Error('refused');
        });
        mockPlayers[0]!.seekTo.mockImplementation(() => Promise.reject(new Error('gone')));
        expect(() => playEffect('fall')).not.toThrow();
    });

    it('is watched by the test setup, so a suite can assert the id asked for', () => {
        jest.mocked(playEffect).mockClear();
        playEffect('reward');
        expect(playEffect).toHaveBeenCalledWith('reward');
    });
});
