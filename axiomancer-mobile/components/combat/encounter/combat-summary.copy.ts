/** Player-facing strings for the post-combat summary's purse line. */

export const summaryShillingsLabel = 'Shillings:';

/** The purse line's amount: "+15". */
export function summaryShillingsValue(shillings: number): string {
    return `+${shillings}`;
}

/**
 * Why a fight was lost, one line under "Defeat", in the Narrator's voice at
 * the grief stop (cause lines always are). The cause is read from the final
 * fight state by the engine (`defeatCause`), never stored.
 */
export const DEFEAT_CAUSE_LINES: Record<'vitae' | 'turn-limit', string> = {
    vitae: 'Your VITAE ran out on the ground here. You came all this way to be seen, and the last thing to look at you was this. Your hands are still open.',
    'turn-limit': 'The turns ran out with it still standing. You waited for a better moment and none came, and the waiting was yours. Your hand is still raised.',
};

/** The line for a defeat's cause; '' when the summary names none (an older save, a test fixture). */
export function defeatCauseLine(cause: 'vitae' | 'turn-limit' | undefined): string {
    return cause ? DEFEAT_CAUSE_LINES[cause] : '';
}

/** CONTINUE on the spared foe's panel, on the brass plate. */
export const DEFEAT_CONTINUE_LABEL = 'CONTINUE';
