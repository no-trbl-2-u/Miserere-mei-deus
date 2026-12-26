/**
 * When the errand's eye asks to be touched: the player has been on the map a
 * while and tapped no place. Presentation only; nothing here is saved.
 */

import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { onNavigation } from '@/lib/platform/router';

/** How long the map waits for a tap on a place before the eye glows, in ms. */
export const EYE_WAIT_MS = 12_000;

/**
 * True once `EYE_WAIT_MS` has passed with nothing to restart it.
 *
 * @param waiting - true while there is an eye to glow and its lamps are dark;
 *   false ends the glow, and true again starts a new wait.
 * @returns `glowing`, and `restart` for a tap on a place. Opening a screen,
 *   coming back from one, and the app leaving or returning to the foreground
 *   restart the wait by themselves. A drag of the map does not.
 */
export function useErrandGlow(waiting: boolean): { glowing: boolean; restart: () => void } {
    const [glowing, setGlowing] = useState(false);
    const [round, setRound] = useState(0);
    const restart = useCallback(() => {
        setGlowing(false);
        setRound((n) => n + 1);
    }, []);

    useEffect(() => {
        if (!waiting) return;
        const wait = setTimeout(() => setGlowing(true), EYE_WAIT_MS);
        return () => {
            clearTimeout(wait);
            setGlowing(false);
        };
    }, [waiting, round]);

    useEffect(() => {
        if (!waiting) return;
        const offNavigation = onNavigation(restart);
        const app = AppState.addEventListener('change', restart);
        return () => {
            offNavigation();
            app.remove();
        };
    }, [waiting, restart]);

    return { glowing: waiting && glowing, restart };
}
