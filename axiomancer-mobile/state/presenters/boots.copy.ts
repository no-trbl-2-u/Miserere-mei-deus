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
