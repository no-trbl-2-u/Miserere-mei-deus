/**
 * Night visitors: the results that move cards, shillings, flasks and gear.
 * Each reuses the deck, purse or satchel rule the rest of the game reads; a
 * handler answers `cannot` when nothing would change, and the result's
 * `second` runs instead.
 */

import { removeCardFromCombatDeck, MIN_COMBAT_DECK_SIZE } from '../../Cards/card.removal';
import { replaceCard } from '../../Cards/card.engine';
import { isUpgradedCardId, nextUpgradeId, upgradableCardIds } from '../../Cards/card-upgrades';
import type { Character } from '../../Character/types';
import { buildCombatDeck } from '../../Combat/combat.deck';
import { addRewardCard, rollCombatCardRewards, rollEliteUpgrade } from '../../Combat/combat.rewards';
import { getConsumableById } from '../../Items/consumable.library';
import { equipmentDropPool, rollEquipmentDrop } from '../../Items/equipment-drop';
import { grantItem } from '../../Items/item-grant';
import type { VisitResultHandler, VisitResultHandlers } from './restvisit.results';
import type { VisitChip, VisitHost } from './restvisit.types';

/** The small flask a visitor gives or sells. */
export const VISIT_FLASK_ID = 'minor-healing-potion';

function done<S extends VisitHost>(state: S, player: Character, chips: readonly VisitChip[]) {
    return { status: 'done' as const, state: { ...state, player }, chips };
}

/** The player said no: nothing changes and nothing else is asked. */
function declined<S extends VisitHost>(state: S) {
    return { status: 'done' as const, state, chips: [] };
}

function pickOne(ids: readonly string[], rng: () => number): string {
    return ids[Math.min(Math.floor(rng() * ids.length), ids.length - 1)]!;
}

/** One copy leaves the deck. A visit is free, so the shop's removal price stays where it was. */
function withoutCard(player: Character, cardId: string): Character | null {
    const removal = removeCardFromCombatDeck(player, cardId);
    return removal.ok ? { ...removal.player, cardRemovals: player.cardRemovals } : null;
}

const freeCard: VisitResultHandler<'free-card'> = (state, result, { rng, pick }) => {
    const offered = rollCombatCardRewards(state.player, rng)
        .map(id => (result.upgraded ? nextUpgradeId(id) ?? id : id));
    if (offered.length === 0) return { status: 'cannot' };
    if (pick?.skip) return declined(state);
    const cardId = pick?.cardId;
    if (cardId === undefined || !offered.includes(cardId)) {
        return { status: 'ask', ask: { kind: 'free-card', cardIds: offered } };
    }
    return done(state, addRewardCard(state.player, cardId), [{ kind: 'free-card', gained: true, cardId }]);
};

const removeCard: VisitResultHandler<'remove-card'> = (state, result, { pick }) => {
    const deck = buildCombatDeck(state.player);
    if (deck.length <= MIN_COMBAT_DECK_SIZE) return { status: 'cannot' };
    if (pick?.skip) return declined(state);
    const cardId = pick?.cardId;
    const player = cardId === undefined ? null : withoutCard(state.player, cardId);
    if (player === null) return { status: 'ask', ask: { kind: 'remove-card', cardIds: [...new Set(deck)] } };
    const step = done(state, player, [{ kind: 'remove-card', gained: false, cardId }]);
    // The next pick has no second result: something has already been removed.
    return result.count > 1
        ? { ...step, then: { kind: 'remove-card', count: result.count - 1 } }
        : step;
};

const loseCard: VisitResultHandler<'lose-card'> = (state, _result, { rng }) => {
    const deck = buildCombatDeck(state.player);
    if (deck.length === 0) return { status: 'cannot' };
    const cardId = pickOne(deck, rng);
    const player = withoutCard(state.player, cardId);
    if (player === null) return { status: 'cannot' };
    return done(state, player, [{ kind: 'lose-card', gained: false, cardId }]);
};

const upgrade: VisitResultHandler<'upgrade'> = (state, result, { rng, pick }) => {
    const upgradable = upgradableCardIds(buildCombatDeck(state.player));
    if (upgradable.length === 0) return { status: 'cannot' };
    if (result.choose === 'pick' && pick?.skip) return declined(state);
    const cardId = result.choose === 'random'
        ? rollEliteUpgrade(state.player, rng)?.fromCardId
        : pick?.cardId;
    const toCardId = cardId !== undefined && upgradable.includes(cardId) ? nextUpgradeId(cardId) : undefined;
    if (cardId === undefined || toCardId === undefined) {
        return result.choose === 'random'
            ? { status: 'cannot' }
            : { status: 'ask', ask: { kind: 'upgrade', cardIds: upgradable } };
    }
    return done(state, replaceCard(state.player, cardId, toCardId), [
        { kind: 'upgrade', gained: true, cardId, toCardId },
    ]);
};

const loseUpgrade: VisitResultHandler<'lose-upgrade'> = (state, _result, { rng }) => {
    const upgraded = buildCombatDeck(state.player).filter(isUpgradedCardId);
    if (upgraded.length === 0) return { status: 'cannot' };
    const cardId = pickOne(upgraded, rng);
    const toCardId = cardId.slice(0, -1);
    return done(state, replaceCard(state.player, cardId, toCardId), [
        { kind: 'lose-upgrade', gained: false, cardId, toCardId },
    ]);
};

const shillings: VisitResultHandler<'shillings'> = (state, result) => {
    const currency = Math.max(0, state.player.currency + result.amount);
    const moved = currency - state.player.currency;
    if (moved === 0) return { status: 'cannot' };
    return done(state, { ...state.player, currency }, [
        { kind: 'shillings', gained: moved > 0, amount: Math.abs(moved) },
    ]);
};

const vitaeLoss: VisitResultHandler<'vitae-loss'> = (state, result) => {
    const lost = Math.min(Math.round(state.player.maxHealth * result.percent / 100), state.player.health - 1);
    if (lost <= 0) return { status: 'cannot' };
    return done(state, { ...state.player, health: state.player.health - lost }, [
        { kind: 'vitae-loss', gained: false, amount: lost },
    ]);
};

/** A sale's price, taken from the purse, with its chip. A gift costs nothing. */
function pay(player: Character, price: number | undefined): { player: Character; chips: VisitChip[] } {
    if (price === undefined) return { player, chips: [] };
    return {
        player: { ...player, currency: player.currency - price },
        chips: [{ kind: 'shillings', gained: false, amount: price }],
    };
}

/** A sale waits until the player buys (and can pay) or declines. */
function unsold(player: Character, price: number | undefined, buy: boolean | undefined): boolean {
    return price !== undefined && (buy !== true || player.currency < price);
}

const flask: VisitResultHandler<'flask'> = (state, result, { pick }) => {
    const item = getConsumableById(VISIT_FLASK_ID);
    if (item === undefined) return { status: 'cannot' };
    if (result.price !== undefined && pick?.skip) return declined(state);
    if (unsold(state.player, result.price, pick?.buy)) {
        return { status: 'ask', ask: { kind: 'flask', itemId: item.id, price: result.price! } };
    }
    const paid = pay(state.player, result.price);
    const { character } = grantItem(paid.player, { ...item, quantity: result.count });
    return done(state, character, [
        ...paid.chips,
        { kind: 'flask', gained: true, itemId: item.id, amount: result.count },
    ]);
};

const equipment: VisitResultHandler<'equipment'> = (state, result, { rng, pick }) => {
    const pool = equipmentDropPool(state.player)
        .filter(piece => result.slot === undefined || piece.slot === result.slot);
    const piece = rollEquipmentDrop(state.player, rng, 1, pool);
    if (piece === null) return { status: 'cannot' };
    if (result.price !== undefined && pick?.skip) return declined(state);
    if (unsold(state.player, result.price, pick?.buy)) {
        return { status: 'ask', ask: { kind: 'equipment', itemId: piece.id, price: result.price! } };
    }
    const paid = pay(state.player, result.price);
    const { character } = grantItem(paid.player, piece);
    return done(state, character, [...paid.chips, { kind: 'equipment', gained: true, itemId: piece.id }]);
};

export const CARD_RESULT_HANDLERS = {
    'free-card': freeCard,
    'remove-card': removeCard,
    'lose-card': loseCard,
    upgrade,
    'lose-upgrade': loseUpgrade,
    shillings,
    'vitae-loss': vitaeLoss,
    flask,
    equipment,
} satisfies VisitResultHandlers;
