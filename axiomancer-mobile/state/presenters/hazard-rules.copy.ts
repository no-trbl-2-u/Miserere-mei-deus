/**
 * The puzzle's "how it plays" lines, in the Rulebook voice: three on the
 * stakes card, read before FACE IT, under the goal line whose step and lamp
 * they explain, and one in the old board's foot. Each says one rule of the
 * one-round board exactly as the engine plays it (`World/Hazard/puzzle`).
 */

export interface HazardRulesSlot {
    id: string;
    text: string;
}

export const HAZARD_RULES_CARD: readonly HazardRulesSlot[] = Object.freeze([
    // A step is a point of FORCE, a lamp a point of ESCAPE.
    { id: 'RULES_CARD_1', text: 'Red cards add steps. Blue cards light lamps. Some do both.' },
    // `dieCanPower`: a matching colour, the yellow die on any card, a blank die on none.
    { id: 'RULES_CARD_2', text: 'The left half is free. The right half takes a die of its color. Yellow fits any, blank none.' },
    // `roadStop`: where the steps end, or at the first dark lamp.
    { id: 'RULES_CARD_3', text: 'Touch once to see it, again to play it. Then CONFIRM, and he walks as far as you got.' },
]);

/** `confirmHazardPuzzle`: the clock running out confirms the board as it stands. */
export const HAZARD_RULES_BOARD: HazardRulesSlot = Object.freeze({
    id: 'RULES_BOARD_1',
    text: 'When time runs out, the board is confirmed as it stands.',
});
