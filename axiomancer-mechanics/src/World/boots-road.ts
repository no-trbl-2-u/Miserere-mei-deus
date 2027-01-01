/**
 * What two pairs of dead men's boots do on the road.
 *
 * Sea Boots: once a map, walk past a normal fight. The arrival is answered
 * without a retreat, so the player stands on the node with its roads open and
 * the node stays unspent: walking back in is a fresh fight. The price is the
 * next camp's upgrade, owed even if the pair is changed before that camp.
 *
 * Shepherd's Boots: the map shows every stop's kind, and neither the foe's
 * name before a fight nor its intent in one is shown. They change what is
 * drawn, never how a fight resolves.
 */

import type { GameState } from '../Game/types';
import { BOOTS_PAIRS, bootsUseLeft, isWearingBoots, spendBootsUse } from './boots';
import { nodeStagesBoss, nodeStagesElite, poolEncounters } from './chapter-story';
import { answerUnsettledArrival, getNodeEventPool } from './MapEvents/resolve-map-event';
import { getMapDefinition } from './map.registry';
import type { NodeId } from './types';

/** What the walk past would cost, for the panel that asks first. */
export interface WalkPastTerms {
    nodeId: NodeId;
    /** The price line of the pair. */
    price: string;
    /** The foes the node stages; the fight with them is what is missed. */
    enemySlugs: readonly string[];
}

type WalkState = Pick<GameState, 'boots' | 'world'>;

/**
 * The terms of walking past the fight underfoot, or `null` when the Sea Boots
 * cannot: not worn or already used on this map, no fight owed here, or the
 * node stages an elite or a lord, or holds its road.
 */
export function walkPastTerms(state: WalkState): WalkPastTerms | null {
    if (!bootsUseLeft(state, 'sea')) return null;
    const map = state.world.currentMap;
    const nodeId = map.currentNode;
    if ((map.pendingArrival ?? null) !== nodeId) return null;
    const def = getMapDefinition(map.continent, map.name);
    if ((def.holdRoadsUntilSettled ?? []).includes(nodeId)) return null;
    if (nodeStagesElite(def, nodeId) || nodeStagesBoss(def, nodeId)) return null;
    const pool = getNodeEventPool(map.continent, map.name, nodeId);
    const fights = poolEncounters(pool);
    // A pool that can also open a place (hazard, rest, cache) is not a fight node.
    if (fights.length === 0 || fights.length !== pool!.entries.length) return null;
    return {
        nodeId,
        price: BOOTS_PAIRS.sea.price,
        enemySlugs: fights.flatMap((f) => (f.enemySlug ? [f.enemySlug] : [])),
    };
}

export function canWalkPast(state: WalkState): boolean {
    return walkPastTerms(state) !== null;
}

/**
 * Walks past the fight underfoot: it pays nothing, counts for no quest and
 * stays. Spends this map's use and owes the next camp its upgrade. Same
 * reference when `walkPastTerms` is `null`.
 */
export function walkPast(state: GameState): GameState {
    if (!canWalkPast(state)) return state;
    const spent = spendBootsUse(state, 'sea');
    const answered = answerUnsettledArrival(spent);
    return {
        ...answered,
        boots: { ...answered.boots!, campOwed: true },
        currentEncounter: undefined,
    };
}

/** True when the next camp offers no upgrade. */
export function campUpgradeBarred(state: Pick<GameState, 'boots'>): boolean {
    return state.boots?.campOwed === true;
}

/** A camp has been taken: the price is paid. Same reference when none was owed. */
export function payCampPrice<S extends Pick<GameState, 'boots'>>(state: S): S {
    if (!campUpgradeBarred(state)) return state;
    const { campOwed: _paid, ...boots } = state.boots!;
    return { ...state, boots };
}

/** Shepherd's Boots: every stop on the map shows what it is. */
export function mapShowsEveryStop(state: Pick<GameState, 'boots'>): boolean {
    return isWearingBoots(state, 'shepherd');
}

/** Shepherd's Boots: the foe's name before a fight and its intent in one are not shown. */
export function foeUnread(state: Pick<GameState, 'boots'>): boolean {
    return isWearingBoots(state, 'shepherd');
}
