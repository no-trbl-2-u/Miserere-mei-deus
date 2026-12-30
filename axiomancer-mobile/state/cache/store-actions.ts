/**
 * Loot-cache-choice encounter ("The Reliquary") — store action glue.
 *
 * The pure engine lives in `axiomancer-mechanics` (World/LootCacheChoice);
 * these wrappers thread the cache node's one irreversible choice — `card`
 * (a rolled reward card) / `item` (a tier-scaled consumable haul + the
 * node's currency) — through the
 * mobile `cache` slice. The engine
 * never reads `GameState`; both candidates (the card to offer, the items to
 * offer) are rolled here, before the session opens, exactly mirroring how
 * `state/rest/store-actions.ts` rolls `deckCardIds` before creating a
 * `RestChoiceSession`.
 */

import type { Character, GameState, Item, LootCacheActionLines } from '@mechanics';

import {
    addRewardCard,
    cacheCardRng,
    chooseLootCacheChoiceOffer as engineChooseOffer,
    claimLootCacheChoiceOutcome as engineClaim,
    createLootCacheChoiceSession,
    patronBootsFee,
    rollCacheReward,
    rollCombatCardRewards,
    takeBothLootCacheOffers,
} from '@mechanics';
import type { CacheLootTier, LootCacheChoiceOfferId, LootCacheChoiceOutcome, LootCacheChoiceSession } from '@mechanics';
import { deckEventPoster, deckEventRunId, deckEventWhere, runDeck, type DeckEventState } from '@/lib/deckEvents';

import { settledPlace } from '../hosted-place';
import { resolveMinigameSeed } from '../minigame-seeds';
import { offerCompletedQuestExtrasAction } from '../quest/store-actions';
import { recordItemGained, recordNodeResolved } from '../run-log';
import { EMPTY_CACHE_SLICE, type AppStore } from '../store';

/**
 * Flag prefix banking a keeper's keepsake. Nothing in the game mints these;
 * saves may still carry them, and `/memoir`'s REMAINS section reads them back.
 */
export const CACHE_KEEPSAKE_FLAG_PREFIX = 'cache-keepsake:';

/**
 * Dev/test seed override (`globalThis.__AXM_CACHE_SEED__`), mirroring
 * the hazard/rest/blacksmith hooks. Seeds both offers: the `item` offer's
 * `rollCacheReward` roll and the `card` offer's draw (`cacheCardRng`, a
 * separate stream of the same seed), so one seed reproduces the whole cache.
 */
declare global {
    // eslint-disable-next-line no-var
    var __AXM_CACHE_SEED__: number | undefined;
}

export interface BeginLootCacheChoiceOptions {
    /** The authored node's currency (offered whole by the `item` branch). */
    currency?: number;
    /** The authored MapEvent one-liner. */
    description?: string | null;
    /** The cache's two action lines. Absent falls back to the cache placeholder. */
    actions?: LootCacheActionLines | null;
    /** Reward depth for the `item` offer's roll — caller derives from the current map. */
    tier?: CacheLootTier;
    seed?: number;
    /** The map node this cache was reached on; the TAKE spends it. */
    arrival?: string | null;
}

/** Start a loot-cache-choice node. One cache at a time. */
export function beginLootCacheChoiceAction(store: AppStore, options: BeginLootCacheChoiceOptions = {}): boolean {
    const state = store.getState();
    if (state.cache?.session) return false;
    const seed = resolveMinigameSeed('cache', options.seed, globalThis.__AXM_CACHE_SEED__);

    const player = (state as unknown as GameState).player;
    const tier = options.tier ?? 'modest';
    const itemCandidates = rollCacheReward({ seed, tier, ...(player ? { carrier: player } : {}) });
    const cardCandidate = rollCombatCardRewards(player as Character, cacheCardRng(seed), 1)[0];

    const session = createLootCacheChoiceSession(seed, {
        cardCandidate,
        itemCandidates,
        currencyCandidate: options.currency ?? 0,
        description: options.description,
        actions: options.actions,
        bothFee: player ? patronBootsFee(state as unknown as GameState) : null,
    });
    store.setState({ cache: { session, arrival: options.arrival ?? null } });
    return true;
}

/**
 * offer -> outcome: the TAKE. Commits ONE offer (the other vanishes) and, in the
 * one write it saves, pays it onto the engine `GameState` and spends the node:
 * `card` appends the rolled card to the deck, `item` appends the rolled items
 * and the currency. Closing the game on the ledger keeps what was taken.
 */
export function chooseLootCacheChoiceOfferAction(store: AppStore, offer: LootCacheChoiceOfferId): void {
    takeCache(store, (s) => engineChooseOffer(s, offer));
}

/** Both offers at once, for the Patron's Boots' fee: paid and spent like a single TAKE. */
export function takeBothLootCacheOffersAction(store: AppStore): void {
    takeCache(store, takeBothLootCacheOffers);
}

function takeCache(store: AppStore, take: (s: LootCacheChoiceSession) => LootCacheChoiceSession): void {
    const slice = store.getState().cache;
    const s = slice?.session;
    if (!s || s.phase !== 'offer') return;
    const taken = take(s);
    const outcome = taken.outcome;
    if (taken.phase !== 'outcome' || !outcome) return;

    const state = store.getState() as unknown as GameState;
    let player: Character = state.player;
    // A single offer fills only its own side of the outcome; `both` fills each.
    if (outcome.rewardCardId) player = addRewardCard(player, outcome.rewardCardId);
    if (outcome.chosen !== 'card') {
        player = {
            ...player,
            inventory: [...player.inventory, ...(outcome.items as Item[])],
            currency: player.currency + outcome.currency - (outcome.fee ?? 0),
        };
    }
    store.setState({
        ...settledPlace({ ...state, player }, 'loot-cache', slice?.arrival),
        cache: { session: taken, arrival: null },
    } as never);
    try {
        store.getState().save();
    } catch {
        // Persistence failures must not strand the player on the ledger.
    }

    postCacheRewardEvent(store, s.cardCandidate, outcome.rewardCardId);
    // The run log: the offer taken, and each item of the haul.
    recordNodeResolved(store, outcome.chosen);
    if (outcome.chosen !== 'card') for (const item of outcome.items as Item[]) recordItemGained(store, item, 'cache');
    offerCompletedQuestExtrasAction(store, state.quests);
}

export interface ClaimLootCacheChoiceResult {
    applied: boolean;
    outcome: LootCacheChoiceOutcome | null;
}

const NOOP_CLAIM: ClaimLootCacheChoiceResult = Object.freeze({
    applied: false,
    outcome: null,
});

/** MOVE ON: closes the ledger of a cache the TAKE already paid. Names what was taken. */
export function claimLootCacheChoiceOutcomeAction(store: AppStore): ClaimLootCacheChoiceResult {
    const s = store.getState().cache?.session;
    if (!s || s.phase !== 'outcome' || !s.outcome) return NOOP_CLAIM;
    const done = engineClaim(s);
    if (done.phase !== 'done') return NOOP_CLAIM;

    store.setState({ cache: EMPTY_CACHE_SLICE });
    return { applied: true, outcome: s.outcome };
}

/** Closes the cache with nothing taken; its node is spent (dev escape). */
export function abandonCacheAction(store: AppStore): void {
    const state = store.getState() as unknown as GameState;
    store.setState({ ...settledPlace(state, 'loot-cache', store.getState().cache?.arrival), cache: EMPTY_CACHE_SLICE } as never);
}

/**
 * The play log (phase BE2e): the cache's one card, taken or passed over for
 * the item haul (a skip), with the deck after the claim. A cache that rolled
 * no card posts nothing.
 */
function postCacheRewardEvent(store: AppStore, cardCandidate: string | undefined, cardId: string | null): void {
    if (typeof cardCandidate !== 'string' || cardCandidate.length === 0) return;
    const state = store.getState() as unknown as DeckEventState;
    void deckEventPoster.post({
        kind: 'cache-reward',
        cardId: cardId === cardCandidate ? cardId : null,
        offered: [cardCandidate],
        deck: runDeck(state),
        where: deckEventWhere(state, 'cache'),
        runId: deckEventRunId(state),
    });
}
