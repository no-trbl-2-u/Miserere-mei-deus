/**
 * The two-column hand's gallery cases (`/devart/roads?hand=<id>`): the seven
 * Breakwater openings, then every card a puzzle can deal on one table.
 */

import {
    BREAKWATER_HAZARD_NODES,
    BREAKWATER_HAZARD_PUZZLES,
    getHazardPuzzleCandidate,
    HAZARD_PUZZLE_CARD_POOL,
    nodePlace,
    type HazardPuzzleCandidate,
} from '@mechanics';

export interface HandCase {
    id: string;
    title: string;
    /** The Breakwater node whose place this is; null for a table at no node. */
    nodeId: string | null;
    layout: HazardPuzzleCandidate;
}

const candidateAt = (nodeId: string) => getHazardPuzzleCandidate(BREAKWATER_HAZARD_PUZZLES[nodeId]!);

export const HAND_CASES: readonly HandCase[] = [
    ...BREAKWATER_HAZARD_NODES.map((nodeId): HandCase => ({ id: nodeId, title: nodePlace(nodeId) ?? nodeId, nodeId, layout: candidateAt(nodeId) })),
    {
        id: 'every-card',
        title: 'Every card',
        nodeId: null,
        layout: {
            ...candidateAt('bw-m2'),
            id: 'gallery-every-card',
            hand: [...HAZARD_PUZZLE_CARD_POOL],
            reserve: [],
            dice: ['red', 'blue', 'purple', 'gold'],
            rerollFaces: ['gold', 'red'],
        },
    },
];
