/**
 * A deck that holds a different number of cards of each lane, so a count shown
 * for the wrong lane, or off by one, is never right by chance.
 *
 *   LANE_STEP_DECK      no card of the first registered lane, one of the second, two of the third, …
 *   laneStep(cardId)    how many of `cardId`'s lane that deck holds; -1 for a card in no lane
 */

import { CARD_LANES, nextUpgradeId } from '@mechanics';

/** Every second copy is upgraded: it still counts for its lane. */
export const LANE_STEP_DECK: readonly string[] = CARD_LANES.flatMap((lane, step) => {
    const card = lane.cardIds[0]!;
    return Array.from({ length: step }, (_, copy) => (copy % 2 === 0 ? nextUpgradeId(card)! : card));
});

export function laneStep(cardId: string): number {
    const base = cardId.replace(/\++$/, '');
    return CARD_LANES.findIndex((lane) => lane.cardIds.includes(base));
}
