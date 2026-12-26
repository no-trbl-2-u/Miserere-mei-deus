/**
 * The fight's how-to-play hints, one line each, keyed by the thing each one
 * teaches. `state/combat/play-hint.ts` owns their order and when each shows.
 */
export const PLAY_HINT_COPY = {
    stage: 'drag a card up to play it',
    pay: 'drag a die onto your card · APPLY to commit',
    endTurn: 'tap the foe\'s sign to read its next move · END ends your turn',
    scrap: 'drag a card onto SCRAP for Conviction',
} as const;

/** The end-turn hint for a foe on the older badge, which a tap does not read. */
export const END_TURN_BADGE_HINT = 'the foe shows its next move · END ends your turn';
