/**
 * The spared end's face-down card, through time: it lies for a few seconds,
 * burns, and is gone, only its outline left.
 *
 * `useSparedBurn` steps those phases by timer and eases `progress` (0 to 1)
 * across the burn. `skip` jumps to the end, and so do reduced motion and
 * `still` (the dev preview's shot), which never show the card at all. The
 * clock starts only once `ready` (the gift has been rolled).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { SPARED_BURN } from '@/state/presenters/spare-reward.engine';

export type SparedBurnPhase = 'lying' | 'burning' | 'gone';

export interface SparedBurn {
    readonly phase: SparedBurnPhase;
    /** The burn, 0 (whole) to 1 (gone). */
    readonly progress: Animated.Value;
    /** Jump to the outline. */
    readonly skip: () => void;
}

export function useSparedBurn(ready: boolean, still = false): SparedBurn {
    const reduced = useReducedMotion();
    const [phase, setPhase] = useState<SparedBurnPhase>('lying');
    const progress = useRef(new Animated.Value(0)).current;
    const shown: SparedBurnPhase = reduced || still ? 'gone' : phase;

    useEffect(() => {
        if (!ready || shown === 'gone') return undefined;
        if (shown === 'lying') {
            const lie = setTimeout(() => setPhase('burning'), SPARED_BURN.lieMs);
            return () => clearTimeout(lie);
        }
        const burn = Animated.timing(progress, {
            toValue: 1,
            duration: SPARED_BURN.burnMs,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: false,
        });
        burn.start();
        const end = setTimeout(() => setPhase('gone'), SPARED_BURN.burnMs);
        return () => {
            clearTimeout(end);
            burn.stop();
        };
    }, [ready, shown, progress]);

    const skip = useCallback(() => { if (ready) setPhase('gone'); }, [ready]);

    return { phase: shown, progress, skip };
}
