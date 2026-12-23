/**
 * Rule seams of the hand: how many cards it fills to, and what holding them
 * costs at turn end. Each function is called whatever is worn and holds the
 * plain rule; a worn rule piece (`wornIron`) changes what it returns.
 */

import type { CombatEncounterState, CombatEvent, IronState } from '../combat.encounter.types';

/**
 * The size the hand fills to, from `base` (`COMBAT_HAND_SIZE`). Called for the
 * opening hand, before there is a fight state, and at each refill. A hand
 * already above the target keeps every card.
 */
export function ironHandTarget(_iron: IronState | undefined, base: number): number {
    return base;
}

/**
 * Called by `endTurn` before the dice bank, with the hand still held. Returns
 * the state after the cost and its events. VITAE lost here is written to
 * `state.player.health` and to the program ledger's `lostThisCombat` and
 * `lostThisRound` (`state.program`, absent until the fight holds one), never
 * to `takenThisRound`.
 */
export function ironTurnEndLevy(state: CombatEncounterState): { state: CombatEncounterState; events: CombatEvent[] } {
    return { state, events: [] };
}
