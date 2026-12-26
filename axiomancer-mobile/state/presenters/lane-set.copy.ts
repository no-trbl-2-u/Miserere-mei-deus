/**
 * The words that name a lane's set of five: its three relics, its weapon and
 * its armor. Read by the item detail, the equipment dock and the post-combat
 * draft. Also what a lane's seal says on a card offer.
 */

export function setWornLine(lane: string, worn: number, total: number): string {
    return `Set: ${lane}, ${worn} of ${total} worn`;
}

/** A lane weapon or armor with no relic of its lane worn. */
export function setNoKeyLine(lane: string): string {
    return `Set: ${lane}. Wear a ${lane} relic to count it.`;
}

export function setNextAtThree(lane: string): string {
    return `At 3: two of the three card rewards are ${lane}.`;
}

export function setNextAtFive(lane: string): string {
    return `At 5: all three card rewards are ${lane}.`;
}

/** An offer's seal: the cards of its lane in the deck, before this one. */
export function laneHeldLine(count: number, lane: string): string {
    return `${count} ${lane} in your deck`;
}

export const SET_COMPLETE_LINE = 'Set complete.';

const CARD_COUNT_WORDS = ['no cards', 'one card', 'two cards', 'three cards'];

/** The draft's lane slot line: the set's count and the cards it guarantees. */
export function rewardSetLine(lane: string, worn: number, total: number, cards: number): string {
    return `${lane} set, ${worn} of ${total}: ${CARD_COUNT_WORDS[cards] ?? `${cards} cards`} from ${lane}.`;
}
