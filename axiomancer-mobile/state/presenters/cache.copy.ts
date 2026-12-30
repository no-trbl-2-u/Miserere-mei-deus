/**
 * Loot-cache-choice screen copy. The title says what the choice costs; the rest is plain, same doctrine as `rest.copy.ts`.
 *
 * The choice screen says what you DO, never what you get: no
 * eyebrow, no "node is spent" line, no reward words. Each choice's own line
 * is the cache node's data, not copy — it lives on the MapEvent payload and
 * arrives through the session (`CacheChoiceOfferVM.action`).
 */

import type { LootCacheChoiceOfferId } from '@mechanics';

export const CACHE_CHOICE_TITLE = 'TAKE ONE, LEAVE THE OTHER';

export const CACHE_CHOICE_OFFER_LABEL: Record<LootCacheChoiceOfferId, string> = Object.freeze({
    card: 'TAKE A CARD',
    item: 'TAKE THE GOODS',
});

/** The title when the Patron's Boots can pay for both offers. */
export function cacheBothTitle(fee: number): string {
    return `ONE, OR BOTH FOR ${fee} SHILLINGS`;
}

export function cacheTakeBothLabel(fee: number): string {
    return `TAKE BOTH \u00b7 ${fee} SHILLINGS`;
}

/** The settled ledger's line for both offers. */
export function cacheBothOutcomeLabel(fee: number): string {
    return `TOOK BOTH \u00b7 PAID ${fee} SHILLINGS`;
}

export const CACHE_OUTCOME_EYEBROW = 'SETTLED';
export const CACHE_OUTCOME_CLAIM_LABEL = 'MOVE ON';
/** The brass button at the right end of each choice row. */
export const CACHE_CHOICE_TAKE_LABEL = 'TAKE';

/** The purse in the top bar: "15 shillings". */
export function cachePurseLine(shillings: number): string {
    return `${shillings} shillings`;
}

/** `+ NAME`, or `+ NAME ×2` when `count` identical items were taken. */
export function cacheOutcomeItemChip(itemName: string, count = 1): string {
    const chip = `+ ${itemName.toUpperCase()}`;
    return count > 1 ? `${chip} \u00d7${count}` : chip;
}

export function cacheOutcomeCurrencyChip(currency: number): string {
    return `+${currency} SHILLINGS`;
}

/** A potion's line in the inventory's terms: "Heal 20 VITAE · 30 below half VITAE". */
export function cacheGoodHealLine(heal: number, belowHalf?: number): string {
    const base = `Heal ${heal} VITAE`;
    return belowHalf && belowHalf > 0 ? `${base} · ${belowHalf} below half VITAE` : base;
}

/** The Lamplighter's Boots: what one side of the cache holds. */
export function cacheHoldsLine(names: readonly string[]): string {
    return `Holds: ${names.length > 0 ? names.join(', ') : 'nothing'}`;
}
