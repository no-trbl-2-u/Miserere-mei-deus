/**
 * The words on a Signature skill's details, which open beside it: the heading,
 * the one line at the foot for each thing a touch can do, and what a screen
 * reader hears.
 */
export const SIGNATURE_SKILL_COPY = {
    heading: 'SIGNATURE SKILL',
    /** At rest, when it can be spent. */
    ready: (cost: number) => `Hold to spend ${cost}`,
    /** While the finger is down and the bar fills. */
    holding: 'Keep holding',
    /** The finger left before the bar was full. */
    early: 'Let go early: nothing spent',
    /** Too little Conviction. */
    short: (cost: number, have: number) => `Needs ${cost}. You have ${have}.`,
    /** A screen reader's two actions. */
    read: 'Read it',
    spend: (cost: number) => `Spend ${cost} Conviction`,
    hint: 'Tap to read it, hold to spend it',
} as const;
