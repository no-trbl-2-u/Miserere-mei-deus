import { useEffect } from 'react';
import { usePathname } from '@/lib/platform/router';

import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import { selectHasAnyActiveSession } from '@/state/presenters/navigation.engine';

/**
 * Brings back the smith whose bill was still unpaid when the game was closed
 * (`GameState.unpaidAnvil`): the village first, then its anvil over it, with
 * the same work on the bill.
 *
 * In play the anvil's own screen pays or empties the bill, so this acts only on
 * the map with nothing else open: a loaded run lands there. The village and the
 * anvil route themselves (`<EventGate>`, `<BlacksmithGate>`).
 */
export function UnpaidAnvilGate() {
    const owed = useGameState((s) => s.unpaidAnvil != null && s.currentEncounter === undefined && !selectHasAnyActiveSession(s));
    const onMap = usePathname().startsWith('/(tabs)/exploration');
    const { reopenUnpaidAnvil } = useGameActions();

    useEffect(() => {
        if (owed && onMap) reopenUnpaidAnvil();
    }, [owed, onMap, reopenUnpaidAnvil]);

    return null;
}
