/**
 * The Gambler's Boots on a won fight's draft: the rethrow, or `undefined` when
 * the engine says they cannot act on the draft that is open.
 */

import { useCallback } from 'react';

import { gamblerCanRethrow } from '@mechanics';

import { rethrowCombatRewardAction } from '@/state/combat/store-actions';
import { useGameState, useGameStore } from '@/state/GameStoreProvider';

export function useGamblerRethrow(): (() => void) | undefined {
    const store = useGameStore();
    const can = useGameState((s) => !!s.world && !!s.combatReward && !s.combatReward.claimed
        && gamblerCanRethrow(s, s.combatReward));
    const rethrow = useCallback(() => { rethrowCombatRewardAction(store); }, [store]);
    return can ? rethrow : undefined;
}
