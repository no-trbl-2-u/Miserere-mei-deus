/** The words the app adds round the boots. The pairs' own names, benefits and prices are the engine's. */

/** The penitent's own boots, standing where they were left. */
export const OWN_BOOTS_NAME = 'Your own boots';

export const BOOTS_ASK_HEAD = 'BOOTS';
export const BOOTS_ASK_USE = 'USE THEM';
export const BOOTS_ASK_BACK = 'BACK';
export const BOOTS_ASK_KEEP_COST = 'TAKE THE COST';
export const BOOTS_PRICE_HEAD = 'PRICE';
export const BOOTS_MISSED_HEAD = 'YOU MISS';

export function bootsWornLabel(name: string): string {
    return `wearing ${name}`;
}

export function bootsLeftLabel(name: string): string {
    return `${name} left here`;
}

export const BOOTS_WALK_PAST = 'WALK PAST';

export function bootsMissedFight(foes: readonly string[]): string {
    return foes.length > 0 ? `The fight with ${foes.join(' or ')}.` : 'This fight.';
}

export const BOOTS_MISSED_OFFER = 'The cards on offer now.';

export const BOOTS_ACTS_LABEL = 'your boots can act here';

// The finding panel. The finding lines themselves are the engine's.
export const bootsStripLabel = (name: string): string => `${name} stand here`;
export const BOOTS_STRIP_HINT = 'LOOK';
export const bootsBenefitLine = (text: string): string => `Gives: ${text}`;
export const bootsPriceLine = (text: string): string => `Takes: ${text}`;
export const BOOTS_SWAP_NOTE = 'The pair you wear stays here.';
export const BOOTS_TAKE_LABEL = 'PUT THEM ON';
export const BOOTS_LEAVE_LABEL = 'LEAVE THEM';
