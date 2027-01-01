/**
 * Night visit store glue. Every rule is the engine's (`World/RestVisit`); this
 * hands it the game, writes back what it changed, and saves.
 */

import {
    answerRestVisit,
    closeRestVisit,
    openRestVisit,
    pickInRestVisit,
    visitorsFor,
    type GameState,
    type VisitAnswerId,
    type VisitPick,
    type Visitor,
} from '@mechanics';

import { EMPTY_REST_SLICE, type AppStore } from '../store';

type Step = (host: GameState, roster: readonly Visitor[]) => GameState;

function apply(store: AppStore, step: Step): void {
    const state = store.getState() as unknown as GameState;
    const next = step(state, visitorsFor(state.world.currentMap.name));
    if (next === state) return;
    // Only the keys the engine moved; a cleared one is written as `undefined`,
    // because the store's set() merges.
    const patch: Record<string, unknown> = {};
    for (const key of Object.keys(next) as (keyof GameState)[]) {
        if (next[key] !== state[key]) patch[key] = next[key];
    }
    store.setState(patch as never);
    try {
        store.getState().save();
    } catch {
        // A failed write must not strand the player at the bedside.
    }
}

/**
 * Drops a visit that cannot be opened (its visitor is gone), before a night is
 * rolled: the roll would otherwise hand the same dead visit back.
 */
export function closeUnopenableVisitAction(store: AppStore): void {
    apply(store, (host, roster) => (host.visitors?.open && !openRestVisit(host, roster) ? closeRestVisit(host, roster) : host));
}

export function answerVisitAction(store: AppStore, answer: VisitAnswerId): void {
    apply(store, (host, roster) => answerRestVisit(host, roster, answer));
}

export function pickInVisitAction(store: AppStore, pick: VisitPick): void {
    apply(store, (host, roster) => pickInRestVisit(host, roster, pick));
}

export function closeVisitAction(store: AppStore): void {
    apply(store, (host, roster) => closeRestVisit(host, roster));
    // A fight the night started replaces the dawn; `<CombatGate>` stages it.
    const state = store.getState() as unknown as GameState;
    if (!state.visitors?.open && state.visitors?.fight && store.getState().rest.session) {
        store.setState({ rest: EMPTY_REST_SLICE });
    }
}
