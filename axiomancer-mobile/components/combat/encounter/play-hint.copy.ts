/**
 * The fight's how-to-play hints, one line each, keyed by the thing each one
 * teaches. `state/combat/play-hint.ts` owns their order and when each shows.
 */
export const PLAY_HINT_COPY = {
    stage: 'drag a card up to play it',
    pay: 'drag a die onto your card · APPLY to commit',
    endTurn: 'the foe shows its next move · END ends your turn',
    scrap: 'drag a card onto SCRAP for Conviction',
} as const;
