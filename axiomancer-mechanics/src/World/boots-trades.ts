/**
 * What the Gambler's, Lamplighter's and Carrier's Boots do (`boots.ts` holds
 * the pairs and the swap). Pure: the host asks "can it act here", shows the
 * price (`BOOTS_PAIRS[pair].price`) and then uses it.
 *
 *  - GAMBLER: once a map, a normal won fight's cards are thrown back for
 *    `GAMBLER_BOOTS_OFFER` new ones (`gamblerCanRethrow`, `gamblerRethrow`).
 *  - LAMPLIGHTER: both cache offers are named before the choice
 *    (`lamplighterSees`) and a cache pays half its shillings (`cacheShillings`).
 *  - CARRIER: the last village's card shop and equipment counter, dearer, at a
 *    camp (`carrierCounters`). Buying is the village's own rules.
 */

import { rollCombatCardRewards } from '../Combat/combat.rewards';
import type { GameState, OwedCardReward } from '../Game/types';
import type { ResolvedEvent } from './MapEvents/types';
import { CARRIER_BOOTS_MARKUP, GAMBLER_BOOTS_OFFER, bootsUseLeft, isWearingBoots, spendBootsUse } from './boots';
import type { VillageCardShop, VillageEquipmentShop } from './Village/village.types';

// ── Gambler's ────────────────────────────────────────────────────────────────

/**
 * True when the draft on screen can be thrown back: the Gambler's Boots are
 * worn, unused on this map, and the draft is a normal fight's cards (never an
 * elite's reward).
 */
export function gamblerCanRethrow(
    state: Pick<GameState, 'boots' | 'world'>,
    draft: Pick<OwedCardReward, 'offers' | 'upgrade' | 'elite' | 'relicDrop'>,
): boolean {
    return bootsUseLeft(state, 'gambler')
        && !draft.elite && !draft.upgrade && !draft.relicDrop
        && draft.offers.length > 0;
}

/**
 * Throws the draft back: spends this map's use and rolls `GAMBLER_BOOTS_OFFER`
 * cards, none of them one of those thrown. `null` when it cannot be used.
 */
export function gamblerRethrow<S extends Pick<GameState, 'boots' | 'world' | 'player'>>(
    state: S,
    draft: Pick<OwedCardReward, 'offers' | 'upgrade' | 'elite' | 'relicDrop'>,
    rng: () => number,
): { state: S; offers: string[] } | null {
    if (!gamblerCanRethrow(state, draft)) return null;
    const offers = rollCombatCardRewards(state.player, rng, GAMBLER_BOOTS_OFFER + draft.offers.length)
        .filter(id => !draft.offers.includes(id))
        .slice(0, GAMBLER_BOOTS_OFFER);
    return offers.length === 0 ? null : { state: spendBootsUse(state, 'gambler'), offers };
}

// ── Lamplighter's ────────────────────────────────────────────────────────────

/** True when a cache names both its offers before the choice. */
export function lamplighterSees(state: Pick<GameState, 'boots'>): boolean {
    return isWearingBoots(state, 'lamplighter');
}

/** The shillings a cache of `authored` pays the worn pair: half in the Lamplighter's, rounded down. */
export function cacheShillings(state: Pick<GameState, 'boots'>, authored: number): number {
    return isWearingBoots(state, 'lamplighter') ? Math.floor(authored / 2) : authored;
}

// ── Carrier's ────────────────────────────────────────────────────────────────

/** The last village entered this run, with the two counters it resolved with. */
export interface LastVillage {
    nodeId: string;
    villageName: string;
    cardShop?: VillageCardShop;
    equipmentShop?: VillageEquipmentShop;
}

/** `state` with a resolved village as the last one entered; the same reference for any other event. */
export function rememberVillage<S extends Pick<GameState, 'lastVillage'>>(state: S, nodeId: string, event: ResolvedEvent): S {
    if (event.kind !== 'village') return state;
    const { villageName, cardShop, equipmentShop } = event;
    return {
        ...state,
        lastVillage: { nodeId, villageName, ...(cardShop ? { cardShop } : {}), ...(equipmentShop ? { equipmentShop } : {}) },
    };
}

/**
 * The counters the Carrier's Boots bring to a camp, every price
 * `CARRIER_BOOTS_MARKUP` shillings up. `null` when another pair is worn, no
 * village has been entered this run, or that village had neither counter. The
 * host asks only at a camp.
 */
export function carrierCounters(state: Pick<GameState, 'boots' | 'lastVillage'>): LastVillage | null {
    const last = state.lastVillage;
    if (!isWearingBoots(state, 'carrier') || !last || (!last.cardShop && !last.equipmentShop)) return null;
    const dearer = <S extends { price: number }>(shop: S): S => ({ ...shop, price: shop.price + CARRIER_BOOTS_MARKUP });
    return {
        nodeId: last.nodeId,
        villageName: last.villageName,
        ...(last.cardShop ? { cardShop: dearer(last.cardShop) } : {}),
        ...(last.equipmentShop ? { equipmentShop: dearer(last.equipmentShop) } : {}),
    };
}
