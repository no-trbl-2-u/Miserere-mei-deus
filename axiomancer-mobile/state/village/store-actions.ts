/**
 * Village counters — store action glue.
 *
 * The pure rules live in `axiomancer-mechanics` (`World/Village`): the paid
 * rest, buying one of the card shop's cards, buying a weapon or armor, and
 * paying to remove a card.
 * These wrappers read the pending village event (the hub stays pending while
 * its counters are used) and this visit's record (`event.villageVisit`, absent
 * on a fresh arrival), apply the engine's result to the store, persist it, and
 * return the outcome so the screen can word a refusal. A refused counter
 * writes nothing.
 */

import {
    FRESH_VILLAGE_VISIT,
    buyVillageCard,
    buyVillageEquipment,
    carrierCounters,
    isWearingBoots,
    removeVillageCard,
    restAtVillage,
    rollRestVisit,
    visitorsFor,
    type GameState,
    type VillageVisit,
} from '@mechanics';

import { deckEventPoster, deckEventRunId, deckEventWhere, runDeck, type DeckEventState } from '@/lib/deckEvents';

import type { AppStore } from '../store';
import { closeUnopenableVisitAction } from '../visit/store-actions';

/** What a counter did: `ok` with what it cost, or the reason it was refused. */
export type VillageCounterResult =
    | { ok: true; spent: number }
    | { ok: false; refusal: string };

/**
 * A paid rest's result: what it cost, and the max VITAE it gave back from
 * hazard scars. `visited` means someone came, and nothing is paid or said
 * until the player answers.
 */
export type VillageRestResult =
    | { ok: true; spent: number; scarMended: number; visited?: true }
    | { ok: false; refusal: string };

const NO_VILLAGE: Extract<VillageCounterResult, { ok: false }> = Object.freeze({ ok: false, refusal: 'there is no village here' });

/**
 * The counters in reach and this visit's record: the pending village's, or at a
 * camp the ones the Carrier's Boots bring (card shop and equipment only). Null
 * when neither.
 */
function villageAt(store: AppStore) {
    const state = store.getState();
    const slice = state.event;
    const pending = slice?.pending;
    if (pending?.event.kind === 'village') {
        const { event } = pending;
        return { event, camp: false, visit: slice.villageVisit ?? FRESH_VILLAGE_VISIT };
    }
    const counters = state.rest?.session ? carrierCounters(state as unknown as GameState) : null;
    if (!counters) return null;
    return { event: { ...counters, rest: undefined }, camp: true, visit: state.rest.campVisit ?? FRESH_VILLAGE_VISIT };
}

/** The engine-owned slice the counters read. */
function host(store: AppStore): Pick<GameState, 'player' | 'flags' | 'dying'> {
    const state = store.getState() as unknown as GameState;
    return { player: state.player, flags: state.flags ?? [], dying: state.dying };
}

/** Writes the visit record beside the still-pending village event, or beside the camp. */
function withVisit(store: AppStore, camp: boolean, visit: VillageVisit) {
    return camp
        ? { rest: { ...store.getState().rest, campVisit: visit } }
        : { event: { ...store.getState().event, villageVisit: visit } };
}

/** Persists, never stranding the player on a failed write. */
function persist(store: AppStore): void {
    try {
        store.getState().save();
    } catch {
        // Persistence failures must not strand the player at the counter.
    }
}

/**
 * Rests at the village: 25% of max VITAE for the rest price, once per visit.
 * Mends a hazard's scar and clears `dying`, as a rest node's heal does.
 *
 * Someone may come (`rollRestVisit`). Then only the night is taken (the
 * village's one rest is used): the price, the heal and `dying` wait for the
 * answer.
 */
export function restAtVillageAction(store: AppStore): VillageRestResult {
    const at = villageAt(store);
    if (!at?.event.rest) return NO_VILLAGE;
    const result = restAtVillage(host(store), at.visit);
    if (!result.ok) return { ok: false, refusal: result.refusal };
    closeUnopenableVisitAction(store);
    const state = store.getState() as unknown as GameState;
    const map = state.world.currentMap;
    const night = rollRestVisit(state, {
        nodeId: map.currentNode,
        place: 'village',
        roster: visitorsFor(map.name),
        healAmount: result.state.player.health - state.player.health,
        price: result.spent,
        quiet: isWearingBoots(state, 'quiet'),
    });
    store.setState({
        ...(night.visit
            ? {}
            : {
                player: result.state.player,
                flags: result.state.flags,
                // An explicit undefined: the store's set() merges.
                dying: result.state.dying,
            }),
        ...(night.state.visitors ? { visitors: night.state.visitors } : {}),
        ...withVisit(store, at.camp, result.visit),
    } as never);
    persist(store);
    if (night.visit) return { ok: true, spent: 0, scarMended: 0, visited: true };
    return { ok: true, spent: result.spent, scarMended: result.scarMended };
}

/** Buys one of the card shop's cards; it joins the deck as a reward card does. */
export function buyVillageCardAction(store: AppStore, cardId: string): VillageCounterResult {
    const at = villageAt(store);
    if (!at?.event.cardShop) return NO_VILLAGE;
    const result = buyVillageCard(host(store), at.visit, at.event.cardShop, cardId);
    if (!result.ok) return { ok: false, refusal: result.refusal };
    store.setState({ player: result.state.player, ...withVisit(store, at.camp, result.visit) } as never);
    persist(store);
    return { ok: true, spent: result.spent };
}

/** Buys one of the equipment counter's pieces; it enters the satchel unworn. */
export function buyVillageEquipmentAction(store: AppStore, pieceId: string): VillageCounterResult {
    const at = villageAt(store);
    if (!at?.event.equipmentShop) return NO_VILLAGE;
    const result = buyVillageEquipment(host(store), at.visit, at.event.equipmentShop, pieceId);
    if (!result.ok) return { ok: false, refusal: result.refusal };
    store.setState({ player: result.state.player, ...withVisit(store, at.camp, result.visit) } as never);
    persist(store);
    return { ok: true, spent: result.spent };
}

/** Removes one copy of a card from the deck for the escalating removal price. */
export function removeVillageCardAction(store: AppStore, cardId: string): VillageCounterResult {
    const at = villageAt(store);
    // No card removal at a camp: the boots bring the two shop counters only.
    if (!at?.event.cardShop || at.camp) return NO_VILLAGE;
    const result = removeVillageCard(host(store), at.visit, cardId);
    if (!result.ok) return { ok: false, refusal: result.refusal };
    store.setState({ player: result.state.player, flags: result.state.flags } as never);
    persist(store);
    postRemoveEvent(store, cardId);
    return { ok: true, spent: result.spent };
}

/**
 * The play log (phase BE2e): the card removed at the village, with the deck
 * after the removal.
 */
function postRemoveEvent(store: AppStore, cardId: string): void {
    const state = store.getState() as unknown as DeckEventState;
    void deckEventPoster.post({
        kind: 'remove',
        cardId,
        offered: null,
        deck: runDeck(state),
        where: deckEventWhere(state, 'village'),
        runId: deckEventRunId(state),
    });
}
