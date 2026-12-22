/**
 * The seven foes cut from Chapter 1 come home to the later maps: each node's
 * fight, answered through the map's own event resolver, meets
 * the foe and level its table row names. In the fight that foe plays its
 * opening loop, and when its VITAE reaches its 30% line its DANGER fires on
 * its next turn, and not before. The Breakwater still binds none of them.
 *
 * Fixed RNG; no disk / network / TTY.
 */

import { describe, expect, it } from 'vitest';

import { BC_ENCOUNTER_FOES, BW_ELITE_DRAWS, BW_ENCOUNTER_FOES, CW_ENCOUNTER_FOES, LD_ENCOUNTER_FOES } from '../MapEvents/content';
import { createMapState, getMapDefinition, getNodeEventPool } from '../index';
import { createNewGameState } from '../../Game/game.reducer';
import type { GameState } from '../../Game/types';
import { ENEMY_REGISTRY } from '../../Enemy/enemy.library';
import {
    initializeCombatEncounter, rollEncounterDice, resolveThreatPhase,
} from '../../Combat/combat.engine';
import type { CombatEncounterState, CombatEvent } from '../../Combat/combat.encounter.types';
import { resolvePastScene } from '../../test-utils/past-scene';

const rng = (): number => 0.5;

type Home = {
    node: string;
    continent: 'coastal-continent' | 'northern-continent';
    map: 'charcoal-wood' | 'beacon-crags' | 'lantern-deep';
    slug: keyof typeof ENEMY_REGISTRY;
    level: number;
};

/** The seven nodes and the foe each one holds, from the roster tables. */
const HOMES: readonly Home[] = [
    { node: 'cw-5', continent: 'coastal-continent', map: 'charcoal-wood', slug: 'gallows-crow', level: 10 },
    { node: 'cw-10', continent: 'coastal-continent', map: 'charcoal-wood', slug: 'smokehouse-gutter', level: 10 },
    { node: 'bc-10', continent: 'northern-continent', map: 'beacon-crags', slug: 'toll-keeper', level: 12 },
    { node: 'bc-13', continent: 'northern-continent', map: 'beacon-crags', slug: 'crane-hook', level: 12 },
    { node: 'ld-3', continent: 'northern-continent', map: 'lantern-deep', slug: 'lamprey-knot', level: 13 },
    { node: 'ld-12', continent: 'northern-continent', map: 'lantern-deep', slug: 'wreck-picker', level: 14 },
    { node: 'ld-13', continent: 'northern-continent', map: 'lantern-deep', slug: 'curfew-ringer', level: 14 },
];

const TABLES = { 'charcoal-wood': CW_ENCOUNTER_FOES, 'beacon-crags': BC_ENCOUNTER_FOES, 'lantern-deep': LD_ENCOUNTER_FOES };

/** The node's fight, answered where the map would answer it. */
function fightAt({ node, continent, map }: Home): CombatEncounterState {
    const fresh = createNewGameState();
    const state: GameState = {
        ...fresh,
        player: { ...fresh.player, health: 5000, maxHealth: 5000 },
        world: { ...fresh.world, currentMap: { ...createMapState(getMapDefinition(continent, map)), currentNode: node } },
    };
    const { event } = resolvePastScene(state, rng);
    expect(event.kind, node).toBe('encounter');
    if (event.kind !== 'encounter') throw new Error(node);
    const foe = event.encounter.enemies[0]!;
    return rollEncounterDice(initializeCombatEncounter(state.player, foe, undefined, 7), rng).state;
}

const telegraph = (s: CombatEncounterState) => s.threatPhases[s.currentPhaseIndex]!.enemyMove!;
const fired = (events: readonly CombatEvent[]) =>
    events.filter((e): e is Extract<CombatEvent, { kind: 'threat-fired' }> => e.kind === 'threat-fired').map(e => e.description);

describe('the seven benched foes come home (321.2)', () => {
    it.each(HOMES)('$node holds the $slug at level $level, and its table row says so', (home) => {
        const row = TABLES[home.map][home.node]!;
        expect(row).toMatchObject({ slug: home.slug, level: home.level });
        const pool = getNodeEventPool(home.continent, home.map, home.node)!;
        expect(pool.entries.map(e => (e.payload as { enemySlug?: string }).enemySlug)).toEqual([home.slug]);
    });

    it.each(HOMES)('$node: the foe plays its opening loop and fires its DANGER at its 30% line', (home) => {
        const source = ENEMY_REGISTRY[home.slug];
        const danger = source.phases![1]!.danger!;
        let s = fightAt(home);
        expect(s.enemy.id).toBe(source.id);
        expect(s.enemy.level).toBe(home.level);
        expect(s.enemy.difficulty).toBe('normal');

        for (const name of source.phases![0]!.moves.map(m => m.name)) {
            expect(telegraph(s)).toMatchObject({ phase: 0, name, danger: false });
            const res = resolveThreatPhase({ ...s, enemy: { ...s.enemy, health: s.enemy.maxHealth } }, rng);
            expect(fired(res.events)[0]).toMatch(new RegExp(`^${name}: `));
            s = res.state;
        }

        const crossed = resolveThreatPhase({ ...s, enemy: { ...s.enemy, health: Math.floor(s.enemy.maxHealth * 0.3) } }, rng);
        expect(crossed.events).toContainEqual({ kind: 'enemy-phase-entered', enemyId: source.id, phase: 1, danger: danger.name });
        s = crossed.state;
        expect(telegraph(s)).toMatchObject({ phase: 1, danger: true, kind: 'danger' });
        const res = resolveThreatPhase(s, rng);
        expect(fired(res.events)[0]).toMatch(new RegExp(`^${danger.name}: `));
    });

    it('the Toll-Keeper is staged as a normal with two phases, its 30% DANGER its old 60% one', () => {
        const keeper = ENEMY_REGISTRY['toll-keeper'];
        expect(keeper.difficulty).toBe('normal');
        expect(keeper.phases).toHaveLength(2);
        expect(keeper.phases![1]!.danger!.name).toBe('Compound Interest');
    });

    it('the Breakwater still binds none of the seven', () => {
        const slugs = new Set(HOMES.map(h => h.slug as string));
        for (const row of Object.values(BW_ENCOUNTER_FOES)) expect(slugs.has(row.slug), row.slug).toBe(false);
        for (const draw of Object.values(BW_ELITE_DRAWS)) for (const row of draw) expect(slugs.has(row.slug), row.slug).toBe(false);
    });

    it('each foe\'s lore now names its new map', () => {
        for (const h of HOMES) expect(ENEMY_REGISTRY[h.slug].mapName, h.slug).toBe(h.map);
    });
});
