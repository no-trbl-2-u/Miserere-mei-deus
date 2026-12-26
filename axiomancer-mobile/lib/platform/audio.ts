import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

import { effectAsset, effectVolume, type EffectId } from '@/state/presenters/sound.engine';
import { settingsStore } from '@/state/settings';

/**
 * The audio seam. Backed by `expo-audio` (the SDK 54 module; `expo-av`'s
 * audio is deprecated). Only this file imports it, so tests and the web build
 * see one stable surface, and `jest.setup.ts` mocks the package so no suite
 * loads the native module.
 *
 * Two surfaces. The background music gets a single looping track that can be
 * started, paused in place (the position is kept, so a later `play()` resumes
 * where it stopped), and set to a volume, with no seek and no reload on
 * purpose. A sound effect is one call, `playEffect`, that plays a short sound
 * once over whatever else is sounding.
 */
export interface LoopingPlayer {
    /** Start or resume from the current position. */
    play(): void;
    /** Stop in place; the position is kept. */
    pause(): void;
    /** 0 to 1, clamped. */
    setVolume(volume: number): void;
    /** What the native player reports now (false after an OS-side pause or focus loss). */
    isPlaying(): boolean;
    /** Free the native player. */
    release(): void;
}

/**
 * Looping game music: take lasting audio focus (not the transient request
 * `expo-audio` makes by default, which a permanent loss pauses for good),
 * play over the iOS silent switch, and stop when the app is backgrounded.
 * Best-effort: a refusal leaves the default mode.
 */
export function configureGameAudio(): void {
    try {
        void Promise.resolve(
            setAudioModeAsync({
                playsInSilentMode: true,
                interruptionMode: 'doNotMix',
                allowsRecording: false,
                shouldPlayInBackground: false,
                shouldRouteThroughEarpiece: false,
            }),
        ).catch(() => undefined);
    } catch {
        // web or a missing module: the default mode stands
    }
}

/** A bundled asset id, as `require('...mp3')` returns. */
export type AudioAsset = number;

/**
 * A player whose sound may be stopped before it starts.
 *
 * In a browser `play()` answers with a promise, and a `pause()` that comes
 * first rejects it with an `AbortError`. `expo-audio` drops that promise, so
 * the rejection reached the crash handler as if the game had failed. It is
 * answered here, on the player's own audio element, for that one error alone:
 * any other rejection goes on to be reported.
 */
function createPlayer(source: AudioAsset): AudioPlayer {
    const player = createAudioPlayer(source);
    const media = (player as unknown as { media?: Pick<HTMLMediaElement, 'play'> }).media;
    if (Platform.OS !== 'web' || typeof media?.play !== 'function') return player;
    const play = media.play.bind(media);
    media.play = () => {
        const started = play();
        // Older browsers answer nothing.
        void started?.catch((err: unknown) => {
            if ((err as { name?: unknown } | null)?.name !== 'AbortError') throw err;
        });
        return started;
    };
    return player;
}

export function createLoopingPlayer(source: AudioAsset): LoopingPlayer {
    const player: AudioPlayer = createPlayer(source);
    player.loop = true;
    player.volume = 0;
    return {
        play: () => player.play(),
        pause: () => player.pause(),
        setVolume: (volume) => {
            player.volume = Math.min(1, Math.max(0, volume));
        },
        isPlaying: () => player.playing,
        release: () => player.remove(),
    };
}

/** The events a browser counts as the player touching the page. */
const GESTURE_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'] as const;

let pageTouched = false;

// Listened for from load, so a browser with no `userActivation` has seen the
// tap by the time the first effect is asked for.
if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const touched = (): void => {
        pageTouched = true;
    };
    for (const evt of GESTURE_EVENTS) document.addEventListener(evt, touched, { capture: true, once: true });
}

/** Native can always play; a browser blocks sound until the first tap or key press. */
function soundUnlocked(): boolean {
    if (Platform.OS !== 'web' || pageTouched) return true;
    const activation = (globalThis.navigator as { userActivation?: { hasBeenActive?: boolean } } | undefined)
        ?.userActivation;
    return activation?.hasBeenActive === true;
}

/** One player per effect, made on its first use and kept for the life of the app. */
const effectPlayers = new Map<EffectId, AudioPlayer>();

/**
 * Play one short sound once, at the Settings effects volume, leaving the music
 * alone. A call while the same sound is still playing restarts it. Silent, and
 * never throws, when the volume is 0, the id has no asset, a browser has not
 * been tapped yet (the sound is dropped, not queued) or the player fails.
 */
export function playEffect(id: EffectId): void {
    try {
        const volume = effectVolume(settingsStore.get().sfxVolume);
        const source = effectAsset(id);
        if (volume === 0 || source === null || !soundUnlocked()) return;
        let player = effectPlayers.get(id);
        if (player) {
            void Promise.resolve(player.seekTo(0)).catch(() => undefined);
        } else {
            player = createPlayer(source);
            effectPlayers.set(id, player);
        }
        player.volume = volume;
        player.play();
    } catch {
        // a sound that will not load or play is silence
    }
}
