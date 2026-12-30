/**
 * Rest-choice encounter — store action glue.
 *
 * The pure engine lives in `axiomancer-mechanics` (World/RestChoice); these
 * wrappers thread a rest node's one irreversible choice — `rest` (free,
 * flat 25% heal) / `upgrade` (free, one card upgraded) — through the mobile
 * `rest` slice and, at claim, apply the settled ledger to the real
 * `GameState`: heal, the upgraded copy, the scar mend, and the act's fought
 * elites brought back (`respawnElites`, phase ER1). Card removal is a
 * village counter (`state/village/`).
 */

import type { GameState } from '@mechanics';

import {
    closeRestVisit,
    openRestVisit,
    visitorsFor,
    buildCombatDeck,
    campUpgradeBarred,
    cancelRestChoiceUpgrade as engineCancelUpgrade,
    chooseRestChoiceOffer as engineChooseOffer,
    claimRestChoiceOutcome as engineClaim,
    createRestChoiceSession,
    DEFAULT_REST_SHELTER,
    mendHazardScar,
    payCampPrice,
    pickRestChoiceUpgrade as engineUpgrade,
    replaceCard,
    respawnElites,
    rollRestVisit,
    restByWardenBoots,
    isWearingBoots,
} from '@mechanics';
import type {
    Character,
    EliteNodeRef,
    RestChoiceOfferId,
    RestChoiceSession,
    RestShelter,
    VisitorState,
} from '@mechanics';

import { settledPlace } from '../hosted-place';
import { resolveMinigameSeed } from '../minigame-seeds';
import { eliteReturnLines } from '../presenters/elite-returns';
import { offerCompletedQuestExtrasAction } from '../quest/store-actions';
import { recordDeckUpgrade, recordNodeResolved } from '../run-log';
import { closeUnopenableVisitAction } from '../visit/store-actions';
import { EMPTY_REST_SLICE, type AppStore, type MobileRestSlice } from '../store';

/**
 * Flag prefix banking a held dream / watchful find. Nothing in the game
 * writes these; saves may still carry them, and `/memoir`'s REMAINS
 * section reads them back.
 */
export const REST_KEEPSAKE_FLAG_PREFIX = 'night-keepsake:';

/**
 * Dev/test seed override (`globalThis.__AXM_REST_SEED__`), mirroring the
 * hazard/gathering/cache/blacksmith hooks.
 */
declare global {
    // eslint-disable-next-line no-var
    var __AXM_REST_SEED__: number | undefined;
}

function setSession(store: AppStore, session: RestChoiceSession | null): void {
    store.setState((prev) => ({ rest: { ...prev.rest, session } }));
}

export interface BeginRestOptions {
    seed?: number;
    /**
     * Authored shelter class from the map-event payload.
     * Defaults to `'camp'`; an `'inn'` words the night as a bed.
     */
    shelter?: RestShelter;
    /** The authored MapEvent one-liner (`ResolvedEvent.description`). */
    description?: string | null;
    /** The node's dream line for the night screen (ET1c). */
    dream?: string | null;
    /** The map node this rest was reached on; the claim spends it. */
    arrival?: string | null;
}

/** Start a rest node from the player's current stats. One node at a time. */
export function beginRestAction(store: AppStore, options: BeginRestOptions = {}): boolean {
    const state = store.getState() as unknown as GameState;
    if (store.getState().rest?.session) return false;
    const seed = resolveMinigameSeed('rest', options.seed, globalThis.__AXM_REST_SEED__);
    const player = state.player;
    const session = createRestChoiceSession(seed, {
        shelter: options.shelter ?? DEFAULT_REST_SHELTER,
        maxHealth: player.maxHealth,
        health: player.health,
        currency: player.currency,
        deckCardIds: buildCombatDeck(player),
        description: options.description,
        dream: options.dream,
        upgradeBarred: campUpgradeBarred(state),
    });
    store.setState({ rest: { session, arrival: options.arrival ?? null } });
    return true;
}

/**
 * The Warden's Boots: opens the used camp underfoot again, spending this map's
 * rest and owing the next won fight's wage, and saves. The caller resolves the
 * node to bring up the rest screen. False when the boots cannot here.
 */
export function openWardenCampAction(store: AppStore): boolean {
    const state = store.getState() as unknown as GameState;
    const next = restByWardenBoots(state);
    if (next === state) return false;
    store.setState({ boots: next.boots, world: next.world } as never);
    try {
        store.getState().save();
    } catch {
        // Persistence failures must not strand the player at the camp.
    }
    return true;
}

/**
 * offer -> outcome | upgrade-pick.
 *
 * REST is a night slept, so someone may come (`rollRestVisit`). A visitor
 * claims the night at once, with no heal: the node is spent and saved, and
 * the heal waits for the answer. With nobody, the counted night rides the
 * slice to the claim, so closing before it rolls the same again.
 *
 * `undisturbed` is the dev SKIP EVENT's: a rest nobody can come to.
 */
export function chooseRestChoiceOfferAction(
    store: AppStore,
    offer: RestChoiceOfferId,
    { undisturbed = false }: { undisturbed?: boolean } = {},
): void {
    const slice = store.getState().rest ?? EMPTY_REST_SLICE;
    const s = slice.session;
    if (!s) return;
    const session = engineChooseOffer(s, offer);
    // An answered visit is left for the claim, which closes it and pays no
    // second heal.
    const unanswered = (store.getState() as unknown as GameState).visitors?.open?.answered === undefined;
    if (session.outcome?.chosen === 'rest' && unanswered) closeUnopenableVisitAction(store);
    const open = (store.getState() as unknown as GameState).visitors?.open;
    // A visit already open is the claim's to settle, not a new night.
    if (open || undisturbed || session.phase !== 'outcome' || session.outcome?.chosen !== 'rest') {
        setSession(store, session);
        return;
    }
    const state = store.getState() as unknown as GameState;
    const map = state.world.currentMap;
    const night = rollRestVisit(state, {
        nodeId: slice.arrival ?? map.currentNode,
        place: 'camp',
        roster: visitorsFor(map.name),
        healAmount: session.outcome.healed,
        price: 0,
        quiet: isWearingBoots(state, 'quiet'),
    });
    if (night.visit === null) {
        store.setState({ rest: { ...slice, session, visitors: night.state.visitors } });
        return;
    }
    settleNight(store, { ...slice, session }, { chosen: 'rest', visitors: night.state.visitors });
}

/** upgrade-pick -> outcome. `cardId` must be one of `session.upgradableCardIds`. */
export function pickRestChoiceUpgradeAction(store: AppStore, cardId: string): void {
    const s = store.getState().rest?.session;
    if (!s) return;
    setSession(store, engineUpgrade(s, cardId));
}

/** upgrade-pick -> offer: the rest site's way back out of the picker. */
export function cancelRestChoiceUpgradeAction(store: AppStore): void {
    const s = store.getState().rest?.session;
    if (!s) return;
    setSession(store, engineCancelUpgrade(s));
}

export interface ClaimRestChoiceResult {
    applied: boolean;
    chosen: RestChoiceOfferId | null;
    healed: number;
    /** The upgraded id now in the deck (`<id>+`), or null when no upgrade was taken. */
    upgradedToCardId: string | null;
    /** Max-VITAE mended back from hazard scars (any rest, inn or camp). */
    scarMended: number;
    /** The act's elite nodes the night brought back (`respawnElites`). */
    respawnedElites: readonly EliteNodeRef[];
}

const NOOP_CLAIM: ClaimRestChoiceResult = Object.freeze({
    applied: false,
    chosen: null,
    healed: 0,
    upgradedToCardId: null,
    scarMended: 0,
    respawnedElites: Object.freeze([]) as readonly EliteNodeRef[],
});

/**
 * Applies a claimed night to the engine `GameState`.
 *
 * Any rest, inn or camp, mends hazard-scarred max-VITAE regardless of
 * which offer was taken (the night is the trigger, not the choice; the
 * Scarred gloss reads "until you next rest"), unrelated to the flat 25%
 * `rest` heal fraction. The engine
 * computes `rest`'s heal against the PRE-mend maxHealth (it never reads
 * `GameState`), so the clamp below re-caps it against the post-mend max
 * rather than under-healing by the mended amount.
 *
 * The night also brings back every elite already fought anywhere in the act
 * (`respawnElites`), in the same `setState` as the outcome, before the one
 * `save()`, and spends the node it was reached on. The `rest` (heal) choice also clears `dying` there; upgrade
 * leaves it set. Arriving at the rest and leaving before the claim brings back
 * nothing: the claim is the trigger.
 *
 * With `night.visitors.open` set someone has just come: there is no heal here,
 * `dying` stays (the answer settles both), and the session stays in the slice
 * for the dawn.
 *
 * A visit already open when the night is claimed has had its heal and its
 * `dying` settled by the answer, so the claim gives neither, and closes the
 * visit in the same write. While it owes an answer or a pick, the night cannot
 * be claimed.
 */
function settleNight(
    store: AppStore,
    slice: MobileRestSlice,
    night: { chosen: RestChoiceOfferId; visitors?: VisitorState },
): ClaimRestChoiceResult {
    const s = slice.session!;
    const outcome = s.outcome!;
    const state = store.getState() as unknown as GameState;
    let player: Character = state.player;
    const visitor = night.visitors?.open !== undefined;
    const already = state.visitors?.open;
    const visited = visitor || already !== undefined;
    const heals = night.chosen === 'rest' && !visited;

    const roster = visitorsFor(state.world.currentMap.name);
    // The same debt `closeRestVisit` refuses on: unanswered, or a result still waiting.
    const owes = already && (!already.answered || already.answered.waiting.length > 0);
    if (owes && openRestVisit(state, roster)) return NOOP_CLAIM;

    // An `upgrade` swaps exactly one owned copy for its upgraded id; the
    // other copies stay as they were.
    let upgradedToCardId: string | null = null;
    if (night.chosen === 'upgrade' && outcome.upgradedCardId && outcome.upgradedToCardId) {
        const upgraded = replaceCard(player, outcome.upgradedCardId, outcome.upgradedToCardId);
        if (upgraded !== player) {
            player = upgraded;
            upgradedToCardId = outcome.upgradedToCardId;
        }
    }

    // The one mend an inn's night shares (`restAtVillage`).
    const { maxHealth: recoveredMax, flags, mended: scarMended } = mendHazardScar(player.maxHealth, state.flags ?? []);

    const healed = heals ? Math.min(outcome.healed, recoveredMax - player.health) : 0;

    const nextPlayer: Character = {
        ...player,
        maxHealth: recoveredMax,
        health: player.health + healed,
    };

    const eliteReturns = eliteReturnLines(state.world);
    const respawn = respawnElites(state.world);

    store.setState({
        ...settledPlace({ ...state, player: nextPlayer, flags, world: respawn.world }, 'rest', slice.arrival),
        flags,
        // Only a heal mends dying; an explicit undefined, because the store's
        // set() merges.
        ...(heals ? { dying: undefined } : {}),
        // A camp taken is the Sea Boots' price paid, whichever offer it was.
        ...(campUpgradeBarred(state) ? { boots: payCampPrice(state).boots } : {}),
        ...(night.visitors ? { visitors: night.visitors } : {}),
        ...(already ? { visitors: closeRestVisit(state, roster).visitors } : {}),
        // A visited night keeps its session, and what was bought at it, for the dawn.
        rest: visitor ? { ...slice, visitors: undefined, night: { eliteReturns } } : EMPTY_REST_SLICE,
    } as never);

    try {
        store.getState().save();
    } catch {
        // Persistence failures must not strand the player on the ledger.
    }

    // The run log: the node's choice, and the upgrade as a deck change (the card before, the card after).
    recordNodeResolved(store, night.chosen);
    if (upgradedToCardId !== null && outcome.upgradedCardId) {
        recordDeckUpgrade(store, outcome.upgradedCardId, upgradedToCardId, 'rest');
    }
    offerCompletedQuestExtrasAction(store, state.quests);

    return {
        applied: true,
        chosen: night.chosen,
        healed,
        upgradedToCardId,
        scarMended,
        respawnedElites: respawn.respawned,
    };
}

/** Confirms the outcome ledger: the dawn's MOVE ON. */
export function claimRestChoiceOutcomeAction(store: AppStore): ClaimRestChoiceResult {
    const slice = store.getState().rest ?? EMPTY_REST_SLICE;
    const s = slice.session;
    if (!s || s.phase !== 'outcome' || !s.outcome) return NOOP_CLAIM;
    const done = engineClaim(s);
    if (done.phase !== 'done') return NOOP_CLAIM;
    // A visited night was claimed when the visitor came; this only leaves.
    if (slice.night) {
        store.setState({ rest: EMPTY_REST_SLICE });
        return NOOP_CLAIM;
    }
    return settleNight(store, slice, { chosen: s.outcome.chosen, visitors: slice.visitors });
}

/** Closes the rest with nothing chosen; its node is spent (dev escape). */
export function abandonRestAction(store: AppStore): void {
    const state = store.getState() as unknown as GameState;
    store.setState({ ...settledPlace(state, 'rest', store.getState().rest?.arrival), rest: EMPTY_REST_SLICE } as never);
}
