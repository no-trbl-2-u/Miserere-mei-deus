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

/** The end-screen label beside the one table roll a spared foe paid. */
export const spareRewardLabel = 'Mercy pays:';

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
