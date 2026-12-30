/**
 * Hazard puzzle — applying an outcome to the game state.
 *
 * Every part goes through a path that already exists, so nothing here is a
 * second rule for the same thing:
 *  - XP through the reducer's `GRANT_XP`, so the level-up check sees it
 *    the same way it sees combat XP;
 *  - items through `grantItem` (`Items/item-grant.ts`);
 *  - the scar as a `hazard-scar:<n>` flag, the record a rest reads to mend
 *    the max VITAE it took.
 *
 * VITAE never drops below 1 here and max VITAE never below 5, as in the live
 * hazard claim. `lethal` reports whether the loss would have killed, so a
 * caller that routes hazard deaths can do so.
 */

import type { HazardPuzzleOutcome } from '../World/Hazard/puzzle/hazard-puzzle.outcome';
import { HAZARD_SCAR_FLAG_PREFIX } from '../World/Hazard/hazard-scar';
import { grantItem } from '../Items/item-grant';
import { gameReducer } from './game.reducer';
import { spendBootsUse } from '../World/boots';
import { hazardPuzzleOutcomeInBoots } from '../World/boots-stops';
import type { GameState } from './types';

/** Max VITAE a scar never pushes below (the live hazard claim's floor). */
const MIN_MAX_VITAE = 5;

export interface HazardPuzzleClaim {
    state: GameState;
    /** The outcome as claimed: the worn boots can take its cost and its XP. */
    outcome: HazardPuzzleOutcome;
    /** VITAE actually lost, after the floor of 1. */
    vitaeLost: number;
    /** Max VITAE actually taken by the scar, after the floor; the flag's suffix. */
    scarApplied: number;
    /** The loss would have taken VITAE to 0 or below. */
    lethal: boolean;
}

/** `spare: false` keeps a failure the Pass Boots could have spared. */
export function claimHazardPuzzleOutcome(state: GameState, resolved: HazardPuzzleOutcome, spare = true): HazardPuzzleClaim {
    const { outcome, spared } = hazardPuzzleOutcomeInBoots(state, resolved, spare);
    const booted = spared ? spendBootsUse(state, 'pass') : state;
    let next = gameReducer(booted, { type: 'GRANT_XP', payload: { amount: outcome.xp } });

    let player = next.player;
    for (const item of outcome.items) {
        player = grantItem(player, item).character;
    }

    const newMax = Math.max(MIN_MAX_VITAE, player.maxHealth - outcome.scar);
    const scarApplied = Math.max(0, player.maxHealth - newMax);
    const nominal = player.health - outcome.vitaeLoss;
    const health = Math.min(newMax, Math.max(1, nominal));
    const vitaeLost = Math.max(0, player.health - Math.max(1, nominal));

    player = {
        ...player,
        maxHealth: newMax,
        health,
        currency: player.currency + outcome.shillings,
    };
    const flags = scarApplied > 0 ? [...next.flags, `${HAZARD_SCAR_FLAG_PREFIX}${scarApplied}`] : next.flags;
    next = { ...next, player, flags };

    return { state: next, outcome, vitaeLost, scarApplied, lethal: nominal <= 0 };
}
