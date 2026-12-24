/**
 * The one clock every gold corner and foil on screen reads.
 *
 * It runs only while a mounted sign on the focused screen may move, and stops
 * with the last of them, so a deck with no upgraded card costs nothing.
 *
 * Output: the shared seconds, and whether this sign may move. Under reduced
 * motion, the e2e escape hatch, or on a screen that is not in front it may not.
 */
import { useContext, useEffect, useState } from 'react';
import { NavigationContext } from '@react-navigation/native';
import {
    Easing, ReduceMotion, cancelAnimation, makeMutable, withRepeat, withTiming,
    type SharedValue,
} from 'react-native-reanimated';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { resolveJuiceMode } from '@/lib/juice/instant';
import { CLOCK_S } from './upgrade-sign.engine';

const clock: SharedValue<number> = makeMutable(0);
let running = 0;

function join(): () => void {
    running += 1;
    if (running === 1) {
        clock.value = 0;
        // `useReducedMotion` has already decided; the player's own setting may overrule the OS.
        clock.value = withRepeat(
            withTiming(CLOCK_S, { duration: CLOCK_S * 1000, easing: Easing.linear, reduceMotion: ReduceMotion.Never }),
            -1, false, undefined, ReduceMotion.Never,
        );
    }
    return () => {
        running -= 1;
        if (running === 0) cancelAnimation(clock);
    };
}

/** How many signs are moving now. For tests. */
export function movingSigns(): number {
    return running;
}

/** True while the screen holding this component is in front (or there is no navigator). */
function useScreenInFront(): boolean {
    const navigation = useContext(NavigationContext);
    const [inFront, setInFront] = useState(() => navigation?.isFocused() ?? true);
    useEffect(() => {
        if (!navigation) return;
        setInFront(navigation.isFocused());
        const offFocus = navigation.addListener('focus', () => setInFront(true));
        const offBlur = navigation.addListener('blur', () => setInFront(false));
        return () => { offFocus(); offBlur(); };
    }, [navigation]);
    return inFront;
}

export function useUpgradeClock(): { clock: SharedValue<number>; moving: boolean } {
    const reducedMotion = useReducedMotion();
    const inFront = useScreenInFront();
    const moving = inFront && resolveJuiceMode({ reducedMotion }) === 'animate';
    useEffect(() => (moving ? join() : undefined), [moving]);
    return { clock, moving };
}
