/**
 * A chest, a hazard or a rest a host plays on a screen of its own: opening it
 * spends and counts nothing and leaves the arrival owed; finishing it spends the
 * node, opens its roads and counts it once.
 */

import { describe, expect, it } from 'vitest';

import { createNewGameState } from '../../Game/game.reducer';
import type { GameState } from '../../Game/types';
import { createStartingWorld } from '../index';
import { moveToNode } from '../world.reducer';
import { openHostedPlace, settleHostedPlace, type HostedPlaceKind } from '../MapEvents/resolve-map-event';
import type { Quest } from '../types';

const quest = (name: string, type: 'reach' | 'hazard', target?: string): Quest => ({
    name, description: '', mapName: 'charcoal-wood', status: 'active', reward: { kind: 'currency', amount: 7 },
    objectives: [{ id: 'o', type, ...(target ? { target } : {}), description: '', requiredCount: 1, currentCount: 0 }],
} as unknown as Quest);

/** Walked from the Charcoal Wood's first node onto `nodeId`, the arrival unanswered. */
function arrivedAt(nodeId: string): GameState {
    const base = createNewGameState();
    const world = moveToNode(createStartingWorld('charcoal-wood'), nodeId);
    return {
        ...base,
        world,
        quests: { ...base.quests, active: [quest('reach it', 'reach', nodeId), quest('cross one', 'hazard')] },
    };
}

const PLACES: { kind: HostedPlaceKind; node: string }[] = [
    { kind: 'loot-cache', node: 'cw-2' },
    { kind: 'hazard', node: 'cw-3' },
];

describe.each(PLACES)('a hosted $kind', ({ kind, node }) => {
    it('opening it, as often as a reload does, spends and counts nothing', () => {
        const state = arrivedAt(node);
        const open = openHostedPlace(openHostedPlace(state));
        expect(open.world.currentMap.pendingArrival).toBe(node);
        expect(open.world.currentMap.consumedNodes).toEqual(state.world.currentMap.consumedNodes);
        expect(open.world.currentMap.completedNodes).toEqual(state.world.currentMap.completedNodes);
        expect(open.quests).toBe(state.quests);
        expect(open.player).toBe(state.player);
    });

    it('finishing it spends the node, answers the arrival and counts it once', () => {
        const open = openHostedPlace(arrivedAt(node));
        const done = settleHostedPlace(open, node, kind);
        const map = done.world.currentMap;
        expect(map.pendingArrival).toBeNull();
        expect(map.consumedNodes).toContain(node);
        expect(map.completedNodes).toContain(node);
        expect(done.quests.completed).toContain('reach it');
        expect(done.quests.completed.includes('cross one')).toBe(kind === 'hazard');
        expect(done.player.currency).toBe(open.player.currency + (kind === 'hazard' ? 14 : 7));
    });

    it('finishing it after stepping off spends that node and keeps the arrival owed elsewhere', () => {
        const open = openHostedPlace(arrivedAt(node));
        const { currentMap } = open.world;
        const moved = { ...open, world: { ...open.world, currentMap: { ...currentMap, currentNode: 'cw-1', pendingArrival: 'cw-1' } } };
        const map = settleHostedPlace(moved, node, kind).world.currentMap;
        expect(map.consumedNodes).toContain(node);
        expect(map.consumedNodes).not.toContain('cw-1');
        expect(map.pendingArrival).toBe('cw-1');
    });
});

it('a node the current map does not hold changes nothing', () => {
    const state = arrivedAt('cw-2');
    expect(settleHostedPlace(state, 'bw-w4', 'rest')).toBe(state);
});
