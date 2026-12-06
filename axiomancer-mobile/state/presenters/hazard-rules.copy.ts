/**
 * The puzzle's "how it plays" lines: three on the stakes card, one in the
 * board's foot. Placeholders until the words are approved.
 */

export interface HazardRulesSlot {
    id: string;
    text: string;
}

export const HAZARD_RULES_CARD: readonly HazardRulesSlot[] = Object.freeze([
    { id: 'RULES_CARD_1', text: '[content] How it plays, line 1.' },
    { id: 'RULES_CARD_2', text: '[content] How it plays, line 2.' },
    { id: 'RULES_CARD_3', text: '[content] How it plays, line 3.' },
]);

export const HAZARD_RULES_BOARD: HazardRulesSlot = Object.freeze({
    id: 'RULES_BOARD_1',
    text: '[content] The board rule.',
});
