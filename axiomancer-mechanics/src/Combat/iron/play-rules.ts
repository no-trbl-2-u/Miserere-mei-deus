/**
 * Rule seams of the plays. Each function is called whatever is worn and holds
 * the plain rule; a worn rule piece (`wornIron`) changes what it returns.
 */

import type { CombatEncounterState, CombatEvent, CombatManaDie } from '../combat.encounter.types';

/**
 * Called by `startTurn` with the dice just rolled (the four, any reward dice and
 * the gold and lead pair; never floating, surge or Reserve dice), before they
 * reach the table. Returns the dice as they land and the rule's events. A die
 * turned to a `miss` face powers nothing, is not banked and cannot be
 * overheated. `state` is the state before the roll.
 */
export function ironTurnStartDice(
    _state: CombatEncounterState, dice: CombatManaDie[],
): { dice: CombatManaDie[]; events: CombatEvent[] } {
    return { dice, events: [] };
}
