import { useEffect, useRef } from 'react';

import { isRouteOpen, onNavigation, useRouter } from '@/lib/platform/router';
import { useCombatMode } from '@/state/combat-mode';
import { useGameStore } from '@/state/GameStoreProvider';
import { COMBAT_ROUTE, selectOpenSessionRoute } from '@/state/presenters/navigation.engine';

/**
 * Brings a session's screen back when a browser's Back took it away.
 *
 * A session stays open until the player finishes it, and an open session holds
 * every next arrival, so a screen that left on its own would leave the map
 * dead. Android's back button is held instead (`<HardwareBackHandler>`); a
 * browser's Back cannot be, so the screen is pushed again. The session lives in
 * the store and opens where it was; a fight starts over, as after a reload.
 *
 * It acts only on a screen it has seen open for the session that is open now:
 * the first push is always the session's own gate's. The check waits a tick, so
 * a screen that leaves and then ends its session in one handler is let go.
 *
 * A won fight is settled before its spoils are left, so there is nothing to
 * bring back then: the combat flag comes down, or it would hold the map too.
 */
export function SessionBackGuard() {
    const store = useGameStore();
    const router = useRouter();
    const { inCombat, exitCombat } = useCombatMode();
    const combat = useRef({ inCombat, exitCombat });
    combat.current = { inCombat, exitCombat };

    useEffect(() => {
        let seen: string | null = null;
        let combatSeen = false;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const check = () => {
            const combatOpen = isRouteOpen(COMBAT_ROUTE);
            const route = selectOpenSessionRoute(store.getState());
            if (combatSeen && !combatOpen && combat.current.inCombat && route !== COMBAT_ROUTE) combat.current.exitCombat();
            combatSeen = combatOpen;

            if (route === null) seen = null;
            else if (isRouteOpen(route)) seen = route;
            else if (seen === route) router.push(route);
        };
        const later = () => {
            clearTimeout(timer);
            timer = setTimeout(check, 0);
        };

        const offNavigation = onNavigation(later);
        const offStore = store.subscribe(later);
        later();
        return () => {
            offNavigation();
            offStore();
            clearTimeout(timer);
        };
    }, [store, router]);

    return null;
}
