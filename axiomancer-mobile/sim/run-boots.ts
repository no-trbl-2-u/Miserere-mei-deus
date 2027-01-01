/**
 * The boots in the run driver (tuning flag `--boots`): the run wears one pair
 * from the start and keeps it, and uses it at the first chance each time it
 * can. A pair with no choice to make (Pass, Quiet, Lamplighter's) acts through
 * the store by itself. The Shepherd's price is not played: the bots read every
 * intent.
 */

import {
    BOOTS_PAIR_IDS,
    canWalkPast,
    carrierCounters,
    getRng,
    markNodeConsumed,
    wardenBootsCanRest,
    type BootsId,
    type GameState,
    type RunPolicy,
} from '@mechanics';

import type { AppActions } from '@/state/actions';
import type { AppStore } from '@/state/store';

/** What the pair did over a run. */
export interface BootsLog {
    walked: Set<string>;
    /** Walks past, and what the purse, the level and the XP moved by across them (0 unless a walk pays). */
    walks: number;
    walkPay: number;
    bothCaches: number;
    campBuys: number;
    /** Camp sessions whose counters were already visited. */
    shopped: WeakSet<object>;
}

export function emptyBootsLog(): BootsLog {
    return { walked: new Set(), walks: 0, walkPay: 0, bothCaches: 0, campBuys: 0, shopped: new WeakSet() };
}

const gameOf = (store: AppStore): GameState => store.getState() as unknown as GameState;

/** `value` as a pair id or `own`; throws for anything else. */
export function bootsIdOf(value: string): BootsId {
    if (value === 'own' || (BOOTS_PAIR_IDS as readonly string[]).includes(value)) return value as BootsId;
    throw new Error(`--boots must be own or one of ${BOOTS_PAIR_IDS.join(', ')}, not '${value}'`);
}

let refunding = false;

/** True while `holdBoots` writes a refund back, so a shillings scale does not count it as income. */
export const isRefunding = (): boolean => refunding;

/**
 * Puts the run's pair on, and puts it back the moment a visitor hands over
 * another, so no other pair ever acts. A pair bought from a night visitor is
 * refused in effect: the shillings the sale took in the same write are given
 * back, so the run never pays for a pair taken off at once.
 *
 * @returns The undo: stops holding the pair.
 */
export function holdBoots(store: AppStore, pair: BootsId): () => void {
    const keep = (_now?: unknown, before?: unknown): void => {
        const boots = gameOf(store).boots;
        if ((boots?.worn ?? 'own') === pair) return;
        const patch: Record<string, unknown> = { boots: { left: {}, used: [], ...boots, worn: pair } };
        const now = gameOf(store);
        const was = before as GameState | undefined;
        const bought = (now.visitors?.boots.length ?? 0) > (was?.visitors?.boots.length ?? 0);
        const paid = (was?.player.currency ?? 0) - now.player.currency;
        if (bought && paid > 0) patch.player = { ...now.player, currency: now.player.currency + paid };
        refunding = patch.player !== undefined;
        try {
            store.setState(patch as never);
        } finally {
            refunding = false;
        }
    };
    keep();
    return store.subscribe(keep);
}

/** The pair's own move before the step's screens. True when it made one. */
export function useBoots(
    store: AppStore,
    actions: AppActions,
    policy: RunPolicy,
    log: BootsLog,
    walkedIsDone = false,
): boolean {
    const state = gameOf(store);
    const s = store.getState();
    if (s.event?.pending?.event.kind === 'encounter' && canWalkPast(state)) {
        log.walked.add(state.world.currentMap.currentNode);
        const paid = (): number => {
            const p = gameOf(store).player;
            return p.currency + p.level + p.experience;
        };
        const before = paid();
        store.getState().walkPast();
        actions.dismissEvent();
        log.walks++;
        log.walkPay += paid() - before;
        // The control run: the walked node counts as done, so the roads are chosen as if it was fought.
        if (walkedIsDone) {
            const world = gameOf(store).world;
            const currentMap = markNodeConsumed(world.currentMap, world.currentMap.currentNode);
            store.setState({ world: { ...world, currentMap } } as never);
        }
        return true;
    }
    if (s.cache?.session?.phase === 'offer' && s.cache.session.bothFee != null) {
        actions.takeBothLootCacheOffers();
        log.bothCaches++;
        return true;
    }
    const camp = s.rest?.session;
    if (camp?.phase === 'offer' && !log.shopped.has(camp)) {
        log.shopped.add(camp);
        const counters = carrierCounters(state);
        if (counters?.cardShop) {
            const price = counters.cardShop.price;
            const decision = policy.visitVillage({
                health: state.player.health,
                maxHealth: state.player.maxHealth,
                currency: state.player.currency,
                rest: null,
                shop: counters.cardShop.cardIds.map((cardId) => ({ cardId, price, enabled: state.player.currency >= price })),
                removal: null,
                hasAnvil: false,
                deck: camp.deckCardIds,
                rng: () => getRng().random(),
            });
            for (const cardId of decision.buy) {
                const bought = actions.buyVillageCard(cardId);
                if (bought.ok) log.campBuys++;
            }
        }
    }
    if (wardenBootsCanRest(state) && !s.event?.pending && !s.rest?.session && actions.restByWardenBoots()) {
        return true;
    }
    return false;
}
