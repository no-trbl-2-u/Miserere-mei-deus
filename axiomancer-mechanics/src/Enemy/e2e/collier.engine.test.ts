/**
 * Hermetic E2E: Absalom Tarr, the Collier, the Charcoal Wood's lord at the
 * Wayside Cross (`cw-17`). Four HP phases at the boss lines, each with its
 * entry and DANGER; Bank the Kiln, Rake (bigger when his GUARD held through
 * your turn) and Look (he opens himself, and your mind die sits out).
 *
 * His moves are played at the boss tier's authored level, 2, so every number
 * is the table's own; the node tests read the level the Wood's door pins. Fixed RNG; no disk /
 * network / TTY.
 */

import { describe, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../types';
import { Collier, DeathBeholder, ENEMY_REGISTRY } from '../enemy.library';
import { enemyPhaseKeywords } from '../enemy-keywords';
import { PHASES_AUTHORED_LEVEL } from '../enemy-phases';
import { deepClone } from '../../Utils';
import { scaleEnemyToLevel } from '../../World/encounter';
import { CW_ENCOUNTER_FOES } from '../../World/MapEvents/content';
import { createMapState, getMapDefinition, getNodeEventPool } from '../../World';
import { createNewGameState } from '../../Game/game.reducer';
import type { GameState } from '../../Game/types';
import { resolvePastScene } from '../../test-utils/past-scene';
import { registerSandboxCards } from '../../Cards/cards.sandbox';
import {
    initializeCombatEncounter, resolveThreatPhase, rollEncounterDice, threatHits,
} from '../../Combat/combat.engine';
import { scaleRider } from '../../Combat/combat.enemy-riders';
import type { CombatEncounterState, CombatEvent } from '../../Combat/combat.encounter.types';

const rng = (): number => 0.5;

registerSandboxCards([
    {
        id: 'qa-collier-free', name: 'QA Collier', color: 'body',
        description: 'collier fixture', tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        free: { damage: 1 },
    },
]);
const DECK = ['qa-collier-free'];
const CARD = 'qa-collier-free';

function makePlayer(): Character {
    const p = deepClone(Player);
    p.knownCards = DECK.slice();
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.health = 500; p.maxHealth = 500;
    p.effects = [];
    return p;
}

const AUTHORED = 2;
/** The level the Wayside Cross pins. */
/** Pinned literal: the Collier's door level, not read back from the table it is asserted against. */
const DOOR_LEVEL = 21;
const AT_DOOR: Enemy = { ...scaleEnemyToLevel(Collier, AUTHORED), effects: [] };

/** Opens the fight with the Collier about to play `move` (in `phase`, 0 = the opening loop). */
function at(move: string, phase = 0): CombatEncounterState {
    const s = rollEncounterDice(initializeCombatEncounter(makePlayer(), AT_DOOR, DECK, 7), rng).state;
    const idx = s.threatPhases.findIndex(p => p.enemyMove?.name === move && p.enemyMove.phase === phase);
    expect(idx, `the Collier has no ${move} in phase ${phase}`).toBeGreaterThanOrEqual(0);
    return { ...s, currentPhaseIndex: idx, hand: [], drawPile: [], discard: [], guard: 0 };
}

function foeTurn(s: CombatEncounterState) {
    const res = resolveThreatPhase(s, rng);
    return { lost: s.player.health - res.state.player.health, next: res.state, events: res.events };
}

const withWard = (s: CombatEncounterState, ward: number): CombatEncounterState =>
    ({ ...s, enemyWords: { ...s.enemyWords!, ward } });
const vulnerableOn = (e: Enemy) => e.effects.find(ae => ae.effectId === 'debuff_vulnerable');

describe('A4 — the Collier plays exactly his table', () => {
    it('a boss with four phases: Bank the Kiln, Rake, Look; Look, Rake, Rake; Rake, Look', () => {
        expect(Collier).toMatchObject({ id: 'enemy-collier', difficulty: 'boss', mapName: 'charcoal-wood' });
        expect(Collier.actBoss).toBeUndefined();
        expect(Collier.description).toBe(
            'He banked the oldest kiln over his piece so as not to see what it showed him, and uncovered it every night to look.',
        );
        expect(AUTHORED).toBe(PHASES_AUTHORED_LEVEL.boss);
        const phases = Collier.phases!;
        expect(phases.map(p => p.moves.map(m => `${m.kind} ${m.name}`))).toEqual([
            ['defend Bank the Kiln', 'attack Rake', 'status Look'],
            ['defend Bank the Kiln', 'attack Rake', 'status Look'],
            ['status Look', 'attack Rake', 'attack Rake'],
            ['attack Rake', 'status Look'],
        ]);
        expect(phases.map(p => p.danger && `${p.danger.kind} ${p.danger.name}`)).toEqual([
            undefined, 'danger Smother', 'danger Her Shoes on the Step', 'danger Only the Looking',
        ]);
        expect(phases.map(p => p.entry?.name)).toEqual([undefined, 'THE KILN IS BANKED', 'HE UNCOVERS IT', 'ONLY THE LOOKING']);
        expect(phases[3]!.moves.some(m => (m.ward ?? 0) > 0)).toBe(false);
        expect(enemyPhaseKeywords(Collier)).toEqual(['guard', 'tangle', 'seized', 'barnacle', 'unbroken']);
    });

    it('a boss keeps no mercy fields and carries a journal and aftermath lines', () => {
        expect(Collier.mercyLines).toBeUndefined();
        expect(Collier.mercyEntry).toBeUndefined();
        expect(Collier.journalEntry?.body).toMatch(/Absalom Tarr/);
        expect(Collier.finalBlowLines).toBeDefined();
        expect(Collier.causeLines).toBeDefined();
    });

    it('the new riders scale their damage with level', () => {
        const x3 = (n: number) => n * 3;
        expect(scaleRider({ kind: 'ward-held-bonus', damage: 4 }, x3)).toEqual({ kind: 'ward-held-bonus', damage: 12 });
        expect(scaleRider({ kind: 'unguarded-hit', damage: 24 }, x3)).toEqual({ kind: 'unguarded-hit', damage: 72 });
    });
});

describe('his moves at the door', () => {
    it('Bank the Kiln: GUARD 15, UNBROKEN BARNACLE 1', () => {
        const res = foeTurn(at('Bank the Kiln'));
        expect(res.lost).toBe(0);
        expect(res.next.enemyWords?.ward).toBe(15);
        expect(res.next.enemyWords?.unbroken).toMatchObject({ barnacle: 1 });
    });

    it('Rake: 7, and +4 only when his GUARD held through your turn', () => {
        const s = at('Rake');
        expect(threatHits(s)).toEqual([7]);
        expect(threatHits(withWard(s, 1))).toEqual([11]);
        expect(foeTurn(s).lost).toBe(7);
        expect(foeTurn(withWard(s, 15)).lost).toBe(11);
    });

    it('Bank then Rake: the GUARD you leave standing makes the Rake 11, the GUARD you break keeps it 7', () => {
        const banked = foeTurn(at('Bank the Kiln')).next;
        expect(banked.threatPhases[banked.currentPhaseIndex]!.enemyMove).toMatchObject({ name: 'Rake', phase: 0 });
        // Read on the first round, before the boss clock grows every hit.
        const held = { ...banked, round: 1, guard: 0, hand: [] };
        expect(foeTurn(held).lost).toBe(11);
        expect(foeTurn(withWard(held, 0)).lost).toBe(7);
    });

    it('Look: he takes VULNERABLE 50% and your mind die is SEIZED', () => {
        const res = foeTurn(at('Look'));
        expect(res.lost).toBe(0);
        expect(vulnerableOn(res.next.enemy)?.intensity).toBe(50);
        expect(res.next.enemyWords?.undertow).toBe('mind');
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'self-vulnerable', amount: 50 });
    });

    it('Smother: TANGLE 2 and INFERNO 3 on both sides', () => {
        const res = foeTurn(at('Smother', 1));
        expect(res.lost).toBe(0);
        expect(res.next.enemyWords?.tangle).toBe(2);
        expect(res.next.program?.el).toMatchObject({ infFoe: 3, infSelf: 3 });
    });

    it('Her Shoes on the Step: 3 for each card in your discard, nothing with an empty one', () => {
        const s = at('Her Shoes on the Step', 2);
        expect(threatHits(s)).toEqual([]);
        const four = { ...s, discard: [CARD, CARD, CARD, CARD] };
        expect(threatHits(four)).toEqual([3, 3, 3, 3]);
        expect(foeTurn(four).lost).toBe(12);
    });

    it('Only the Looking: 17, or 25 with no GUARD up', () => {
        const s = at('Only the Looking', 3);
        expect(threatHits(s)).toEqual([25]);
        expect(foeTurn(s).lost).toBe(25);
        const guarded = { ...s, guard: 5 };
        expect(threatHits(guarded)).toEqual([17]);
        expect(foeTurn(guarded).lost).toBe(12);
    });
});

describe('the phase lines are spoken, each DANGER on entering its phase', () => {
    const LINES = [
        [0.75, 'THE KILN IS BANKED', 'Smother'],
        [0.5, 'HE UNCOVERS IT', 'Her Shoes on the Step'],
        [0.25, 'ONLY THE LOOKING', 'Only the Looking'],
    ] as const;
    const stages = (events: CombatEvent[]) => events.filter(e => e.kind === 'stage-entered');

    it('one stage-entered per line, with its text, then the DANGER telegraphs', () => {
        let s = at('Bank the Kiln');
        LINES.forEach(([line, name, danger], i) => {
            const crossed = foeTurn({ ...s, enemy: { ...s.enemy, health: Math.floor(s.enemy.maxHealth * line) } });
            const text = Collier.phases![i + 1]!.entry!.text;
            expect(stages(crossed.events)).toEqual([{ kind: 'stage-entered', enemyId: Collier.id, name, text }]);
            expect(crossed.next.threatPhases[crossed.next.currentPhaseIndex]!.enemyMove)
                .toMatchObject({ name: danger, phase: i + 1, danger: true });
            s = crossed.next;
        });
    });
});

describe('A4 — the Wayside Cross stages him', () => {
    it('cw-17 is his door fight, named in its line; the Death Beholder stays in the library', () => {
        expect(CW_ENCOUNTER_FOES['cw-17']).toMatchObject({ slug: 'collier', isBoss: true, level: DOOR_LEVEL });
        expect(CW_ENCOUNTER_FOES['cw-17']!.description).toContain('Absalom Tarr, the Collier');
        const pool = getNodeEventPool('coastal-continent', 'charcoal-wood', 'cw-17')!;
        expect(pool.entries.map(e => (e.payload as { enemySlug?: string }).enemySlug)).toEqual(['collier']);
        expect(ENEMY_REGISTRY.collier).toBe(Collier);
        expect(ENEMY_REGISTRY['death-beholder']).toBe(DeathBeholder);
    });

    it('fought through the map\'s resolver, he opens on Bank the Kiln and plays his loop', () => {
        const fresh = createNewGameState();
        const state: GameState = {
            ...fresh,
            player: { ...fresh.player, health: 5000, maxHealth: 5000 },
            world: {
                ...fresh.world,
                currentMap: { ...createMapState(getMapDefinition('coastal-continent', 'charcoal-wood')), currentNode: 'cw-17' },
            },
        };
        const { event } = resolvePastScene(state, rng);
        expect(event.kind).toBe('encounter');
        if (event.kind !== 'encounter') throw new Error('cw-17');
        let s = rollEncounterDice(initializeCombatEncounter(state.player, event.encounter.enemies[0]!, undefined, 7), rng).state;
        expect(s.enemy).toMatchObject({ id: Collier.id, level: DOOR_LEVEL, difficulty: 'boss' });
        const names: string[] = [];
        for (let turn = 0; turn < 3; turn++) {
            names.push(s.threatPhases[s.currentPhaseIndex]!.enemyMove!.name);
            s = resolveThreatPhase({ ...s, enemy: { ...s.enemy, health: s.enemy.maxHealth } }, rng).state;
        }
        expect(names).toEqual(['Bank the Kiln', 'Rake', 'Look']);
    });
});
