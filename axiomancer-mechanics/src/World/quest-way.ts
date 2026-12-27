/**
 * Where an errand is on the map, and the way there.
 *
 * Two pure reads. `questGoalNode` names the one place an active quest sends
 * the player to next, read off its questline step, never off a node id.
 * `wayTo` is the walk from the node underfoot to a place, for a screen that
 * shows the player the road: unlike `roadRouteTo` (what the player can walk
 * right now, across visited places only) it runs on through places not yet
 * visited, past nodes that still hold their roads, and through the map's
 * same-map passages. Only a blocked road stops it.
 */

import { getMapDefinition } from './map.registry';
import { activeQuestTargets } from './chapter-story';
import { mapPassages, type MapPassage } from './road-reachability';
import { isRoadBlocked } from './roads';
import type { GameState } from '../Game/types';
import type { MapDefinition, MapState, NodeId, Quest } from './types';

/** One step of a way: along a road, or through a same-map passage. */
export interface WayStep {
    readonly from: NodeId;
    readonly to: NodeId;
    /** True when the step is a passage (the sea cave), which has no road to draw. */
    readonly passage: boolean;
}

/** The way to a place: the steps in walking order, and whether they end at it. */
export interface Way {
    readonly steps: readonly WayStep[];
    /** False when a blocked road cuts the way short, or nothing joins the two places. */
    readonly reaches: boolean;
}

/**
 * The place `quest` wants next on the current map: a quest whose objectives
 * are all met, its turn-in node; otherwise what its first unmet objective
 * names. A `reach` objective names its node, a `carry` one the turn-in node, a
 * `kill` one the node whose pool stages the foe (of several, the first not yet
 * spent). `null` for a quest of another map, one that is no questline's step,
 * and an objective no single place answers (any fight at all).
 */
export function questGoalNode(state: Pick<GameState, 'world'>, quest: Quest): NodeId | null {
    const map = state.world.currentMap;
    const def = getMapDefinition(map.continent, map.name);
    // The quest as it is asked about: its first unmet objective alone, or all of them met.
    const next = quest.objectives.find(o => o.currentCount < o.requiredCount);
    const asked: Quest = next === undefined ? quest : { ...quest, objectives: [next] };
    const [answer] = activeQuestTargets(def, { available: [], active: [asked], completed: [] });
    const places = (answer?.targets ?? []).filter(id => def.nodes.some(n => n.id === id));
    const spent = (id: NodeId) => map.completedNodes.includes(id) || map.consumedNodes.includes(id);
    return places.find(id => !spent(id)) ?? places[0] ?? null;
}

/** The nodes joined to `at` by a road (either way) or by a passage out of it, in map order. */
function stepsFrom(def: MapDefinition, passages: readonly MapPassage[], at: NodeId): WayStep[] {
    const here = def.nodes.find(n => n.id === at);
    const out: WayStep[] = [];
    for (const n of def.nodes) {
        if (n.id === at) continue;
        if (here?.connectedNodes.includes(n.id) || n.connectedNodes.includes(at)) out.push({ from: at, to: n.id, passage: false });
        else if (passages.some(p => p.from === at && p.to === n.id)) out.push({ from: at, to: n.id, passage: true });
    }
    return out;
}

/** The fewest steps from `from` to `target` over the steps `open` lets through, or null. */
function shortestWay(
    def: MapDefinition,
    passages: readonly MapPassage[],
    from: NodeId,
    target: NodeId,
    open: (step: WayStep) => boolean,
): WayStep[] | null {
    const into = new Map<NodeId, WayStep | null>([[from, null]]);
    const queue: NodeId[] = [from];
    for (let i = 0; i < queue.length && !into.has(target); i++) {
        for (const step of stepsFrom(def, passages, queue[i]!)) {
            if (into.has(step.to) || !open(step)) continue;
            into.set(step.to, step);
            queue.push(step.to);
        }
    }
    if (!into.has(target)) return null;
    const way: WayStep[] = [];
    for (let step = into.get(target); step; step = into.get(step.from)) way.unshift(step);
    return way;
}

/**
 * The way from the node underfoot to `target`: the fewest steps along roads
 * (read both ways) and passages, through places not yet visited and nodes that
 * still hold their roads. When every way crosses a blocked road, the shortest
 * of them is cut at the first one: it ends at the last place before it and
 * `reaches` is false. Standing on `target` is an empty way that reaches it.
 * Ties break in map-definition order.
 */
export function wayTo(map: MapState, target: NodeId): Way {
    const def = getMapDefinition(map.continent, map.name);
    const passages = mapPassages(def);
    const shut = (step: WayStep) => !step.passage && isRoadBlocked(map.blockedRoutes, step.from, step.to);
    const open = shortestWay(def, passages, map.currentNode, target, step => !shut(step));
    if (open) return { steps: open, reaches: true };
    const through = shortestWay(def, passages, map.currentNode, target, () => true) ?? [];
    const firstShut = through.findIndex(shut);
    return { steps: firstShut < 0 ? through : through.slice(0, firstShut), reaches: false };
}
