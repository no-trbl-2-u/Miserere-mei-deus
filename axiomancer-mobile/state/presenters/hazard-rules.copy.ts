/**
 * The puzzle's "how it plays" lines, in the Rulebook voice: three on the
 * stakes card, read before FACE IT, and one in the board's foot, above the
 * hint (which says that dice power cards and CONFIRM resolves the round, so
 * the foot line does not repeat it). Each says one rule of the one-round
 * board exactly as the engine plays it (`World/Hazard/puzzle`).
 */

export interface HazardRulesSlot {
    id: string;
    text: string;
}

export const HAZARD_RULES_CARD: readonly HazardRulesSlot[] = Object.freeze([
    // The goal line above says which: both meters (risk) or their sum (safe).
    { id: 'RULES_CARD_1', text: 'Cards you play add FORCE and ESCAPE toward the goal.' },
    // `dieCanPower`: a matching colour, the yellow die on any card, a blank die on none.
    { id: 'RULES_CARD_2', text: 'A matching die powers a card. Yellow fits any, blank none.' },
    { id: 'RULES_CARD_3', text: 'CONFIRM ends the round. There is only the one.' },
]);

/** `confirmHazardPuzzle`: the clock running out confirms the board as it stands. */
export const HAZARD_RULES_BOARD: HazardRulesSlot = Object.freeze({
    id: 'RULES_BOARD_1',
    text: 'When time runs out, the board is confirmed as it stands.',
});
