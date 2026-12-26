/**
 * The hazard's win or fall sound, played once as the verdict arrives. A board
 * mounted on a hazard already over (a restored one) says nothing.
 *
 * Input: `verdict`, true for a win, false for a fall, null while it runs.
 */

import { useEffect, useRef } from 'react';

import { playEffect } from '@/lib/platform/audio';

export function useVerdictSound(verdict: boolean | null): void {
    const seen = useRef(verdict);
    useEffect(() => {
        if (seen.current === verdict) return;
        seen.current = verdict;
        if (verdict !== null) playEffect(verdict ? 'win' : 'fall');
    }, [verdict]);
}
