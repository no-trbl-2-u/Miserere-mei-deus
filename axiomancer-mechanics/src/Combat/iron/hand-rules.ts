/**
 * Rule seams of the hand: how many cards it fills to, and what holding them
 * costs at turn end. Each function is called whatever is worn and holds the
 * plain rule; a worn rule piece (`wornIron`) changes what it returns.
 */

import type { CombatEncounterState, CombatEvent, IronState } from '../combat.encounter.types';
import { mercyCheckOpen } from '../combat.mercy-check';
import { ironFired, wornIron } from './worn';

/** Cards `big-hand` adds to the hand target. */
const BIG_HAND_EXTRA = 1;
/** Cards `second-die` takes off the hand target. */
const SECOND_DIE_FEWER = 1;
/** VITAE `big-hand` charges for each card held at turn end. */
const LEVY_PER_CARD = 1;
/** The levy never takes VITAE below this. */
const LEVY_FLOOR = 1;

/**
 * The size the hand fills to, from `base` (`COMBAT_HAND_SIZE`). Called for the
 * opening hand, before there is a fight state, and at each refill. A hand
 * already above the target keeps every card.
 */
export function ironHandTarget(iron: IronState | undefined, base: number): number {
    const extra = wornIron(iron, 'big-hand') ? BIG_HAND_EXTRA : 0;
    const fewer = wornIron(iron, 'second-die') ? SECOND_DIE_FEWER : 0;
    return base + extra - fewer;
}

/**
 * Called by `endTurn` before the dice bank, with the hand still held. Returns
 * the state after the cost and its events. VITAE lost here is written to
 * `state.player.health` and to the program ledger's `lostThisCombat` and
 * `lostThisRound` (`state.program`, absent until the fight holds one), never
 * to `takenThisRound`.
 */
export function ironTurnEndLevy(state: CombatEncounterState): { state: CombatEncounterState; events: CombatEvent[] } {
    const unchanged = { state, events: [] };
    const harness = wornIron(state.iron, 'big-hand');
    // An open mercy check holds a fight already won: nothing is charged.
    if (!harness || state.finalOutcome || mercyCheckOpen(state)) return unchanged;
    const health = state.player.health;
    const lost = Math.min(state.hand.length * LEVY_PER_CARD, Math.max(0, health - LEVY_FLOOR));
    if (lost <= 0) return unchanged;
    const ledger = state.program;
    return {
        state: {
            ...state,
            player: { ...state.player, health: health - lost },
            ...(ledger ? {
                program: {
                    ...ledger,
                    lostThisCombat: ledger.lostThisCombat + lost,
                    lostThisRound: ledger.lostThisRound + lost,
                },
            } : {}),
        },
        events: [ironFired(harness, lost)],
    };
}
