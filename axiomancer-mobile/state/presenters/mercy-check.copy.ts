/**
 * Player-facing strings for the mercy check: the prompt at the blow that would
 * fell a normal or elite foe,
 * and what the spared end screen reveals. The prompt shows no reward and hints
 * at none.
 */

/** The prompt. Nothing here may name or suggest what either choice pays. */
export const MERCY_CHECK_PROMPT = {
    title: 'It lies still and does not ask.',
    sub: 'It is yours to end, or to leave, and no lamp is lit to see which.',
    spare: 'Spare',
    finish: 'Finish',
} as const;

/** The end-screen label beside the journal entry a spared foe unlocked. */
export const spareJournalLabel = 'Journal:';

/** The shillings result: "+15 shillings". */
export function spareShillingsValue(amount: number): string {
    return `+${amount} shillings`;
}

/** An upgrade or transform result: "Thin Hymn becomes The Long Lent". */
export function spareCardValue(fromName: string, toName: string): string {
    return `${fromName} becomes ${toName}`;
}

/** Under the face-down card on the spared end: what finishing the foe would have offered. */
export const SPARED_LEFT_LABEL = 'The card you left';

/** The same place after an elite, whose finish may give a relic in place of a card. */
export const SPARED_LEFT_ELITE_LABEL = 'What you left';

/** What a screen reader hears for the gift: "Mercy gave you Bloodward Mail." */
export function spareGiftA11yLabel(gift: string): string {
    return `Mercy gave you ${gift}.`;
}

/** The shillings, as a screen reader hears them in that sentence. */
export function spareShillingsA11y(amount: number): string {
    return `${amount} ${amount === 1 ? 'shilling' : 'shillings'}`;
}

/** An upgraded or changed card, as a screen reader hears it in that sentence. */
export function spareCardA11y(fromName: string, toName: string): string {
    return `${toName} in place of ${fromName}`;
}

/** What a screen reader hears next, for the card not taken. */
export const SPARED_LEFT_A11Y = 'A card was passed on.';

/** The same after an elite. */
export const SPARED_LEFT_ELITE_A11Y = 'A card or a relic was passed on.';
