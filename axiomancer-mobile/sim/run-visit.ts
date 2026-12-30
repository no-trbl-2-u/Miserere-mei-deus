/**
 * The night visit in the run driver: the panel answered as the policy says,
 * through the actions its buttons call, then any fight it started.
 */

import {
    buildCombatDeck,
    getRng,
    visitorsFor,
    type GameState,
    type RunPolicy,
    type VisitAnswerId,
    type VisitPlace,
} from '@mechanics';

import type { AppActions } from '@/state/actions';
import type { AppStore } from '@/state/store';

/** One night someone came. */
export interface VisitRecord {
    readonly visitorId: string;
    readonly kind: 'camp' | 'village' | 'common';
    readonly place: VisitPlace;
    readonly night: number;
    readonly answer: VisitAnswerId;
    readonly outcomeId: string;
}

/** A visit that asks more than this many times never ends. */
const MAX_ASKS = 12;

const gameOf = (store: AppStore): GameState => store.getState() as unknown as GameState;

/**
 * Answers the open visit to its end and leaves the bedside. A fight it started
 * is left owed (`visitors.fight`) for the driver to stage.
 *
 * @returns False when no visit is open.
 * @throws Error when the visit will not move on.
 */
export function resolveVisit(
    store: AppStore,
    actions: AppActions,
    policy: RunPolicy,
    log: VisitRecord[] = [],
): boolean {
    const open = gameOf(store).visitors?.open;
    if (!open) return false;
    const game = gameOf(store);
    const visitor = visitorsFor(game.world.currentMap.name).find(v => v.id === open.visitorId);
    if (!open.answered) {
        const answer = policy.answerVisit({
            health: game.player.health,
            maxHealth: game.player.maxHealth,
            currency: game.player.currency,
            rng: () => getRng().random(),
        });
        actions.answerVisit(answer);
        const outcomeId = gameOf(store).visitors?.open?.answered?.outcomeId;
        if (outcomeId === undefined) throw new Error(`the visit of ${open.visitorId} would not take '${answer}'`);
        log.push({
            visitorId: open.visitorId,
            kind: visitor?.kind ?? 'common',
            // Only a village draws its own visitor or a common one.
            place: visitor?.kind === 'camp' ? 'camp' : 'village',
            night: open.night,
            answer,
            outcomeId,
        });
    }
    for (let asks = 0; asks < MAX_ASKS; asks++) {
        const now = gameOf(store);
        const ask = now.visitors?.open?.answered?.ask;
        if (!ask) break;
        actions.pickInVisit(policy.pickInVisit({
            ...ask,
            currency: now.player.currency,
            deck: buildCombatDeck(now.player),
        }));
        if (gameOf(store).visitors?.open?.answered?.ask === ask) {
            throw new Error(`the visit of ${open.visitorId} would not take a pick for '${ask.kind}'`);
        }
    }
    actions.closeVisit();
    if (gameOf(store).visitors?.open) throw new Error(`the visit of ${open.visitorId} would not close`);
    return true;
}
