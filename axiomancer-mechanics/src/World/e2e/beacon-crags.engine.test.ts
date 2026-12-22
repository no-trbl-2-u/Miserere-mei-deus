/**
 * The Beacon Crags — Act 1, map 3.
 *
 * Pins the third Act 1 map:
 * - the first Act 1 map on `northern-continent`: the Charcoal Wood's
 *   stair cave crosses into it, and this map's glacier shrine leads on down
 *   into the Lantern Deep;
 * - the map borrows the shipped builders and the caverns' roster, with one
 *   authored event on every node but its waypoint;
 * - the caverns' roster is level 13 and up, so every fight here is pinned low.
 *
 * The generic gauntlet invariants (road reachability, column law, ribs, distinct
 * coordinates) run over this map in `map-traversal.engine.test.ts` like every
 * other registered map. The layout pins live in mobile, where the landmarks
 * and the sheet are.
 */

import { describe, expect, it } from 'vitest';

import { getMapDefinition, createMapState, resolveMapEvent, getNodeEventPool, isBeforeScene } from '../index';
import { takeTravel } from '../MapEvents/travel';
import { auditMapTraversal } from '../world.reducer';
import { createNewGameState } from '../../Game/game.reducer';
import { ENEMY_REGISTRY, EnemiesByMap, EnemyLibrary } from '../../Enemy/enemy.library';
import type { GameState } from '../../Game/types';

const beaconCrags = getMapDefinition('northern-continent', 'beacon-crags');

/** A fresh game standing on `nodeId` of the Beacon Crags. */
function standingOn(nodeId: string): GameState {
    const base = createNewGameState({ startMap: 'beacon-crags' });
    return {
        ...base,
        world: {
            ...base.world,
            currentMap: { ...createMapState(beaconCrags), currentNode: nodeId },
        },
    };
}

describe('the Beacon Crags map', () => {
    it('carries one node per landmark on the mountain plate (D25: 17)', () => {
        expect(beaconCrags.nodes).toHaveLength(17);
        expect(beaconCrags.nodes.map(n => n.id)).toEqual(
            Array.from({ length: 17 }, (_, i) => `bc-${i + 1}`),
        );
    });

    it('sits on the northern continent (D28)', () => {
        expect(beaconCrags.continent).toBe('northern-continent');
    });

    it('ends every run at the glacier shrine', () => {
        const audit = auditMapTraversal(beaconCrags);
        expect(audit.unreachableNodes).toEqual([]);
        expect(audit.terminalNodes).toEqual(['bc-17']);
    });

    it('draws the Act 1 pool (D61)', () => {
        expect(EnemiesByMap['beacon-crags']).toBe(EnemiesByMap['breakwater']);
    });
});

/** A node's own event: a start node's scene plays first, so resolve past it. */
function ownEvent(state: GameState) {
    const first = resolveMapEvent(state);
    return isBeforeScene(first.event) ? resolveMapEvent(first.state) : first;
}

describe('the Beacon Crags\' events (D29)', () => {
    const kinds = Object.fromEntries(
        beaconCrags.nodes.map(n => [n.id, ownEvent(standingOn(n.id)).event.kind]),
    );
    /** Each pooled node's authored payload (every Beacon Crags pool has one entry). */
    const payloads = beaconCrags.nodes.flatMap(
        n => getNodeEventPool('northern-continent', 'beacon-crags', n.id)?.entries[0]?.payload ?? [],
    );

    it('resolves an authored event on every node but its waypoint', () => {
        expect(Object.values(kinds)).not.toContain('empty');
        expect(Object.keys(kinds)).toHaveLength(17);
    });

    it('spreads 6 encounters, 3 rests, 2 loot caches, 1 waypoint, 2 hazards, 1 Anvil, an arrival scene and a door', () => {
        const tally: Record<string, number> = {};
        for (const k of Object.values(kinds)) tally[k] = (tally[k] ?? 0) + 1;
        expect(tally).toEqual({
            encounter: 6, rest: 3, 'loot-cache': 2, none: 2, hazard: 2, village: 1, travel: 1,
        });
    });

    it('keeps its Anvil at the falls, bc-12 (D61, R3b)', () => {
        expect(kinds['bc-12']).toBe('village');
    });

    it('opens on the arrival up the stair, at the top pass: a slot scene, then an empty waypoint', () => {
        const first = resolveMapEvent(standingOn('bc-1'));
        expect(isBeforeScene(first.event)).toBe(true);
        expect(first.event).toMatchObject({ kind: 'cutscene', slot: 'before' });
        // The Keeper's three panels: the crag road, the beacon, the dark valley.
        const lines = first.event.kind === 'cutscene' ? first.event.lines : [];
        expect(lines).toHaveLength(3);
        expect(lines[1]).toContain('the beacon burns');
        for (const line of lines) expect(line).not.toContain('[content]');
        // Only a slot leaves the node owed: the scene is seen, the node unspent.
        expect(first.state.world.currentMap.consumedNodes).not.toContain('bc-1');
        expect(first.state.world.currentMap.seenScenes).toContain('bc-1');
        expect(getNodeEventPool('northern-continent', 'beacon-crags', 'bc-1')).toBeUndefined();
        const second = resolveMapEvent(first.state);
        expect(second.event.kind).toBe('none');
        expect(second.state.world.currentMap.consumedNodes).toContain('bc-1');
    });

    it('pins every fight: normals at 12, the elite at 13, the Beaconward at 20', () => {
        const fights = payloads.filter(p => p.kind === 'encounter');
        expect(fights).toHaveLength(6);
        for (const payload of fights) {
            if (payload.kind !== 'encounter') continue;
            expect(payload.enemySlug).toBeDefined();
            const foe = ENEMY_REGISTRY[payload.enemySlug as keyof typeof ENEMY_REGISTRY];
            expect(EnemyLibrary).toContain(foe);
            // A new foe shows the frame engine's fallback until its portrait is picked, never another foe's face.
            if (foe.portraitAsset !== undefined) expect(foe.portraitAsset).toBe(payload.enemySlug);
            if (payload.isBoss) expect(payload.level).toBe(20);
            else expect([12, 13]).toContain(payload.level);
        }
    });

    it('rests only in camps: the mountain has no settlement inn (Phase 52b)', () => {
        const shelters = payloads.flatMap(p => (p.kind === 'rest' ? [p.shelter] : []));
        expect(shelters).toEqual(['camp', 'camp', 'camp']);
    });

    it('leaves its former gathering node an empty waypoint: no pool, resolves to nothing', () => {
        for (const id of ['bc-7']) expect(kinds[id], id).toBe('none');
    });

    it('goes down under the glacier shrine into the Lantern Deep (Act 1, map 4)', () => {
        const offer = resolveMapEvent(standingOn('bc-17'));
        expect(offer.event.kind).toBe('travel');
        const r = { state: takeTravel(offer.state) };
        expect(r.state.world.currentContinent.name).toBe('northern-continent');
        expect(r.state.world.currentMap.name).toBe('lantern-deep');
        expect(r.state.world.currentMap.currentNode).toBe('ld-1');
    });
});
