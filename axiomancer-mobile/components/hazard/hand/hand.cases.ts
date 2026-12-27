/**
 * The two-column hand's gallery cases (`/devart/roads?hand=<id>`): the seven
 * Breakwater openings, then every card a puzzle can deal on one table, and a
 * hand bigger than any written so far.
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

/** Cards and dice past any hazard written: a dozen and more cards, ten dice. */
const CROWD = ['haul', 'grip', 'stones', 'breakneck', 'haul', 'headlong', 'scram', 'leap', 'windread', 'footing', 'oath', 'tithe', 'pawn'];

const crowd = (id: string, cards: number): HandCase => ({
    id,
    title: 'Test hand',
    nodeId: null,
    layout: {
        ...candidateAt('bw-m2'),
        id: `gallery-${id}`,
        hand: CROWD.slice(0, cards),
        reserve: [],
        dice: ['red', 'red', 'red', 'blue', 'blue', 'purple', 'gold', 'gold', 'gold', 'hex'],
        rerollFaces: ['gold', 'red'],
    },
});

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
    crowd('crowd', 12),
    crowd('crowd-13', 13),
];
