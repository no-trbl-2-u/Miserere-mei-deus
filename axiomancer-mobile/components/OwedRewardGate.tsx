import { useEffect, useRef } from 'react';
import { isRouteOpen, usePathname, useRouter } from '@/lib/platform/router';

import { reopenOwedRewardAction } from '@/state/combat/store-actions';
import { useGameState, useGameStore } from '@/state/GameStoreProvider';

/**
 * Brings back the card pick, or the elite relic's screen, that a won fight still
 * owes when the game was closed before the answer (`GameState.owedCardReward`).
 *
 * In play the fight's own victory screen answers it, so this acts only on the
 * map (or in the Labyrinth, for a run saved there): a loaded run lands there
 * with the pick still owed. A back press off the pick lands there too, and opens
 * it again. The relic goes through the
 * item-reward queue, whose own gate routes it.
 */
export function OwedRewardGate() {
    const owed = useGameState((s) => s.owedCardReward != null
        && s.currentEncounter === undefined
        && (s.itemReward?.queue.length ?? 0) === 0);
    // A run loads onto the map, or into the Labyrinth it was saved in. The path is the
    // router's own, tab group and all, not the short href a push takes.
    const home = useGameState((s) => (s.labyrinthUi?.session != null ? '/labyrinth' : '/(tabs)/exploration'));
    const onMap = usePathname().startsWith(home);
    const store = useGameStore();
    const router = useRouter();
    // `useRouter()` returns a fresh object every render: the latch opens it once per visit to the map.
    const opened = useRef(false);

    useEffect(() => {
        if (!owed || !onMap) {
            opened.current = false;
            return;
        }
        if (opened.current) return;
        opened.current = true;
        // The Back guard may have brought the screen back first (`<SessionBackGuard>`).
        if (reopenOwedRewardAction(store) === 'cards' && !isRouteOpen('/card-reward')) router.push('/card-reward' as never);
    }, [owed, onMap, store, router]);

    return null;
}
