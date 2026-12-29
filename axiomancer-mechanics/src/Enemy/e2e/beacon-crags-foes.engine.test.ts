/**
 * Hermetic E2E: the Beacon Crags' own foes. The Rimed Climber (a normal at
 * the arch bridge) and the Lightless Brother (the ruined chapel's elite,
 * drawn per run against the Green Jelly) play exactly their tables' moves, in
 * order, with each rider resolved by the engine
 * (`Combat/combat.enemy-riders.ts`). Then every Crags fight node is fought
 * through the map's own event resolver.
 *
 * Numbers are the tables' scaled with `scaleMoveNumber` from the authored
 * level (2 for a normal, 3 for an elite) to the node's level. Fixed RNG; no
 * disk / network / TTY.
 */

import { describe, it, expect } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../types';
import { ENEMY_REGISTRY, GreenJelly, LightlessBrother, RimedClimber } from '../enemy.library';
import { PHASES_AUTHORED_LEVEL } from '../enemy-phases';
import { enemyPhaseKeywords } from '../enemy-keywords';
import { deepClone } from '../../Utils';
import { scaleEnemyToLevel } from '../../World/encounter';
import { payloadDifficulty } from '../../World/encounter-tier';
import { isEliteNode } from '../../World/elite-respawn';
import { BC_ELITE_DRAWS, BC_ENCOUNTER_FOES } from '../../World/MapEvents/content';
import { createMapState, getMapDefinition, getNodeEventPool } from '../../World';
import { createNewGameState } from '../../Game/game.reducer';
import type { GameState } from '../../Game/types';
import { resolvePastScene } from '../../test-utils/past-scene';
import { registerSandboxCards } from '../../Cards/cards.sandbox';
import {
    initializeCombatEncounter, rollEncounterDice, resolveThreatPhase, threatHits,
} from '../../Combat/combat.engine';
import { scaleMoveNumber } from '../../Combat/combat.threat';
import {
    carriesNames, foeCarriesStatus, guardGainedThisTurn, namesOf, riderTurnEnd, scaleRider,
} from '../../Combat/combat.enemy-riders';
import { initProgramLedger } from '../../Combat/combat.card-program';
import type { CombatEncounterState, CombatEvent } from '../../Combat/combat.encounter.types';

const rng = (): number => 0.5;

registerSandboxCards([
    {
        id: 'qa-crags-free', name: 'QA Crags', color: 'body',
        description: 'crags fixture', tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        free: { damage: 1 },
    },
]);
const DECK = ['qa-crags-free'];
const CARD = 'qa-crags-free';

function makePlayer(): Character {
    const p = deepClone(Player);
    p.knownCards = [CARD];
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.health = 500; p.maxHealth = 500;
    p.effects = [];
    return p;
}

/** The foe as its Crags node fights it. */
function atLevel(foe: Enemy, level: number): Enemy {
    return { ...scaleEnemyToLevel(foe, level), effects: [] };
}

/** Opens the fight with the foe about to play `move` (in `phase`, 0 = the opening loop). */
function at(foe: Enemy, move: string, phase = 0): CombatEncounterState {
    const s = rollEncounterDice(initializeCombatEncounter(makePlayer(), foe, DECK, 7), rng).state;
    const idx = s.threatPhases.findIndex(p => p.enemyMove?.name === move && p.enemyMove.phase === phase);
    expect(idx, `${foe.id} has no ${move} in phase ${phase}`).toBeGreaterThanOrEqual(0);
    return { ...s, currentPhaseIndex: idx, hand: [], guard: 0, conviction: 0 };
}

/** The foe's turn: what the player lost, and the state after. */
function foeTurn(s: CombatEncounterState, roll: () => number = rng) {
    const res = resolveThreatPhase(s, roll);
    return { lost: s.player.health - res.state.player.health, next: res.state, events: res.events };
}

/** Every foe's phases as `kind name` lines, and its DANGERs. */
function shape(foe: Enemy): { moves: string[][]; dangers: (string | undefined)[] } {
    return {
        moves: (foe.phases ?? []).map(p => p.moves.map(m => `${m.kind} ${m.name}`)),
        dangers: (foe.phases ?? []).map(p => p.danger && `${p.danger.kind} ${p.danger.name}`),
    };
}

const withNames = (s: CombatEncounterState, n: number): CombatEncounterState =>
    ({ ...s, enemyRiders: { ...s.enemyRiders, verse: n } });

/** The arch bridge's level and the ruined chapel's (the Crags' pinned node levels). */
const CLIMBER_LEVEL = BC_ENCOUNTER_FOES['bc-11']!.level;
const BROTHER_LEVEL = BC_ENCOUNTER_FOES['bc-8']!.level;
const nc = (n: number) => scaleMoveNumber(n, CLIMBER_LEVEL, PHASES_AUTHORED_LEVEL.normal);
const eb = (n: number) => scaleMoveNumber(n, BROTHER_LEVEL, PHASES_AUTHORED_LEVEL.elite);

describe('A5 — the Crags\' two foes play exactly their tables', () => {
    it('the Rimed Climber: Ice-Axe, Rope Up, Whiteout, and Fall Together at 30%', () => {
        expect(RimedClimber.difficulty).toBe('normal');
        expect(RimedClimber.level).toBe(12);
        expect(shape(RimedClimber)).toEqual({
            moves: [
                ['attack Ice-Axe', 'defend Rope Up', 'status Whiteout'],
                ['attack Ice-Axe', 'defend Rope Up', 'status Whiteout'],
            ],
            dangers: [undefined, 'danger Fall Together'],
        });
        const [axe, rope, whiteout] = RimedClimber.phases![0]!.moves;
        expect(axe).toMatchObject({ damage: 7, rider: { kind: 'no-guard-bonus', damage: 3 } });
        expect(rope).toMatchObject({ ward: 8, unbroken: { shock: 1 } });
        expect(whiteout).toMatchObject({ brittle: 2 });
        expect(RimedClimber.phases![1]!.danger!.rider).toEqual({ kind: 'missing-vitae-hit', per: 4, self: 10 });
        expect(enemyPhaseKeywords(RimedClimber)).toEqual(['guard', 'brittle', 'shock', 'unbroken']);
        expect(carriesNames(RimedClimber)).toBe(false);
    });

    it('the Lightless Brother: Read a Name, Vigil, Snuff; Put Down What You Carry at 60%, The Youngest Name Last at 30%', () => {
        expect(LightlessBrother.difficulty).toBe('elite');
        expect(LightlessBrother.level).toBe(13);
        const loop = ['status Read a Name', 'defend Vigil', 'attack Snuff'];
        expect(shape(LightlessBrother)).toEqual({
            moves: [loop, loop, loop],
            dangers: [undefined, 'danger Put Down What You Carry', 'danger The Youngest Name Last'],
        });
        const [read, vigil, snuff] = LightlessBrother.phases![0]!.moves;
        expect(read!.rider).toEqual({ kind: 'names-read', names: 1 });
        expect(vigil!.rider).toEqual({ kind: 'names-ward', ward: 4 });
        expect(snuff).toMatchObject({ damage: 6, rider: { kind: 'names-snuff', damage: 2, scour: 1 } });
        expect(LightlessBrother.phases![1]!.danger).toMatchObject({ tangle: 3, undertow: 'heart' });
        expect(LightlessBrother.phases![2]!.danger!.rider).toEqual({ kind: 'names-call', damage: 4 });
        expect(enemyPhaseKeywords(LightlessBrother)).toEqual(['guard', 'scour', 'tangle', 'seized']);
        expect(carriesNames(LightlessBrother)).toBe(true);
    });

    it('the new riders scale their level-bound numbers and keep their counts and shares', () => {
        const x10 = (n: number) => n * 10;
        expect(scaleRider({ kind: 'no-guard-bonus', damage: 3 }, x10)).toEqual({ kind: 'no-guard-bonus', damage: 30 });
        expect(scaleRider({ kind: 'missing-vitae-hit', per: 4, self: 10 }, x10)).toEqual({ kind: 'missing-vitae-hit', per: 4, self: 10 });
        expect(scaleRider({ kind: 'names-read', names: 1 }, x10)).toEqual({ kind: 'names-read', names: 1 });
        expect(scaleRider({ kind: 'names-ward', ward: 4 }, x10)).toEqual({ kind: 'names-ward', ward: 40 });
        expect(scaleRider({ kind: 'names-snuff', damage: 2, scour: 1 }, x10)).toEqual({ kind: 'names-snuff', damage: 20, scour: 1 });
        expect(scaleRider({ kind: 'names-call', damage: 4 }, x10)).toEqual({ kind: 'names-call', damage: 40 });
    });
});

describe('the Rimed Climber\'s riders (at the arch bridge\'s level)', () => {
    const climber = atLevel(RimedClimber, CLIMBER_LEVEL);

    it('Ice-Axe: 7, and +3 on a turn you gained no GUARD', () => {
        const s = at(climber, 'Ice-Axe');
        expect(threatHits(s)).toEqual([nc(7) + nc(3)]);
        expect(threatHits({ ...s, guard: 2 })).toEqual([nc(7)]);
        expect(foeTurn(s).lost).toBe(nc(7) + nc(3));
        // GUARD a held GUARD carried in from the foe's last turn is not gained this turn.
        const held = { ...s, guard: 5, enemyRiders: { ...s.enemyRiders, guardMark: 5 } };
        expect(guardGainedThisTurn(held)).toBe(0);
        expect(threatHits(held)).toEqual([nc(7) + nc(3)]);
        expect(threatHits({ ...held, guard: 6 })).toEqual([nc(7)]);
    });

    it('the foe\'s turn end marks the GUARD a held GUARD carries, and only that', () => {
        expect(riderTurnEnd({ guardMark: 4 }, 0)).toEqual({ dealtMark: 0 });
        expect(riderTurnEnd(undefined, 3, false, 6)).toEqual({ dealtMark: 3, guardMark: 6 });
    });

    it('Rope Up: GUARD 8 with UNBROKEN SHOCK 1', () => {
        const res = foeTurn(at(climber, 'Rope Up'));
        expect(res.lost).toBe(0);
        expect(res.next.enemyWords?.ward).toBe(nc(8));
        expect(res.next.enemyWords?.unbroken).toMatchObject({ shock: 1 });
    });

    it('Whiteout: BRITTLE 2, scaled to the level', () => {
        const res = foeTurn(at(climber, 'Whiteout'));
        expect(res.lost).toBe(0);
        expect(res.next.enemyWords?.brittle).toBe(nc(2));
    });

    it('Fall Together: a quarter of the VITAE it is missing, then it loses a tenth of its own', () => {
        const s = at(climber, 'Fall Together', 1);
        const max = s.enemy.maxHealth;
        const low = Math.floor(max / 5);
        const hurt = { ...s, enemy: { ...s.enemy, health: low } };
        const hit = Math.floor((max - low) / 4);
        expect(threatHits(hurt)).toEqual([hit]);
        const res = foeTurn(hurt);
        expect(res.lost).toBe(hit);
        expect(res.next.enemy.health).toBe(low - Math.floor(low / 10));
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'missing-vitae-hit', amount: Math.floor(low / 10) });
        // The fall never takes its last VITAE.
        const last = foeTurn({ ...s, enemy: { ...s.enemy, health: 1 } });
        expect(last.next.enemy.health).toBe(1);
    });
});

describe('the Lightless Brother\'s riders (at the ruined chapel\'s level, the elite he is)', () => {
    const brother = atLevel(LightlessBrother, BROTHER_LEVEL);

    it('Read a Name: NAMES +1, counted on the VERSE state', () => {
        const s = at(brother, 'Read a Name');
        const once = foeTurn(s);
        expect(once.lost).toBe(0);
        expect(namesOf(once.next)).toBe(1);
        expect(once.events).toContainEqual({ kind: 'enemy-rider', rider: 'names-read', amount: 1 });
        expect(namesOf(foeTurn(withNames(s, 2)).next)).toBe(3);
    });

    it('Vigil: GUARD 4 per NAME, none with no NAMES', () => {
        const s = at(brother, 'Vigil');
        expect(foeTurn(withNames(s, 3)).next.enemyWords?.ward).toBe(eb(4) * 3);
        expect(foeTurn(s).next.enemyWords?.ward ?? 0).toBe(0);
    });

    it('Snuff: 6, +2 per NAME; with a status of yours on him he SCOURs 1', () => {
        const s = at(brother, 'Snuff');
        expect(threatHits(s)).toEqual([eb(6)]);
        expect(threatHits(withNames(s, 3))).toEqual([eb(6) + eb(2) * 3]);
        const bare = foeTurn(s);
        expect(bare.events.some(e => e.kind === 'enemy-word' && e.word === 'scour')).toBe(false);
        const leeched = { ...s, program: { ...initProgramLedger(), leechTurns: 2, leechPotency: 3 } };
        expect(foeCarriesStatus(leeched)).toBe(true);
        expect(foeCarriesStatus(s)).toBe(false);
        const res = foeTurn(leeched);
        expect(res.lost).toBe(eb(6));
        const scoured = res.events.find((e): e is Extract<CombatEvent, { kind: 'enemy-word' }> =>
            e.kind === 'enemy-word' && e.word === 'scour');
        expect(scoured).toMatchObject({ op: 'stripped', amount: 1, stripped: ['LEECH'] });
        expect(res.next.program?.leechTurns).toBe(0);
    });

    it('Put Down What You Carry: TANGLE 3 and SEIZED heart', () => {
        const res = foeTurn(at(brother, 'Put Down What You Carry', 1));
        expect(res.lost).toBe(0);
        expect(res.next.enemyWords?.tangle).toBe(3);
        expect(res.next.enemyWords?.undertow).toBe('heart');
    });

    it('The Youngest Name Last: 4 per NAME, then the NAMES clear', () => {
        const s = withNames(at(brother, 'The Youngest Name Last', 2), 4);
        expect(threatHits(s)).toEqual([eb(4) * 4]);
        const res = foeTurn(s);
        expect(res.lost).toBe(eb(4) * 4);
        expect(namesOf(res.next)).toBe(0);
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'names-call', amount: 4 });
        // No NAMES read: no hit, and nothing to clear.
        const none = foeTurn(withNames(s, 0));
        expect(none.lost).toBe(0);
    });
});

describe('A5 — the Crags\' nodes bind them, and an e2e fights each Crags fight node', () => {
    it('the arch bridge holds the Rimed Climber at its level', () => {
        expect(BC_ENCOUNTER_FOES['bc-11']).toMatchObject({ slug: 'rimed-climber', level: CLIMBER_LEVEL });
        const pool = getNodeEventPool('northern-continent', 'beacon-crags', 'bc-11')!;
        expect(pool.entries.map(e => (e.payload as { enemySlug?: string }).enemySlug)).toEqual(['rimed-climber']);
    });

    it('the ruined chapel draws the Green Jelly or the Lightless Brother, both as elites, a half each', () => {
        expect(BC_ELITE_DRAWS['bc-8']!.map(f => f.slug)).toEqual(['green-jelly', 'lightless-brother']);
        const entries = getNodeEventPool('northern-continent', 'beacon-crags', 'bc-8')!.entries;
        expect(entries.map(e => e.weight)).toEqual([1, 1]);
        for (const e of entries) {
            const p = e.payload as Parameters<typeof payloadDifficulty>[0] & { level?: number; description?: string };
            expect(payloadDifficulty(p)).toBe('elite');
            expect(p.level).toBe(BROTHER_LEVEL);
            expect(p.description).not.toMatch(/green/i);
        }
        expect(isEliteNode('northern-continent', 'beacon-crags', 'bc-8')).toBe(true);
    });

    const map = getMapDefinition('northern-continent', 'beacon-crags');

    /** The node's fight, answered where the map answers it, with the map's pool roll at `roll`. */
    function fightAt(node: string, roll: number): CombatEncounterState {
        const fresh = createNewGameState();
        const state: GameState = {
            ...fresh,
            player: { ...fresh.player, health: 5000, maxHealth: 5000 },
            world: { ...fresh.world, currentMap: { ...createMapState(map), currentNode: node } },
        };
        const { event } = resolvePastScene(state, () => roll);
        expect(event.kind, node).toBe('encounter');
        if (event.kind !== 'encounter') throw new Error(node);
        return rollEncounterDice(initializeCombatEncounter(state.player, event.encounter.enemies[0]!, undefined, 7), rng).state;
    }

    const fightNodes = map.nodes.filter(n =>
        getNodeEventPool('northern-continent', 'beacon-crags', n.id)?.entries[0]?.payload.kind === 'encounter').map(n => n.id);

    it('the Crags\' fight nodes are the six the tables name', () => {
        expect([...fightNodes].sort()).toEqual(Object.keys(BC_ENCOUNTER_FOES).sort());
    });

    it('every Crags fight node meets its foe, which plays its turns on the player', () => {
        const met = new Set<string>();
        for (const node of fightNodes) {
            for (const roll of [0.1, 0.9]) {
                let s = fightAt(node, roll);
                const slug = (Object.keys(ENEMY_REGISTRY) as (keyof typeof ENEMY_REGISTRY)[])
                    .find(k => ENEMY_REGISTRY[k].id === s.enemy.id)!;
                met.add(`${node} ${slug}`);
                const row = BC_ELITE_DRAWS[node]?.find(f => f.slug === slug) ?? BC_ENCOUNTER_FOES[node]!;
                expect(row.slug, node).toBe(slug);
                expect(s.enemy.level, node).toBe(row.level);
                const start = s.player.health;
                let fired = 0;
                for (let turn = 0; turn < 4; turn++) {
                    const res = resolveThreatPhase({ ...s, enemy: { ...s.enemy, health: s.enemy.maxHealth } }, rng);
                    fired += res.events.filter(e => e.kind === 'threat-fired').length;
                    s = res.state;
                }
                expect(fired, node).toBe(4);
                expect(s.phase, node).not.toBe('complete');
                expect(s.player.health, node).toBeLessThan(start);
            }
        }
        expect([...met].filter(m => m.startsWith('bc-8 ')).sort()).toEqual(['bc-8 green-jelly', 'bc-8 lightless-brother']);
        expect(met).toContain('bc-11 rimed-climber');
    });

    it('the Green Jelly still stands in the library as the ruined chapel\'s other draw', () => {
        expect(ENEMY_REGISTRY['green-jelly']).toBe(GreenJelly);
        expect(ENEMY_REGISTRY['lightless-brother']).toBe(LightlessBrother);
        expect(ENEMY_REGISTRY['rimed-climber']).toBe(RimedClimber);
    });
});
