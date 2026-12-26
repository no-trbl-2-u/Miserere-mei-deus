/**
 * The spared end screen: the gift mercy gave, pictured and named, the words
 * under the card not taken, and the journal entry the spare opened. The roll
 * itself is engine truth (`rollSpareReward`).
 *
 * The card not taken has no id here, and none anywhere: a spare rolls no card
 * reward, so nothing can say what it was.
 */

import {
    getCard, isEliteEnemy,
    type CombatEncounterState, type Enemy, type MercyLines, type SpareReward,
} from '@mechanics';

import { foldGoods } from '@/state/presenters/cache.engine';
import { cardVMsFor, type CardStatsPlayer, type CombatCardVM } from '@/state/presenters/combat-encounter.engine';
import type { InventoryCategory } from '@/state/presenters/inventory.engine';
import {
    SPARED_LEFT_A11Y, SPARED_LEFT_ELITE_A11Y, SPARED_LEFT_ELITE_LABEL, SPARED_LEFT_LABEL,
    spareCardA11y, spareCardValue, spareGiftA11yLabel, spareJournalLabel, spareShillingsA11y, spareShillingsValue,
} from '@/state/presenters/mercy-check.copy';

/** One line on the end screen. */
export interface SpareSummaryLine {
    readonly key: string;
    readonly label: string;
    readonly value: string;
}

function cardName(cardId: string): string {
    return getCard(cardId)?.name ?? cardId;
}

/** What a rolled result reads as. */
export function spareRewardValue(reward: SpareReward): string {
    switch (reward.kind) {
        case 'shillings':
            return spareShillingsValue(reward.amount);
        case 'consumable':
        case 'gear':
        case 'relic':
            return reward.item.name;
        case 'upgrade':
        case 'transform':
            return spareCardValue(cardName(reward.fromCardId), cardName(reward.toCardId));
    }
}

/** The gift's picture: the item's own, a small heap of coins, or the new card's face. */
export type SpareGiftPicture =
    | { readonly kind: 'item'; readonly itemId: string; readonly category: InventoryCategory; readonly sub: string | null }
    | { readonly kind: 'shillings' }
    | { readonly kind: 'card'; readonly card: CombatCardVM };

/** What the spared end's panel draws and says. */
export interface SpareGiftVM {
    readonly picture: SpareGiftPicture;
    /** The words under the gift. */
    readonly name: string;
    /** What a screen reader hears for the gift. */
    readonly giftLabel: string;
    /** The words under the face-down card. */
    readonly leftName: string;
    /** What a screen reader hears for it. */
    readonly leftLabel: string;
}

/** The face-down card's time, in milliseconds: how long it lies, then how long it burns. */
export const SPARED_BURN = { lieMs: 3000, burnMs: 1400 } as const;

function giftPicture(reward: SpareReward, player: CardStatsPlayer | null | undefined): SpareGiftPicture {
    switch (reward.kind) {
        case 'shillings':
            return { kind: 'shillings' };
        case 'consumable':
        case 'gear':
        case 'relic': {
            const good = foldGoods([reward.item])[0]!;
            return { kind: 'item', itemId: good.itemId, category: good.category, sub: good.sub };
        }
        case 'upgrade':
        case 'transform': {
            const card = cardVMsFor(player, [reward.toCardId])[0];
            // An id the library no longer holds still shows an item mark over its name.
            return card ? { kind: 'card', card } : { kind: 'item', itemId: reward.toCardId, category: 'material', sub: null };
        }
    }
}

function giftWords(reward: SpareReward): string {
    switch (reward.kind) {
        case 'shillings':
            return spareShillingsA11y(reward.amount);
        case 'upgrade':
        case 'transform':
            return spareCardA11y(cardName(reward.fromCardId), cardName(reward.toCardId));
        case 'consumable':
        case 'gear':
        case 'relic':
            return reward.item.name;
    }
}

/**
 * The spared end's panel for a rolled reward.
 *
 * @param reward - what the Spare table paid.
 * @param foe - the spared foe: an elite's finish may give a relic, so its words name no card.
 * @param player - the saved player, so a gifted card prints the numbers the next fight will use.
 */
export function spareGiftVM(reward: SpareReward, foe: Pick<Enemy, 'difficulty'>, player?: CardStatsPlayer | null): SpareGiftVM {
    const elite = isEliteEnemy(foe);
    return {
        picture: giftPicture(reward, player),
        name: spareRewardValue(reward),
        giftLabel: spareGiftA11yLabel(giftWords(reward)),
        leftName: elite ? SPARED_LEFT_ELITE_LABEL : SPARED_LEFT_LABEL,
        leftLabel: elite ? SPARED_LEFT_ELITE_A11Y : SPARED_LEFT_A11Y,
    };
}

/** The lines a spared fight adds to its end screen: the journal entry it opened, if it opened one. */
export function spareSummaryLines(journalTitle?: string): readonly SpareSummaryLine[] {
    return journalTitle ? [{ key: 'journal', label: spareJournalLabel, value: journalTitle }] : [];
}

/**
 * The foe's own line for the choice made at the mercy check. Only an answered
 * check has one: no check, a prompt still open, or a foe with no lines gives none.
 */
export function mercyLineFor(
    lines: MercyLines | undefined,
    mercyCheck: CombatEncounterState['mercyCheck'],
): string | undefined {
    if (mercyCheck === 'spared') return lines?.spare;
    if (mercyCheck === 'finished') return lines?.finish;
    return undefined;
}
