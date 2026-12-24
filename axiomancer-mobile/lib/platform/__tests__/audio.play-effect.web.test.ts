/**
 * @jest-environment jsdom
 */

/**
 * `playEffect`, web: a browser blocks sound until the player touches the page,
 * so an effect asked for before the first tap is dropped.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { Platform } from 'react-native';

const mockPlay = jest.fn();
jest.mock('expo-audio', () => ({
    createAudioPlayer: () => ({ volume: 1, play: mockPlay, seekTo: () => Promise.resolve() }),
    setAudioModeAsync: () => Promise.resolve(),
}));

// Set before the module loads: it starts listening for the first tap on load.
Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { playEffect } = require('@/lib/platform/audio') as typeof import('@/lib/platform/audio');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { SOUND_EFFECTS } = require('@/state/presenters/sound.engine') as typeof import('@/state/presenters/sound.engine');

describe('playEffect, web autoplay', () => {
    it('plays nothing before the first tap, and nothing is queued for it', () => {
        jest.replaceProperty(SOUND_EFFECTS, 'card', 11);
        playEffect('card');
        expect(mockPlay).not.toHaveBeenCalled();

        document.dispatchEvent(new Event('pointerup'));
        expect(mockPlay).not.toHaveBeenCalled();

        playEffect('card');
        expect(mockPlay).toHaveBeenCalledTimes(1);
    });
});
