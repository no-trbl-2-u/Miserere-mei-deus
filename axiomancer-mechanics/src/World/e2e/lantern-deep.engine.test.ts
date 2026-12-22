/**
 * The Lantern Deep — Act 1, map 4.
 *
 * Pins the last Act 1 map:
 * - on `northern-continent`: the Beacon Crags' glacier shrine goes down
 *   into it, and this map's deep stair is sealed: there
 *   is no end-of-run state;
 * - the map borrows the shipped builders, the caverns' roster and its iron,
 *   with one authored event on every node;
 * - the caverns' roster is level 13 and up, so every fight here is pinned low;
 * - the vault door (`ld-15`) is the Labyrinth's; the Labyrinth is parked,
 *   so the door is sealed and never opens in play.
 *
 * The generic gauntlet invariants (road reachability, column law, ribs, distinct
 * coordinates) run over this map in `map-traversal.engine.test.ts` like every
 * other registered map. The layout pins live in mobile, where the landmarks
 * and the sheet are.
 */

import { describe, expect, it } from 'vitest';

import {
    getMapDefinition, createMapState, resolveMapEvent, getNodeEventPool, isBeforeScene,
} from '../index';
import { auditMapTraversal } from '../world.reducer';
import { createNewGameState } from '../../Game/game.reducer';
import { ENEMY_REGISTRY, EnemiesByMap, EnemyLibrary } from '../../Enemy/enemy.library';
import type { GameState } from '../../Game/types';

const lanternDeep = getMapDefinition('northern-continent', 'lantern-deep');

/** A fresh game standing on `nodeId` of the Lantern Deep. */
function standingOn(nodeId: string): GameState {
    const base = createNewGameState({ startMap: 'lantern-deep' });
    return {
        ...base,
        world: {
            ...base.world,
            currentMap: { ...createMapState(lanternDeep), currentNode: nodeId },
        },
    };
}

describe('the Lantern Deep map', () => {
    it('carries one node per landmark on the underworld plate (D25: 18)', () => {
        expect(lanternDeep.nodes).toHaveLength(18);
        expect(lanternDeep.nodes.map(n => n.id)).toEqual(
            Array.from({ length: 18 }, (_, i) => `ld-${i + 1}`),
        );
    });

    it('sits on the northern continent (D28)', () => {
        expect(lanternDeep.continent).toBe('northern-continent');
    });

    it('ends every run at the deep stair', () => {
        const audit = auditMapTraversal(lanternDeep);
        expect(audit.unreachableNodes).toEqual([]);
        expect(audit.terminalNodes).toEqual(['ld-18']);
    });

    it('draws the Act 1 pool (D61)', () => {
        expect(EnemiesByMap['lantern-deep']).toBe(EnemiesByMap['breakwater']);
    });
});

/** A node's own event: a start node's scene plays first, so resolve past it. */
function ownEvent(state: GameState) {
    const first = resolveMapEvent(state);
    return isBeforeScene(first.event) ? resolveMapEvent(first.state) : first;
}

describe('the Lantern Deep\'s events (D29)', () => {
    const kinds = Object.fromEntries(
        lanternDeep.nodes.map(n => [n.id, ownEvent(standingOn(n.id)).event.kind]),
    );
    /** Each node's authored payload (the first entry: the central aqueduct's pool draws one of two). */
    const payloads = lanternDeep.nodes.flatMap(
        n => getNodeEventPool('northern-continent', 'lantern-deep', n.id)?.entries[0]?.payload ?? [],
    );

    it('resolves an authored event on every node but its waypoint', () => {
        expect(Object.values(kinds)).not.toContain('empty');
        expect(Object.keys(kinds)).toHaveLength(18);
    });

    it('spreads 7 encounters, 3 rests, a loot cache, 1 waypoint, 2 hazards, 1 Anvil, an arrival scene and two sealed doors', () => {
        const tally: Record<string, number> = {};
        for (const k of Object.values(kinds)) tally[k] = (tally[k] ?? 0) + 1;
        expect(tally).toEqual({
            encounter: 7, rest: 3, 'loot-cache': 1, none: 2, hazard: 2, village: 1, cutscene: 2,
        });
    });

    it('keeps its Anvil at the forge landmark, ld-14 (D61, R3b)', () => {
        expect(kinds['ld-14']).toBe('village');
    });

    it('opens on the arrival down the stair, at the surface stair (D31): a slot scene, then an empty waypoint', () => {
        const first = resolveMapEvent(standingOn('ld-1'));
        expect(isBeforeScene(first.event)).toBe(true);
        expect(first.event).toMatchObject({ kind: 'cutscene', slot: 'before' });
        expect((first.event as { lines: readonly string[] }).lines[1]).toMatch(/^Nine hundred and twelve steps/);
        // Only a slot leaves the node owed: the scene is seen, the node unspent.
        expect(first.state.world.currentMap.consumedNodes).not.toContain('ld-1');
        expect(first.state.world.currentMap.seenScenes).toContain('ld-1');
        expect(getNodeEventPool('northern-continent', 'lantern-deep', 'ld-1')).toBeUndefined();
        const second = resolveMapEvent(first.state);
        expect(second.event.kind).toBe('none');
        expect(second.state.world.currentMap.consumedNodes).toContain('ld-1');
    });

    it('pins every fight: normals at 13 and 14, the elite at 14, the Act Boss at 67', () => {
        const fights = payloads.filter(p => p.kind === 'encounter');
        expect(fights).toHaveLength(7);
        for (const payload of fights) {
            if (payload.kind !== 'encounter') continue;
            expect(payload.enemySlug).toBeDefined();
            // A live foe; a new one with no portrait yet shows the frame engine's fallback.
            expect(EnemyLibrary.map(e => e.id)).toContain(ENEMY_REGISTRY[payload.enemySlug as keyof typeof ENEMY_REGISTRY]?.id);
            if (payload.isBoss) expect(payload.level).toBe(67);
            else expect([13, 14]).toContain(payload.level);
        }
    });

    it('rests only in camps: the deep has no settlement inn (Phase 52b)', () => {
        const shelters = payloads.flatMap(p => (p.kind === 'rest' ? [p.shelter] : []));
        expect(shelters).toEqual(['camp', 'camp', 'camp']);
    });

    it('leaves its former gathering node an empty waypoint: no pool, resolves to nothing', () => {
        for (const id of ['ld-7']) expect(kinds[id], id).toBe('none');
    });

    it('seals the vault door: the Labyrinth never opens in play (THE REVAMP R3a, D54)', () => {
        const r = resolveMapEvent(standingOn('ld-15'));
        expect(r.event.kind).toBe('cutscene');
        expect((r.event as { lines: readonly string[] }).lines.join(' ')).toContain('no keyhole');
        expect(r.state.world.currentMap.name).toBe('lantern-deep');
        expect(r.state.world.currentMap.currentNode).toBe('ld-15');
    });

    it('keeps the way on open past the sealed vault door', () => {
        const r = resolveMapEvent(standingOn('ld-15'));
        for (const next of ['ld-16', 'ld-17']) {
            expect(r.state.world.currentMap.availableNodes).toContain(next);
        }
    });

    it('seals the deep stair: it leads nowhere and the map stays put (D61)', () => {
        const r = resolveMapEvent(standingOn('ld-18'));
        expect(r.event.kind).toBe('cutscene');
        expect(r.state.world.currentContinent.name).toBe('northern-continent');
        expect(r.state.world.currentMap.name).toBe('lantern-deep');
        expect(r.state.world.currentMap.currentNode).toBe('ld-18');
    });
});

describe('the removed story is gone from Chapters 2 to 4 (177.12, A13)', () => {
    it('reads the Charcoal Wood and Beacon Crags descriptions as written', () => {
        expect(getMapDefinition('coastal-continent', 'charcoal-wood').description).toMatch(/^A wood that grows out of a burying ground/);
        expect(getMapDefinition('northern-continent', 'beacon-crags').description).toMatch(/^The beacon burns for no one/);
    });
});

describe('the Lantern Deep is written: no placeholder left (316.5, A5)', () => {
    const PLACEHOLDER = /\[(?:content|NPC Content Needed)\]/;

    it('reads its map description as written', () => {
        expect(lanternDeep.description).not.toMatch(PLACEHOLDER);
        expect(lanternDeep.description).toContain('giant');
    });

    it('carries no placeholder in any line of its pools, its cache actions included', () => {
        for (const node of lanternDeep.nodes) {
            const pool = getNodeEventPool('northern-continent', 'lantern-deep', node.id);
            for (const entry of pool?.entries ?? []) {
                expect(JSON.stringify(entry.payload), node.id).not.toMatch(PLACEHOLDER);
            }
        }
    });

    it('names the Creditor at the door fight', () => {
        const door = getNodeEventPool('northern-continent', 'lantern-deep', 'ld-16')!.entries[0]!.payload;
        expect(door).toMatchObject({ kind: 'encounter', enemySlug: 'creditor', isBoss: true });
        expect((door as { description?: string }).description).toMatch(/^Obadiah Strand, the Creditor/);
    });

    it('ends Act 1 at the deep stair on the Keeper asking for the pieces', () => {
        const stair = getNodeEventPool('northern-continent', 'lantern-deep', 'ld-18')!.entries[0]!.payload as { lines: readonly string[] };
        expect(stair.lines.length).toBeLessThanOrEqual(6);
        expect(stair.lines.join(' ')).toContain('I was paid to let the Lamp down');
        expect(stair.lines.join(' ')).toContain('I forgive nothing');
        expect(stair.lines[stair.lines.length - 1]).toMatch(/^So I ask it of you\. Give them to me/);
    });
});

describe('Act 1 is the whole world (THE REVAMP R3a, D53)', () => {
    const ACT1 = [
        ['coastal-continent', 'breakwater'],
        ['coastal-continent', 'charcoal-wood'],
        ['northern-continent', 'beacon-crags'],
        ['northern-continent', 'lantern-deep'],
    ] as const;

    it('no Act 1 door leads off Act 1, and none opens the Labyrinth', () => {
        const act1Names: readonly string[] = ACT1.map(([, m]) => m);
        for (const [continent, map] of ACT1) {
            for (const node of getMapDefinition(continent, map).nodes) {
                const pool = getNodeEventPool(continent, map, node.id);
                for (const entry of pool?.entries ?? []) {
                    expect(entry.kind, `${node.id}`).not.toBe('labyrinth');
                    if (entry.payload.kind === 'travel') {
                        const destination = entry.payload.destination;
                        const leadsTo = 'map' in destination ? destination.map : map;
                        expect(act1Names, `${node.id}`).toContain(leadsTo);
                    }
                }
            }
        }
    });
});
