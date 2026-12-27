/**
 * When the foe's sign has its slip open.
 *
 * A press on the sign opens it (`toggle`, given the sign's foot). Any touch
 * that starts on the board while it is open closes it (`watchTouch`, spread on
 * the board's root: it watches the touch and never takes it, so the card, die
 * or button under the finger still gets it). When that closing touch is on the
 * sign itself, its press must not open the slip again, so the press that
 * follows is dropped. A change of `closeKey` (a drag, the phase resolving, a
 * new turn) closes it too.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

/** A press this long after a touch closed the slip is not that touch's own (a
 *  screen reader's press has no touch before it). */
const SAME_TOUCH_MS = 3000;

export interface SignSlip {
    /** The open slip's anchor (the sign's foot), or null when closed. */
    foot: number | null;
    toggle: (signFoot: number) => void;
    watchTouch: () => false;
}

export function useSignSlip(closeKey: string): SignSlip {
    const [foot, setFoot] = useState<number | null>(null);
    const openRef = useRef(false);
    openRef.current = foot !== null;
    const closedAt = useRef(-Infinity);
    const watchTouch = useCallback((): false => {
        if (openRef.current) {
            closedAt.current = Date.now();
            setFoot(null);
        } else {
            closedAt.current = -Infinity;
        }
        return false;
    }, []);
    const toggle = useCallback((signFoot: number) => {
        const sameTouch = Date.now() - closedAt.current < SAME_TOUCH_MS;
        closedAt.current = -Infinity;
        if (!sameTouch) setFoot((prev) => (prev === null ? signFoot : null));
    }, []);
    useEffect(() => { setFoot(null); }, [closeKey]);
    return { foot, toggle, watchTouch };
}
