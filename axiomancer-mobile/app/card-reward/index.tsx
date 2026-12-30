/**
 * /card-reward: the card pick of a fight won before the game was closed.
 *
 * The same draft the victory screen shows (`CombatRewardsOverlay` on the dark
 * ground, its buttons at the screen's foot), with the same offers, lane line and
 * elite upgrade, reopened from the save by `<OwedRewardGate>`. Taking a card,
 * taking the upgrade or skipping answers it, saves, and goes back to the map.
 */

import React, { useCallback, useEffect, useMemo } from 'react';

import { buildCombatDeck } from '@mechanics';

import { CombatRewardsOverlay } from '@/components/combat/encounter/CombatRewardsOverlay';
import { useGamblerRethrow } from '@/components/combat/encounter/useGamblerRethrow';
import { ScreenBg } from '@/components/ScreenBg';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';
import {
    claimCombatRewardAction,
    claimCombatUpgradeAction,
    resetCombatRewardAction,
} from '@/state/combat/store-actions';
import { useGameState, useGameStore } from '@/state/GameStoreProvider';
import { cardUpgradeRowsVM } from '@/state/presenters/card-upgrade.engine';
import { cardVMsFor } from '@/state/presenters/combat-encounter.engine';

export default function CardRewardScreen() {
    const router = useRouter();
    const store = useGameStore();
    const player = useGameState((s) => s.player);
    const reward = useGameState((s) => s.combatReward);
    const upgrade = reward?.upgrade ?? null;
    const open = !!reward && !reward.claimed && (reward.offers.length > 0 || upgrade !== null);

    const leave = useCallback(() => leaveScreen(router), [router]);

    // Mount only: a browser reload on this route holds no pick, and the map reopens it.
    useEffect(() => {
        if (!open) leave();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onPick = useCallback((cardId: string | null) => {
        claimCombatRewardAction(store, cardId);
        resetCombatRewardAction(store);
        leave();
    }, [store, leave]);
    const onUpgrade = useCallback((cardId: string) => {
        claimCombatUpgradeAction(store, cardId);
        resetCombatRewardAction(store);
        leave();
    }, [store, leave]);

    const onRethrow = useGamblerRethrow();
    const upgradeRows = useMemo(
        () => (upgrade && player
            ? cardUpgradeRowsVM(player, [upgrade.fromCardId], [...player.knownCards, ...(player.combatRewardCards ?? [])])
            : null),
        [upgrade, player],
    );

    return (
        <ScreenBg scrollable={false}>
            {open && (
                <CombatRewardsOverlay
                    ground
                    offers={cardVMsFor(player, reward.offers)}
                    deck={player ? buildCombatDeck(player) : []}
                    onPick={onPick}
                    upgradeRows={upgradeRows}
                    onUpgrade={onUpgrade}
                    onRethrow={onRethrow}
                    laneLine={reward.laneLine ?? null}
                />
            )}
        </ScreenBg>
    );
}
