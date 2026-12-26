/**
 * The road gallery's cases (`/devart/roads`): the seven Breakwater goals, read
 * from the puzzles themselves, each partway up its road, then the odd ones.
 */

import { BREAKWATER_HAZARD_NODES, BREAKWATER_HAZARD_PUZZLES, getHazardPuzzleCandidate, nodePlace, type HazardPuzzleGoal } from '@mechanics';

import { ROAD_HEIGHT, ROAD_MIN_HEIGHT, type RoadTotals } from './road.geometry';

export interface RoadCase {
    id: string;
    label: string;
    /** The Breakwater node whose place this is; null for a road at no node. */
    nodeId: string | null;
    goal: HazardPuzzleGoal;
    now: RoadTotals;
    gain?: RoadTotals;
    height: number;
    walked?: number;
}

/** The goal a Breakwater hazard node plays, on its graded route. */
export function breakwaterRoadGoal(nodeId: string): HazardPuzzleGoal {
    const { goals, route } = getHazardPuzzleCandidate(BREAKWATER_HAZARD_PUZZLES[nodeId]!);
    return route === 'risk' ? [goals.risk[0], goals.risk[1]] : goals.safe;
}

/** Partway totals for each node, and the gold half each shows. */
const PARTWAY: Readonly<Record<string, { now: RoadTotals; gain?: RoadTotals }>> = {
    'bw-h4': { now: { force: 10, escape: 6 }, gain: { force: 6, escape: 0 } },
    'bw-m2': { now: { force: 10, escape: 10 }, gain: { force: 6, escape: 0 } },
    'bw-p1': { now: { force: 7, escape: 4 }, gain: { force: 0, escape: 6 } },
    'bw-m4': { now: { force: 6, escape: 2 } },
    'bw-t5': { now: { force: 12, escape: 4 } },
    'bw-l2': { now: { force: 15, escape: 0 }, gain: { force: 0, escape: 3 } },
    'bw-d4': { now: { force: 5, escape: 5 }, gain: { force: 3, escape: 2 } },
};

const ODD: readonly RoadCase[] = [
    { id: 'below-zero', label: 'Both below zero', nodeId: null, goal: [18, 4], now: { force: -2, escape: -4 }, gain: { force: 3, escape: -1 }, height: ROAD_HEIGHT },
    { id: 'one-owed', label: 'One goal, lamps owed', nodeId: null, goal: 19, now: { force: 11, escape: -2 }, height: ROAD_HEIGHT },
    { id: 'takes', label: 'A half that takes', nodeId: null, goal: [18, 10], now: { force: 9, escape: 6 }, gain: { force: 6, escape: -3 }, height: ROAD_HEIGHT },
    { id: 'past', label: 'Past the goal', nodeId: null, goal: [18, 10], now: { force: 24, escape: 13 }, height: ROAD_HEIGHT },
    { id: 'short-road', label: 'The shortest road', nodeId: null, goal: [18, 10], now: { force: 12, escape: 5 }, height: ROAD_MIN_HEIGHT, walked: 0.6 },
];

export const ROAD_CASES: readonly RoadCase[] = [
    ...BREAKWATER_HAZARD_NODES.map((nodeId): RoadCase => ({
        id: nodeId,
        label: nodePlace(nodeId) ?? nodeId,
        nodeId,
        goal: breakwaterRoadGoal(nodeId),
        ...PARTWAY[nodeId]!,
        height: ROAD_HEIGHT,
    })),
    ...ODD,
];
