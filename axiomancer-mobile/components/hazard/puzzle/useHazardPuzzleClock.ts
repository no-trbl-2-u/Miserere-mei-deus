/**
 * The hazard puzzle board's clock: counts down one second at a time while
 * `running`, and calls `onExpire` once when it reaches zero. A new board
 * mounts a new clock. The arithmetic is the presenter's
 * (`tickHazardPuzzleClock`); this hook only owns the interval.
 */

import { useEffect, useRef, useState } from 'react';

import { hazardPuzzleClockExpired, tickHazardPuzzleClock } from '@/state/presenters/hazard-puzzle.engine';

export const HAZARD_PUZZLE_TICK_MS = 1000;

export function useHazardPuzzleClock(seconds: number, running: boolean, onExpire: () => void): number {
    const [remaining, setRemaining] = useState(seconds);
    const expireRef = useRef(onExpire);
    expireRef.current = onExpire;
    const fired = useRef(false);

    useEffect(() => {
        if (!running) return undefined;
        const id = setInterval(() => setRemaining(tickHazardPuzzleClock), HAZARD_PUZZLE_TICK_MS);
        return () => clearInterval(id);
    }, [running]);

    useEffect(() => {
        if (running && hazardPuzzleClockExpired(remaining) && !fired.current) {
            fired.current = true;
            expireRef.current();
        }
    }, [remaining, running]);

    return remaining;
}
