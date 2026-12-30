/**
 * Hazard puzzle demo — the store side. The board holds its puzzle session in
 * local state (a puzzle is never saved, like a mid-hazard dev entry); only
 * the outcome touches the game state, through the engine's claim:
 * XP through the reducer (so level-ups fire), items through `grantItem`, the
 * scar as a `hazard-scar:` flag a rest mends, VITAE never below 1. A puzzle
 * reached on the map spends its node in the same write.
 */

import {
    claimHazardPuzzleOutcome,
    hazardPuzzleOutcome,
    type GameState,
    type HazardPuzzleLayout,
    type HazardPuzzleOutcome,
    type HazardRouteKey,
} from '@mechanics';

import { settledPlace } from '../hosted-place';
import { offerCompletedQuestExtrasAction } from '../quest/store-actions';
import { resolveMinigameSeed } from '../minigame-seeds';
import { recordHazardEnded, recordItemGained, recordNodeResolved, recordProgress } from '../run-log';
import type { AppStore } from '../store';

export interface ClaimHazardPuzzleResult {
    outcome: HazardPuzzleOutcome;
    vitaeLost: number;
    scarApplied: number;
}

/**
 * Turns a resolve into its outcome and applies it to the player. `seed`
 * pins the loot roll (tests and smoke runs); otherwise the shared minigame
 * seed resolver picks one.
 */
export function claimHazardPuzzleAction(
    store: AppStore,
    layout: HazardPuzzleLayout,
    route: HazardRouteKey,
    p: number,
    seed?: number,
    spare?: boolean,
): ClaimHazardPuzzleResult {
    const state = store.getState() as unknown as GameState;
    const outcome = hazardPuzzleOutcome({
        route,
        result: { p },
        playerLevel: state.player.level,
        region: layout.region,
        map: state.world.currentMap.name,
        seed: resolveMinigameSeed('hazard', seed, globalThis.__AXM_HAZARD_SEED__),
    });
    const claim = claimHazardPuzzleOutcome(state, outcome, spare);
    const hazard = store.getState().hazard;
    store.setState({
        ...settledPlace(claim.state, 'hazard', hazard?.arrival),
        flags: claim.state.flags,
        ...(claim.state.boots ? { boots: claim.state.boots } : {}),
        hazard: { ...hazard, session: hazard?.session ?? null, arrival: null },
    } as never);
    try {
        store.getState().save();
    } catch {
        // Persistence failures must not strand the player on the outcome panel.
    }
    // The run log: the crossing, the VITAE on either side of it, and the XP, levels and items it paid.
    recordHazardEnded(store, {
        hazardId: layout.id,
        cleared: claim.outcome.completed,
        vitaeBefore: state.player.health,
        vitaeAfter: claim.state.player.health,
    });
    recordNodeResolved(store, claim.outcome.completed ? 'hazard-cleared' : 'hazard-failed');
    recordProgress(store, state.player, 'hazard');
    for (const item of claim.outcome.items) recordItemGained(store, item, 'hazard');
    offerCompletedQuestExtrasAction(store, state.quests);
    return { outcome: claim.outcome, vitaeLost: claim.vitaeLost, scarApplied: claim.scarApplied };
}
