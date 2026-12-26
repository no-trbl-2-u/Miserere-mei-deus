/**
 * The fight's how-to-play hints, one line each, keyed by the thing each one
 * teaches. `state/combat/play-hint.ts` owns their order and when each shows.
 */
export const PLAY_HINT_COPY = {
    stage: 'tap a card, then tap it again to play it',
    pay: 'drag a die onto your card · APPLY to commit',
    endTurn: 'the foe shows its next move · END ends your turn',
    scrap: 'drag a card onto SCRAP for Conviction',
} as const;

/** What a screen reader hears of a card in the hand: its three actions and the hint. */
export const HAND_CARD_COPY = {
    stand: 'Stand it up',
    stage: 'Play it',
    read: 'Read it',
    hint: 'Tap to stand it, tap again to play it, hold to read it',
} as const;
