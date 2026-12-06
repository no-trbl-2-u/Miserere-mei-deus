/**
 * The slots whose words are placeholders on purpose. Any check that refuses
 * a placeholder marker in shipped text reads this list and lets these through;
 * a slot leaves the list the moment its approved words land.
 */

export interface ContentPlaceholderSlot {
    /** The slot's id, as the file names it. */
    id: string;
    /** Repo-relative path of the file the slot lives in. */
    file: string;
}

const HAZARD_RULES_FILE = 'axiomancer-mobile/state/presenters/hazard-rules.copy.ts';

export const CONTENT_PLACEHOLDER_SLOTS: readonly ContentPlaceholderSlot[] = Object.freeze([
    { id: 'RULES_CARD_1', file: HAZARD_RULES_FILE },
    { id: 'RULES_CARD_2', file: HAZARD_RULES_FILE },
    { id: 'RULES_CARD_3', file: HAZARD_RULES_FILE },
    { id: 'RULES_BOARD_1', file: HAZARD_RULES_FILE },
]);
