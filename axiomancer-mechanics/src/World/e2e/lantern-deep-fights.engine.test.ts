/**
 * Hermetic E2E — every Lantern Deep fight node, answered through
 * the map's own event resolver: `ld-3`, `ld-5`, `ld-11`, `ld-12` and `ld-13`
 * meet the foe their row names, and the central aqueduct (`ld-8`) draws the
 * Green Jelly or the Lampwright per run from the run's seeded RNG, one seed
 * always the same foe. In each fight the foe plays its opening loop, and each
 * of its DANGERs fires at its line. The Creditor's door (`ld-16`) is the next
 * chunk's.
 *
 * Seeded RNG; no disk / network / TTY.
 */

import { afterEach, describe, expect, it } from 'vitest';

import { LD_ELITE_DRAWS, LD_ENCOUNTER_FOES } from '../MapEvents/content';
import { LATER_MAP_ARRIVAL_LINES } from '../MapEvents/arrival-lines';
import { createMapState, getMapDefinition, getNodeEventPool } from '../index';
import { createNewGameState } from '../../Game/game.reducer';
import type { GameState } from '../../Game/types';
import { ENEMY_REGISTRY, type EnemySlug } from '../../Enemy/enemy.library';
import { PHASE_LINES, enemyPhaseTier } from '../../Enemy/enemy-phases';
import { initializeCombatEncounter, rollEncounterDice, resolveThreatPhase } from '../../Combat/combat.engine';
import type { CombatEncounterState, CombatEvent } from '../../Combat/combat.encounter.types';
import { getRng, setRng, setSeed } from '../../Utils/rng';
import { resolvePastScene } from '../../test-utils/past-scene';

const rng = (): number => 0.5;
const SEEDS = Array.from({ length: 40 }, (_u, i) => i + 1);

const original = getRng();
afterEach(() => setRng(original));

/** Standing on a Lantern Deep node, about to answer its arrival. */
function standingOn(node: string): GameState {
    const fresh = createNewGameState();
    return {
        ...fresh,
        player: { ...fresh.player, health: 5000, maxHealth: 5000 },
        world: {
            ...fresh.world,
            currentMap: { ...createMapState(getMapDefinition('northern-continent', 'lantern-deep')), currentNode: node },
        },
    };
}

/** The node's fight, answered where the map would answer it (`poolRng` is the pool roll). */
function fightAt(node: string, poolRng?: () => number): CombatEncounterState {
    const state = standingOn(node);
    const { event } = poolRng ? resolvePastScene(state, poolRng) : resolvePastScene(state);
    expect(event.kind, node).toBe('encounter');
    if (event.kind !== 'encounter') throw new Error(node);
    return rollEncounterDice(initializeCombatEncounter(state.player, event.encounter.enemies[0]!, undefined, 7), rng).state;
}

/** The foe id the map draws at `node` with the run seeded to `seed`. */
function drawnAt(node: string, seed: number): string {
    setSeed(seed);
    const { event } = resolvePastScene(standingOn(node));
    if (event.kind !== 'encounter') throw new Error(`${node}: ${event.kind}`);
    return event.encounter.enemies[0]!.id;
}

const telegraph = (s: CombatEncounterState) => s.threatPhases[s.currentPhaseIndex]!.enemyMove!;
const fired = (events: readonly CombatEvent[]) =>
    events.filter((e): e is Extract<CombatEvent, { kind: 'threat-fired' }> => e.kind === 'threat-fired').map(e => e.description);

/** Plays the foe's opening loop in order, then walks each line down and fires its DANGER. */
function fightThrough(start: CombatEncounterState, slug: EnemySlug): void {
    const source = ENEMY_REGISTRY[slug];
    let s = start;
    expect(s.enemy.id).toBe(source.id);
    for (const name of source.phases![0]!.moves.map(m => m.name)) {
        expect(telegraph(s)).toMatchObject({ phase: 0, name, danger: false });
        const res = resolveThreatPhase({ ...s, enemy: { ...s.enemy, health: s.enemy.maxHealth } }, rng);
        expect(fired(res.events)[0]).toMatch(new RegExp(`^${name}: `));
        s = res.state;
    }
    // A foe staged above its own tier (the Green Jelly as an elite) stops at its last authored phase.
    const lines = PHASE_LINES[enemyPhaseTier(s.enemy.difficulty)].slice(0, source.phases!.length - 1);
    expect(lines.length).toBeGreaterThan(0);
    lines.forEach((line, i) => {
        const phase = i + 1;
        const danger = source.phases![phase]!.danger!;
        const crossed = resolveThreatPhase({ ...s, enemy: { ...s.enemy, health: Math.floor(s.enemy.maxHealth * line) } }, rng);
        expect(crossed.events).toContainEqual({ kind: 'enemy-phase-entered', enemyId: source.id, phase, danger: danger.name });
        s = crossed.state;
        expect(telegraph(s)).toMatchObject({ phase, danger: true, kind: 'danger', name: danger.name });
        const res = resolveThreatPhase(s, rng);
        expect(fired(res.events)[0]).toMatch(new RegExp(`^${danger.name}: `));
        s = res.state;
    });
}

const NORMALS = [
    { node: 'ld-3', slug: 'lamprey-knot' },
    { node: 'ld-5', slug: 'float-eye' },
    { node: 'ld-11', slug: 'tallyman' },
    { node: 'ld-12', slug: 'wreck-picker' },
    { node: 'ld-13', slug: 'curfew-ringer' },
] as const;

describe('A7 — the Lantern Deep\'s fight nodes', () => {
    it.each(NORMALS)('$node holds the $slug at its row\'s level, and the fight walks every phase', ({ node, slug }) => {
        const row = LD_ENCOUNTER_FOES[node]!;
        expect(row.slug).toBe(slug);
        const pool = getNodeEventPool('northern-continent', 'lantern-deep', node)!;
        expect(pool.entries.map(e => (e.payload as { enemySlug?: string }).enemySlug)).toEqual([slug]);
        const s = fightAt(node);
        expect(s.enemy.level).toBe(row.level);
        expect(s.enemy.difficulty).toBe('normal');
        fightThrough(s, slug);
    });

    it('the mushroom forest is the Tallyman\'s now, and no Deep node line names the Float-Eye there', () => {
        expect(LD_ENCOUNTER_FOES['ld-11']!.slug).toBe('tallyman');
        expect(LATER_MAP_ARRIVAL_LINES['ld-11']).toBeUndefined();
    });
});

describe('A7 — the central aqueduct draws the Green Jelly or the Lampwright per run', () => {
    const DRAW = LD_ELITE_DRAWS['ld-8']!;

    it('its pool holds one weight-1 encounter per foe, both staged as elites at the node\'s level', () => {
        expect(DRAW.map(f => f.slug)).toEqual(['green-jelly', 'lampwright']);
        expect(LD_ENCOUNTER_FOES['ld-8']).toBeUndefined();
        const pool = getNodeEventPool('northern-continent', 'lantern-deep', 'ld-8')!;
        expect(pool.entries.map(e => e.weight)).toEqual([1, 1]);
        expect(pool.entries.map(e => e.payload.kind === 'encounter' && [e.payload.enemySlug, e.payload.level]))
            .toEqual(DRAW.map(f => [f.slug, f.level]));
    });

    it('the node line names neither foe: each shows its own description', () => {
        expect(LATER_MAP_ARRIVAL_LINES['ld-8']).toBeUndefined();
        for (const f of DRAW) expect(f.description, f.slug).toBeUndefined();
    });

    it('the map draws both across seeds, and one seed always draws the same one', () => {
        const drawn = SEEDS.map(seed => drawnAt('ld-8', seed));
        expect([...new Set(drawn)].sort()).toEqual([ENEMY_REGISTRY['green-jelly'].id, ENEMY_REGISTRY.lampwright.id].sort());
        for (const seed of SEEDS.slice(0, 10)) expect(drawnAt('ld-8', seed), `seed ${seed}`).toBe(drawn[seed - 1]);
    });

    it.each([
        { roll: 0.1, slug: 'green-jelly' },
        { roll: 0.9, slug: 'lampwright' },
    ] as const)('a roll of $roll draws the $slug, fought as an elite through every phase', ({ roll, slug }) => {
        const s = fightAt('ld-8', () => roll);
        const row = DRAW.find(f => f.slug === slug)!;
        expect(s.enemy).toMatchObject({ id: ENEMY_REGISTRY[slug].id, difficulty: 'elite', level: row.level });
        fightThrough(s, slug);
    });
});
