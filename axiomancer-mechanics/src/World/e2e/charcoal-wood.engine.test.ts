/**
 * The Charcoal Wood — Act 1, map 2.
 *
 * Pins the second Act 1 map:
 * - the Breakwater's river bridge leads here, and this map's stair cave leads
 *   on into the Beacon Crags;
 * - the map borrows the shipped builders and the northern forest's roster,
 *   with one authored event on every node but its waypoints and one
 *   Anvil near its exit;
 * - the forest roster is level 9 and up, so every fight here is pinned low.
 *
 * The generic gauntlet invariants (road reachability, column law, ribs, distinct
 * coordinates) run over this map in `map-traversal.engine.test.ts` like every
 * other registered map. The layout pins live in mobile, where the landmarks
 * and the sheet are.
 */

import { describe, expect, it } from 'vitest';
import { takeTravel } from '../MapEvents/travel';

import { getMapDefinition, createMapState, resolveMapEvent, getNodeEventPool, getNodeScene, isBeforeScene } from '../index';
import { auditMapTraversal } from '../world.reducer';
import { createNewGameState } from '../../Game/game.reducer';
import { EnemiesByMap } from '../../Enemy/enemy.library';
import type { GameState } from '../../Game/types';
import { resolvePastScene } from '../../test-utils/past-scene';

const charcoalWood = getMapDefinition('coastal-continent', 'charcoal-wood');
const breakwater = getMapDefinition('coastal-continent', 'breakwater');

/** A fresh game standing on `nodeId` of `map`. */
function standingOn(map: typeof charcoalWood, nodeId: string): GameState {
    const base = createNewGameState();
    return {
        ...base,
        world: {
            ...base.world,
            currentMap: { ...createMapState(map), currentNode: nodeId },
        },
    };
}

/** A node's own event: a start node's scene plays first, so resolve past it. */
function ownEvent(state: GameState) {
    const first = resolveMapEvent(state);
    return isBeforeScene(first.event) ? resolveMapEvent(first.state) : first;
}

describe('the Charcoal Wood map', () => {
    it('carries one node per landmark on the forest plate (D25: 20)', () => {
        expect(charcoalWood.nodes).toHaveLength(20);
        expect(charcoalWood.nodes.map(n => n.id)).toEqual(
            Array.from({ length: 20 }, (_, i) => `cw-${i + 1}`),
        );
    });

    it('ends every run at the stair cave', () => {
        const audit = auditMapTraversal(charcoalWood);
        expect(audit.terminalNodes).toEqual(['cw-20']);
    });

    it('draws the Act 1 pool (D61)', () => {
        expect(EnemiesByMap['charcoal-wood']).toBe(EnemiesByMap['breakwater']);
    });
});

describe('the Charcoal Wood\'s events (D29)', () => {
    const kinds = Object.fromEntries(
        charcoalWood.nodes.map(n => [n.id, ownEvent(standingOn(charcoalWood, n.id)).event.kind]),
    );
    /** Each node's authored payload (every Charcoal Wood pool has one entry). */
    const payloads = charcoalWood.nodes.flatMap(
        n => getNodeEventPool('coastal-continent', 'charcoal-wood', n.id)?.entries[0]?.payload ?? [],
    );

    it('resolves an authored event on every node but its waypoints', () => {
        expect(Object.values(kinds)).not.toContain('empty');
        expect(Object.keys(kinds)).toHaveLength(20);
    });

    it('spreads 7 encounters, 3 rests, 3 loot caches, 3 waypoints, 1 hazard, 1 Anvil, an arrival scene and a door', () => {
        const tally: Record<string, number> = {};
        for (const k of Object.values(kinds)) tally[k] = (tally[k] ?? 0) + 1;
        expect(tally).toEqual({
            encounter: 7, rest: 3, 'loot-cache': 3, none: 4, hazard: 1, village: 1, travel: 1,
        });
    });

    it('keeps its Anvil at the well, cw-18 (D61, R3b)', () => {
        expect(kinds['cw-18']).toBe('village');
    });

    it('opens on the arrival over the river bridge: a slot scene, then an empty waypoint', () => {
        const first = resolveMapEvent(standingOn(charcoalWood, 'cw-1'));
        expect(isBeforeScene(first.event)).toBe(true);
        expect(first.event).toMatchObject({ kind: 'cutscene', scene: 'charcoal-wood-arrival', slot: 'before' });
        expect(getNodeEventPool('coastal-continent', 'charcoal-wood', 'cw-1')).toBeUndefined();
        expect(resolveMapEvent(first.state).event.kind).toBe('none');
    });

    it('pins every fight: 10 and 11 around the wood, the Collier at 21', () => {
        const fights = payloads.filter(p => p.kind === 'encounter');
        expect(fights).toHaveLength(7);
        for (const payload of fights) {
            if (payload.kind !== 'encounter') continue;
            expect(payload.enemySlug).toBeDefined();
            if (payload.isBoss) expect(payload.level).toBe(21);
            else expect([10, 11]).toContain(payload.level);
        }
    });

    it('leaves its former gathering nodes an empty waypoint: no pool, resolves to nothing', () => {
        for (const id of ['cw-4', 'cw-8', 'cw-14']) expect(kinds[id], id).toBe('none');
    });

    it('goes down the stair cave into the Beacon Crags, on the northern continent (Act 1, map 3)', () => {
        const offer = resolveMapEvent(standingOn(charcoalWood, 'cw-20'));
        expect(offer.event.kind).toBe('travel');
        const r = { state: takeTravel(offer.state) };
        expect(r.state.world.currentContinent.name).toBe('northern-continent');
        expect(r.state.world.currentMap.name).toBe('beacon-crags');
        expect(r.state.world.currentMap.currentNode).toBe('bc-1');
    });
});

describe('the Act 1 chain so far', () => {
    it('crosses the Breakwater\'s river bridge into the Charcoal Wood, at the bridge end', () => {
        const offer = resolvePastScene(standingOn(breakwater, 'bw-b2'));
        expect(offer.event.kind).toBe('travel');
        const r = { state: takeTravel(offer.state) };
        expect(r.state.world.currentMap.name).toBe('charcoal-wood');
        expect(r.state.world.currentMap.currentNode).toBe('cw-1');
    });
});

describe('the Charcoal Wood\'s written lines', () => {
    const payloadOf = (id: string) => getNodeEventPool('coastal-continent', 'charcoal-wood', id)!.entries[0]!.payload as
        { description?: string; prompt?: string };

    it('tells the river bridge arrival in three panels, the Keeper under the Lamp last', () => {
        const scene = getNodeScene('coastal-continent', 'charcoal-wood', 'cw-1')!.before!;
        expect(scene.lines).toHaveLength(3);
        expect(scene.lines[0]).toMatch(/^The bridge is two hundred and twelve paces/);
        expect(scene.lines[1]).toMatch(/^Clearings cut in rings\. Clamps smoking under sod\./);
        expect(scene.lines[2]).toContain('I stood under it.');
        expect(scene.description).toBeUndefined();
    });

    it('names the Collier at the door fight, and every fight carries a line', () => {
        expect(payloadOf('cw-17').description).toContain('Absalom Tarr, the Collier');
        for (const id of ['cw-5', 'cw-7', 'cw-10', 'cw-12', 'cw-16', 'cw-19']) {
            expect(payloadOf(id).description, id).toBeTruthy();
        }
    });

    it('gives the well its own host line and the stair cave its prompt', () => {
        expect(payloadOf('cw-18').description).toMatch(/Hester Coyle keeps it/);
        expect(payloadOf('cw-20').prompt).toMatch(/the beacon burns\.$/);
    });

    it('plays the camp, hazard and last fight lines word for word on their own nodes', () => {
        const text = (id: string) => JSON.stringify(getNodeEventPool('coastal-continent', 'charcoal-wood', id) ?? {});
        const LINES: ReadonlyArray<readonly [string, string]> = [
            ['cw-3', 'Before the shrine the bowls hold charcoal where a pilgrim once left bread, for here even prayer is paid in fire.'],
            ['cw-9', 'I remember the deer standing in the open like cattle.'],
            ['cw-11', 'You climb and pull it up after you and sleep above the water, and nothing below can reach.'],
            ['cw-15', 'Caleb Sowerby, the burners’ reeve, gives the price before he gives his name.'],
            ['cw-19', 'Caves lie in the south where many have entered only to exit as a shadow of who they once were. They went in to wait out the cold.'],
        ];
        for (const [id, line] of LINES) expect(text(id), id).toContain(line);
    });

    it('gives each tower and hermit cache action to its own choice', () => {
        const actions = (id: string) =>
            (getNodeEventPool('coastal-continent', 'charcoal-wood', id)!.entries[0]!.payload as { actions?: unknown }).actions;
        expect(actions('cw-2')).toEqual({
            card: 'Climb the bare wall to the cradle and see what the warden watched for',
            item: 'Search the warden’s coat where he sat down beside the cradle',
        });
        expect(actions('cw-13')).toEqual({
            card: 'Sit at the cold hearth and read what the hermit scratched above it',
            item: 'Take what the hermit left on his shelf, and leave the kindling be',
        });
    });

    it('carries no [content] placeholder on any node', () => {
        for (let i = 2; i <= 20; i++) {
            const pool = getNodeEventPool('coastal-continent', 'charcoal-wood', `cw-${i}`);
            expect(JSON.stringify(pool ?? {}), `cw-${i}`).not.toContain('[content]');
        }
        expect(charcoalWood.description).not.toContain('[content]');
    });
});
