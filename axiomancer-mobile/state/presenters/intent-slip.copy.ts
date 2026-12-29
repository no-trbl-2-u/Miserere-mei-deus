/**
 * The words on the slip a tap on the foe's sign opens: one line for each kind
 * the sign shows, saying what it means and what answers it. No line holds a
 * number; the kinds' names are the sign's own (`INTENT_ICONS`).
 */
export const INTENT_SLIP_COPY = {
    attack: 'It means to hit you. GUARD takes the blow.',
    defend: 'It means to cover or heal itself. Hit it hard before it does.',
    status: 'It leaves something on you. Read it on the chips by your dice.',
    dangerSeen: 'Its worst move. Be ready before you end your turn.',
    dangerUnseen: 'Its worst move. You have not seen this one yet.',
    unknown: 'It hides what it will do. Be ready for a blow.',
    /** What the foe's GUARD holds now: what comes if it is not broken. */
    holding: (what: string) => `Held now: ${what} if its GUARD holds.`,
    /** The sign's hint to a screen reader. */
    signHint: 'Tap to read what it means',
} as const;
