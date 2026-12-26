/** The words of the satchel's panel, open on one piece. */

export const IN_PLACE_OF = 'In place of';
export const DISCARD_LABEL = 'Discard';
/** What Discard reads after one tap on a weapon, armor or relic. */
export const DISCARD_ASK_LABEL = 'Discard for good?';

/** The grid's words when a filter leaves it empty. */
export const SET_ALL_WORN_MESSAGE = 'every piece of this set is worn.';
export const NOTHING_FITS_MESSAGE = 'nothing here fits.';

/** How each piece of a set stands, under its art. A piece not owned has no word. */
export const PLACE_WORDS = { now: 'now', worn: 'worn', carried: 'carried', missing: '' } as const;

export function discardA11y(name: string, asking: boolean): string {
    return asking ? `${DISCARD_LABEL} ${name} for good?` : `${DISCARD_LABEL} ${name}`;
}

export function setHeading(setName: string): string {
    return `The ${setName} set`;
}

export function losesLine(signature: string): string {
    return `loses ${signature}`;
}

/** A set count that drops: "Blood Price 2 → 0". */
export function setDropLine(setName: string, before: number, after: number): string {
    return `${setName} ${before} → ${after}`;
}

const STAT_NAMES: Readonly<Record<string, string>> = {
    heart: 'Heart',
    body: 'Body',
    mind: 'Mind',
    maxHp: 'max VITAE',
    maxHealth: 'max VITAE',
};

/** A signed stat change: "+5 Body", "−20 max VITAE". */
export function statLine(stat: string, amount: number): string {
    const size = Math.abs(Math.round(amount * 10) / 10);
    return `${amount < 0 ? '−' : '+'}${size} ${STAT_NAMES[stat] ?? stat}`;
}

export function takesOffA11y(name: string): string {
    return `Take off ${name}`;
}
