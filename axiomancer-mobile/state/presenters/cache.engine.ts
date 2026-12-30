/**
 * Loot-cache-choice presenter — maps the engine session (`axiomancer-mechanics`
 * World/LootCacheChoice) onto a render-ready view-model. Pure: no store
 * writes, no rolls, no rule decisions.
 *
 * Both offers are always enabled — unlike `RestChoiceOffer`, nothing
 * here can be unaffordable or capped, so there is no `disabledReason` to
 * shape.
 *
 * Each offer carries its ACTION line — what you do on the adventure to earn
 * that side — and nothing about the reward: no card face, no
 * goods chips, no generic "straight into the deck" blurb. The line is the
 * cache node's own data; a cache T has not written yet carries the
 * cache placeholder (`CACHE_ACTION_PLACEHOLDER`). The rewards are unchanged and still paid, and the
 * outcome ledger after the pick still names them. The one exception is the
 * Lamplighter's Boots, which name what each side holds before the choice.
 */

import { CACHE_ACTION_PLACEHOLDER, buildCombatDeck, getCardById, lamplighterSees } from '@mechanics';
import type { Character, Consumable, Equipment, Item, LootCacheChoiceOfferId, LootCacheChoiceSession } from '@mechanics';
import { getItemSprite } from '@/components/icons/item-sprites';
import type { AppStoreState } from '@/state/store';
import type { CacheMoment } from '@/assets/images/treasure/cache-pictures';
import {
    CACHE_CHOICE_OFFER_LABEL, CACHE_CHOICE_TITLE, cacheBothOutcomeLabel, cacheBothTitle,
    cacheGoodHealLine, cacheHoldsLine, cachePurseLine, cacheTakeBothLabel,
} from './cache.copy';
import { cardVMsFor, type CombatCardVM } from './combat-encounter.engine';
import type { InventoryCategory } from './inventory.engine';
import { equipmentEffectLine } from './equipment-effect-line';
import { heldLane, type HeldLane } from './lane-set.engine';

// ---------------------------------------------------------------------------
// VM shapes
// ---------------------------------------------------------------------------

export interface CacheChoiceOfferVM {
    id: LootCacheChoiceOfferId;
    label: string;
    /** What you do to earn this side, from the node's data; the cache placeholder when unwritten. */
    action: string;
    /** What this side holds, named only in the Lamplighter's Boots; absent otherwise. */
    holds?: string;
}

/** One good taken: its icon key, its name, and one line saying what it does. */
export interface CacheGoodVM {
    itemId: string;
    name: string;
    /** The item id when it has a sprite (`getItemSprite`), else `null` (the glyph chain draws). */
    spriteKey: string | null;
    /** The glyph's category and sub label (`ItemGlyph`), for an item with no sprite. */
    category: InventoryCategory;
    sub: string | null;
    /** What it does, from the item's own numbers; `null` when it has no effect to word. */
    line: string | null;
    /** How many of this item were taken; identical items fold into one row. */
    count: number;
}

export interface CacheChoiceOutcomeVM {
    chosen: LootCacheChoiceOfferId | 'both';
    label: string;
    /** The picture moment the band wears: `goods` or `card`. */
    moment: CacheMoment;
    /** The one card taken, in the one card face; set iff `chosen === 'card'` and the card exists. */
    card: CombatCardVM | null;
    /** The card's lane and how many of it the deck held before the take; `null` with no card or no lane. */
    held: HeldLane | null;
    /** One row per item taken; empty for a card. */
    goods: readonly CacheGoodVM[];
    /** The purse with the take paid. The TAKE pays as it is chosen, so this is the player's own purse. */
    purseAfter: number;
    /** Set iff `chosen === 'card'`. */
    cardName: string | null;
    /** Non-empty iff `chosen === 'item'`. */
    itemNames: readonly string[];
    /** >0 iff `chosen === 'item'`. */
    currency: number;
}

export interface CacheChoiceVM {
    active: boolean;
    phase: LootCacheChoiceSession['phase'] | 'none';
    offers: readonly CacheChoiceOfferVM[];
    /** The choice screen's title: it names the fee when both can be taken. */
    title: string;
    /** The label of the take-both button, or `null` when only one may be taken. */
    takeBoth: string | null;
    outcome: CacheChoiceOutcomeVM | null;
    /** The picture moment: `choice` on the offer, else the outcome's. */
    moment: CacheMoment;
    /** The purse the bar shows: the player's own, which a TAKE of the goods has already filled. */
    purse: number;
    /** The authored MapEvent one-liner — the cache's flavour line; `null` when the node authored none. */
    description: string | null;
}

// ---------------------------------------------------------------------------
// Composition
// ---------------------------------------------------------------------------

const OFFER_IDS: readonly LootCacheChoiceOfferId[] = Object.freeze(['card', 'item']);

/** What one offer holds, in names: the card, or the goods and the shillings. */
function holdsLine(s: LootCacheChoiceSession, id: LootCacheChoiceOfferId): string {
    if (id === 'card') return cacheHoldsLine([getCardById(s.cardCandidate)?.name ?? s.cardCandidate]);
    const goods = foldGoods(s.itemCandidates).map(g => (g.count > 1 ? `${g.name} \u00d7${g.count}` : g.name));
    return cacheHoldsLine(s.currencyCandidate > 0 ? [...goods, cachePurseLine(s.currencyCandidate)] : goods);
}

function offersFor(s: LootCacheChoiceSession, sees: boolean): readonly CacheChoiceOfferVM[] {
    return OFFER_IDS.map(id => ({
        id,
        label: CACHE_CHOICE_OFFER_LABEL[id],
        // A session persisted without action lines falls back to the placeholder.
        action: s.actions?.[id]?.trim() || CACHE_ACTION_PLACEHOLDER,
        ...(sees ? { holds: holdsLine(s, id) } : {}),
    }));
}

const EMPTY_VM: CacheChoiceVM = Object.freeze({
    active: false,
    phase: 'none',
    offers: Object.freeze([]),
    title: CACHE_CHOICE_TITLE,
    takeBoth: null,
    outcome: null,
    moment: 'choice',
    purse: 0,
    description: null,
});

function goodLine(item: Item): string | null {
    if (item.category === 'equipment') return equipmentEffectLine(item.effect) ?? null;
    if (item.category === 'consumable') {
        const c = item as Consumable;
        if ((c.healAmount ?? 0) > 0) return cacheGoodHealLine(c.healAmount!, c.healAmountBelowHalf);
    }
    return item.description || null;
}

const SLOT_SUB: Record<string, string> = { weapon: 'Weapon', armor: 'Armor', relic: 'Relic' };

function goodVM(item: Item): CacheGoodVM {
    return {
        itemId: item.id,
        name: item.name,
        spriteKey: getItemSprite(item.id) === null ? null : item.id,
        category: item.category === 'equipment' ? 'equipment' : 'consumable',
        sub: item.category === 'equipment' ? SLOT_SUB[(item as Equipment).slot] ?? null : null,
        line: goodLine(item),
        count: 1,
    };
}

/** One row per distinct item, in first-seen order, with the count of each. */
export function foldGoods(items: readonly Item[]): CacheGoodVM[] {
    const rows = new Map<string, CacheGoodVM>();
    for (const item of items) {
        const row = rows.get(item.id);
        if (row) row.count += 1;
        else rows.set(item.id, goodVM(item));
    }
    return [...rows.values()];
}

/** The deck as it was before the TAKE, which adds the card in the same step as the choice. */
function deckBefore(player: Character | null | undefined, takenCardId: string): string[] {
    const deck = player ? buildCombatDeck(player) : [];
    const at = deck.lastIndexOf(takenCardId);
    return at < 0 ? deck : deck.filter((_, i) => i !== at);
}

export function selectHasActiveCache(state: Pick<AppStoreState, 'cache'>): boolean {
    return state.cache?.session != null;
}

export function selectCacheVM(state: Pick<AppStoreState, 'cache'> & Partial<Pick<AppStoreState, 'player' | 'boots'>>): CacheChoiceVM {
    const s = state.cache?.session;
    if (!s) return EMPTY_VM;

    const purse = state.player?.currency ?? 0;
    const o = s.outcome;
    const outcome: CacheChoiceOutcomeVM | null = o === null ? null : {
        chosen: o.chosen,
        label: o.chosen === 'both' ? cacheBothOutcomeLabel(o.fee ?? 0) : CACHE_CHOICE_OFFER_LABEL[o.chosen],
        moment: o.chosen === 'item' ? 'goods' : 'card',
        card: o.rewardCardId === null ? null : (cardVMsFor(state.player, [o.rewardCardId])[0] ?? null),
        held: o.rewardCardId === null ? null : heldLane(o.rewardCardId, deckBefore(state.player, o.rewardCardId)),
        goods: foldGoods(o.items),
        purseAfter: purse,
        cardName: o.rewardCardId === null ? null : (getCardById(o.rewardCardId)?.name ?? o.rewardCardId),
        itemNames: o.items.map(i => i.name),
        currency: o.currency,
    };

    return {
        active: true,
        phase: s.phase,
        offers: offersFor(s, lamplighterSees(state)),
        title: s.bothFee == null ? CACHE_CHOICE_TITLE : cacheBothTitle(s.bothFee),
        takeBoth: s.bothFee == null ? null : cacheTakeBothLabel(s.bothFee),
        outcome,
        moment: outcome ? outcome.moment : 'choice',
        purse,
        description: s.description,
    };
}
