import { useEffect, useRef } from 'react';
import { useRouter } from '@/lib/platform/router';

import { useInCombatFlag } from '@/state/combat-mode';
import { useGameState } from '@/state/GameStoreProvider';
import { selectHasActiveRest } from '@/state/presenters/rest.engine';
import { selectHasOpenVisit } from '@/state/presenters/visit.engine';

/**
 * Pushes the user into the full-screen `/rest` route whenever a Night
 * Watch session starts (rest map event resolved, or the dev entry
 * fired), or a night visit is open (a village's, or one saved before the
 * game closed). Mirrors `<HazardGate>` — a side-effect-only component
 * mounted once in the root layout.
 */
export function RestGate() {
    const resting = useGameState(selectHasActiveRest);
    // A night fight's prize can ask for a pick: it waits for the fight's screen
    // to be left.
    const fighting = useInCombatFlag();
    const visited = useGameState(selectHasOpenVisit) && !fighting;
    const hasRest = resting || visited;
    const router = useRouter();

    const pushed = useRef(false);

    useEffect(() => {
        if (!hasRest) {
            pushed.current = false;
            return;
        }
        if (pushed.current) return;
        pushed.current = true;
        router.push('/rest' as never);
    }, [hasRest, router]);

    return null;
}
