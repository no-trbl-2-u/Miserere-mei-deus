/**
 * The quest screen's labels (phase QL1c). The giver's offer, locked and
 * turn-in lines live on the node's payload (`MapEvents/content.ts`), not here;
 * no fallback stands in for a missing one.
 */

/** The mark on a card whose step is turned in and paid (the chain's last card). */
export const QUEST_PAID_MARK = 'PAID';

export const QUEST_ACCEPT_LABEL = 'ACCEPT';
export const QUEST_TURN_IN_LABEL = 'TURN IN';
export const QUEST_LEAVE_LABEL = 'LEAVE';

export function questXpLine(amount: number): string {
    return `+${amount} XP`;
}

/** The ledger line above the next card: "+40 XP · Ruby Signet". */
export function questPaidLine(parts: readonly string[]): string {
    return parts.join(' · ');
}

export function questShillingsLine(amount: number): string {
    return `+${amount} SHILLINGS`;
}

export function questCardPickLine(count: number): string {
    return count === 1 ? 'A card of your choosing' : `A pick of ${count} cards`;
}

export function questCardLine(name: string): string {
    return `The card ${name}`;
}

/** "2/3": a tracker row's short count. */
export function questProgressShort(current: number, required: number): string {
    return `${Math.min(current, required)}/${required}`;
}

/** A `carry` objective's line. */
export function questBringLine(itemName: string): string {
    return `Bring: ${itemName}`;
}

/** The tracker row of a quest whose objectives are all filled. */
export const TRACKER_READY_LINE = 'Ready to turn in';

/**
 * A tracker row's counter ("2/3"), or '' when the objective has a single step
 * (it could only ever read 0/1 or 1/1). T, 2026-11-07: hide it for
 * single-step quests only. The one place this rule lives; the quest panel
 * (154.6) reuses it.
 */
export function questCounterText(current: number, required: number): string {
    return required <= 1 ? '' : questProgressShort(current, required);
}

/** "+2 more". */
export function trackerMoreLine(n: number): string {
    return `+${n} more`;
}

/** What a screen reader calls the tracker's eye, dark and lit. */
export const ERRAND_EYE_LABEL = 'Light the way to this errand';
export const ERRAND_EYE_LIT_LABEL = 'Put out the lamps';

/** The node confirm panel's line over a shut road. */
export const SHUT_ROAD_HEAD = 'THE ROAD IS SHUT';

/** "Held by: <quest>". */
export function shutRoadQuestLine(questName: string): string {
    return `Held by: ${questName}`;
}
