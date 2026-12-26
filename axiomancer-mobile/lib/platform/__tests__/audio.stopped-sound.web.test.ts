/**
 * @jest-environment jsdom
 */

/**
 * A sound stopped before it starts is not a crash (339 A14).
 *
 * A browser rejects the promise of a `play()` that a `pause()` overtakes, and
 * `expo-audio` drops that promise, so it used to reach the unhandled-rejection
 * handler and file a crash report. Jest fails a test on an unhandled rejection,
 * so the first case is its own watch; the others read what the seam does with a
 * rejection it was handed.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { Platform } from 'react-native';

let mockStarted: unknown;
const mockMedia = () => ({ play: () => mockStarted });
jest.mock('expo-audio', () => ({
    createAudioPlayer: () => {
        const media = mockMedia();
        // The web player's own play: it starts the element and drops the promise.
        return { volume: 1, loop: false, media, play() { media.play(); }, pause: () => undefined, seekTo: () => Promise.resolve(), remove: () => undefined };
    },
    setAudioModeAsync: () => Promise.resolve(),
}));

Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { createLoopingPlayer } = require('@/lib/platform/audio') as typeof import('@/lib/platform/audio');

const named = (name: string, message: string) => Object.assign(new Error(message), { name });

/** What the seam does with a `play()` that rejects with `err`: `null` for nothing, else what it throws on. */
function answerTo(err: unknown): unknown {
    let onRejected: ((e: unknown) => unknown) | undefined;
    mockStarted = { catch: (cb: (e: unknown) => unknown) => { onRejected = cb; return Promise.resolve(); } };
    createLoopingPlayer(1).play();
    if (!onRejected) throw new Error('the promise was dropped');
    try {
        onRejected(err);
        return null;
    } catch (thrown) {
        return thrown;
    }
}

describe('a sound in a browser', () => {
    it('stopped before it starts, leaves no unhandled rejection', async () => {
        mockStarted = Promise.reject(named('AbortError', 'The play() request was interrupted by a call to pause().'));
        createLoopingPlayer(1).play();
        await new Promise((r) => setTimeout(r, 20));
        expect(answerTo(named('AbortError', 'The operation was aborted.'))).toBeNull();
    });

    it.each([
        ['NotAllowedError', 'play() failed because the user did not interact with the document first.'],
        ['NotSupportedError', 'The element has no supported sources.'],
    ])('that fails with %s goes on to be reported', (name, message) => {
        const err = named(name, message);
        expect(answerTo(err)).toBe(err);
    });

    it('plays where play() answers nothing', () => {
        mockStarted = undefined;
        expect(() => createLoopingPlayer(1).play()).not.toThrow();
    });
});

describe('the installed expo-audio', () => {
    it('plays its web sounds through `media`, where the seam answers them', () => {
        const g = globalThis as unknown as { expo?: unknown };
        const before = g.expo;
        g.expo = { ...(before as object), SharedObject: class { emit() { /* no listeners */ } } };
        try {
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            const { AudioPlayerWeb } = require('expo-audio/build/AudioModule.web') as {
                AudioPlayerWeb: new (source: unknown) => { media: HTMLAudioElement; play(): void };
            };
            const player = new AudioPlayerWeb({ uri: 'theme.mp3' });
            const play = jest.fn(() => Promise.resolve());
            player.media.play = play;
            player.play();
            expect(play).toHaveBeenCalledTimes(1);
        } finally {
            g.expo = before;
        }
    });
});
