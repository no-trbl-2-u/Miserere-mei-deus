/**
 * Hermetic E2E: Silas Penhallow, the Beaconward, the Beacon Crags' lord at
 * the Stone Gate (`bc-15`). He plays exactly his table: four HP phases on the
 * boss lines, each DANGER opening its phase with its entry line. SIGNAL is
 * fight state (`enemyRiders.signal`): three or more dice paid on your turn
 * raise it 1 at his next turn start, fewer raise nothing. His UNKNOWN move,
 * Have You Seen Him, takes a banked Reserve die, or with none banked raises
 * SIGNAL 1. Then the door fight is fought from the map through all four
 * phases, paying dice through the real card play.
 *
 * Numbers are the table's scaled with `scaleMoveNumber` from the boss's
 * authored level 2 to the node's level. Fixed RNG; no disk / network / TTY.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../types';
import { Beaconward, DeathBeholder, ENEMY_REGISTRY, LightlessBrother } from '../enemy.library';
import { PHASE_LINES, PHASES_AUTHORED_LEVEL, enemyPhaseTier } from '../enemy-phases';
import { enemyPhaseKeywords } from '../enemy-keywords';
import { deepClone } from '../../Utils';
import { scaleEnemyToLevel } from '../../World/encounter';
import { BC_ENCOUNTER_FOES } from '../../World/MapEvents/content';
import { createMapState, getMapDefinition, getNodeEventPool } from '../../World';
import { createNewGameState } from '../../Game/game.reducer';
import type { GameState } from '../../Game/types';
import { resolvePastScene } from '../../test-utils/past-scene';
import { clearSandboxCards, registerSandboxCards } from '../../Cards/cards.sandbox';
import type { Card } from '../../Cards/types';
import { canAskMercy } from '../../Combat/combat.mercy-check';
import {
    initializeCombatEncounter, playCombatCard, rollEncounterDice, resolveThreatPhase, threatHits,
} from '../../Combat/combat.engine';
import { scaleMoveNumber } from '../../Combat/combat.threat';
import {
    SIGNAL_PAID_DICE, carriesSignal, paidDiceOf, scaleRider, signalDue, signalFoeTurnStart, signalOf,
    signalPaidAfterPlay,
} from '../../Combat/combat.enemy-riders';
import type { CombatEncounterState, CombatEvent, CombatManaDie } from '../../Combat/combat.encounter.types';

const rng = (): number => 0.5;

const PAID = 'qa-beacon-paid';
const CARDS: Card[] = [{
    id: PAID, name: 'QA Beacon', color: 'any', description: 'beaconward fixture',
    tier: 1, rank: 1, cardType: 'skill', targetType: 'self',
    program: { free: { text: 'TEST.', run: () => {} }, paid: { text: 'TEST.', run: () => {} } },
}];
beforeAll(() => registerSandboxCards(CARDS));
afterAll(() => clearSandboxCards());

function makePlayer(): Character {
    const p = deepClone(Player);
    p.knownCards = [PAID];
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.health = 5000; p.maxHealth = 5000;
    p.effects = [];
    return p;
}

/** The Stone Gate's level (the Crags' pinned door level). */
const DOOR_LEVEL = BC_ENCOUNTER_FOES['bc-15']!.level;
const door: Enemy = { ...scaleEnemyToLevel(Beaconward, DOOR_LEVEL), effects: [] };
const b = (n: number) => scaleMoveNumber(n, DOOR_LEVEL, PHASES_AUTHORED_LEVEL.boss);

/** Opens the fight with the Beaconward about to play `move` (in `phase`, 0 = the opening loop). */
function at(move: string, phase = 0): CombatEncounterState {
    const s = rollEncounterDice(initializeCombatEncounter(makePlayer(), door, [PAID], 7), rng).state;
    const idx = s.threatPhases.findIndex(p => p.enemyMove?.name === move && p.enemyMove.phase === phase);
    expect(idx, `the Beaconward has no ${move} in phase ${phase}`).toBeGreaterThanOrEqual(0);
    return { ...s, currentPhaseIndex: idx, hand: [], reserve: [], guard: 0, conviction: 0 };
}

function foeTurn(s: CombatEncounterState) {
    const res = resolveThreatPhase(s, rng);
    return { lost: s.player.health - res.state.player.health, next: res.state, events: res.events };
}

const die = (id: string): CombatManaDie => ({ id, color: 'wild', face: 'mana', state: 'available', temporary: false });
const withSignal = (s: CombatEncounterState, signal: number): CombatEncounterState =>
    ({ ...s, enemyRiders: { ...s.enemyRiders, signal } });

/** Your turn: `paid` cards played PAID (one die each) and `free` played FREE, through the real card play. */
function yourTurn(s: CombatEncounterState, paid: number, free = 0): CombatEncounterState {
    const n = paid + free;
    let state: CombatEncounterState = {
        ...s, phase: 'phase-play',
        hand: Array.from({ length: n }, (_, i) => ({ uid: `c${i}`, cardId: PAID })),
        dice: Array.from({ length: paid }, (_, i) => die(`d${i}`)),
    };
    for (let i = 0; i < n; i++) {
        const res = playCombatCard(state, { uid: `c${i}` }, i < paid, i < paid ? `d${i}` : undefined, rng);
        expect(res.state.hand.some(h => h.uid === `c${i}`), `card ${i} played`).toBe(false);
        state = res.state;
    }
    return state;
}

function shape(foe: Enemy) {
    return (foe.phases ?? []).map(p => ({
        entry: p.entry?.name,
        danger: p.danger && `${p.danger.kind} ${p.danger.name}`,
        moves: p.moves.map(m => `${m.kind} ${m.name}`),
    }));
}

describe('A6 — the Beaconward plays exactly his table', () => {
    it('a region boss, four phases on the boss lines, each DANGER with its entry', () => {
        expect(Beaconward).toMatchObject({ difficulty: 'boss', level: 20, mapName: 'beacon-crags' });
        expect(Beaconward.actBoss).toBeUndefined();
        expect(enemyPhaseTier(Beaconward.difficulty)).toBe('boss');
        expect(Beaconward.phases).toHaveLength(PHASE_LINES.boss.length + 1);
        const loop = ['attack Light the Beacon', 'defend Watch the Stair', 'unknown Have You Seen Him'];
        expect(shape(Beaconward)).toEqual([
            { entry: undefined, danger: undefined, moves: loop },
            { entry: 'THE GLASS TURNS', danger: 'danger The Glass Turns', moves: loop },
            { entry: 'HE ASKS', danger: 'danger Fire on the Stair', moves: loop },
            {
                entry: 'THE GLASS GOES DOWN', danger: 'danger He Lights It From His Piece',
                moves: ['attack Light the Beacon', 'attack Light the Beacon', 'unknown Have You Seen Him'],
            },
        ]);
        const [light, watch, ask] = Beaconward.phases![0]!.moves;
        expect(light).toMatchObject({ damage: 6, rider: { kind: 'signal-hit', damage: 4 } });
        expect(watch).toMatchObject({ ward: 11, unbroken: { shock: 1 } });
        expect(ask!.rider).toEqual({ kind: 'signal-ask', signal: 1 });
        expect(Beaconward.phases![1]!.danger).toMatchObject({ shock: 2, rider: { kind: 'signal-gain', signal: 2 } });
        expect(Beaconward.phases![2]!.danger!.rider).toEqual({ kind: 'signal-call', damage: 8 });
        expect(Beaconward.phases![3]!.danger!.rider).toEqual({ kind: 'inferno-both', amount: 4 });
        expect(enemyPhaseKeywords(Beaconward)).toEqual(['guard', 'shock', 'unbroken']);
    });

    it('carries a journal and the aftermath lines, and no mercy: a boss is never spared', () => {
        expect(Beaconward.description).toBe('He lights the beacon for every fire that comes up the stair, for a master he has never seen.');
        expect(Beaconward.journalEntry?.title).toBe('Silas Penhallow, the Beaconward');
        expect(Beaconward.mercyLines).toBeUndefined();
        expect(Beaconward.mercyEntry).toBeUndefined();
        expect(canAskMercy(Beaconward)).toBe(false);
    });

    it('carries SIGNAL; a foe with no SIGNAL rider does not', () => {
        expect(carriesSignal(Beaconward)).toBe(true);
        expect(carriesSignal(LightlessBrother)).toBe(false);
        expect(signalOf(at('Light the Beacon'))).toBe(0);
    });

    it('the SIGNAL riders scale their damage and keep their counts', () => {
        const x10 = (n: number) => n * 10;
        expect(scaleRider({ kind: 'signal-hit', damage: 3 }, x10)).toEqual({ kind: 'signal-hit', damage: 30 });
        expect(scaleRider({ kind: 'signal-call', damage: 6 }, x10)).toEqual({ kind: 'signal-call', damage: 60 });
        expect(scaleRider({ kind: 'signal-ask', signal: 1 }, x10)).toEqual({ kind: 'signal-ask', signal: 1 });
        expect(scaleRider({ kind: 'signal-gain', signal: 2 }, x10)).toEqual({ kind: 'signal-gain', signal: 2 });
    });
});

describe('A6 — SIGNAL counts the dice you paid', () => {
    it('the rule in parts: dice counted per play, +1 at the turn start at 3 or more, the count cleared', () => {
        const s = at('Watch the Stair');
        const spent = (n: number): CombatEvent[] =>
            Array.from({ length: n }, (_, i) => ({ kind: 'die-spent', dieId: `d${i}`, color: 'wild' }) as CombatEvent);
        expect(SIGNAL_PAID_DICE).toBe(3);
        const two = signalPaidAfterPlay(s, spent(2));
        expect(paidDiceOf(two)).toBe(2);
        expect(signalDue(two)).toBe(0);
        const three = signalPaidAfterPlay(two, spent(1));
        expect(paidDiceOf(three)).toBe(3);
        expect(signalDue(three)).toBe(1);
        const started = signalFoeTurnStart(three);
        expect(signalOf(started.state)).toBe(1);
        expect(paidDiceOf(started.state)).toBe(0);
        expect(started.events).toEqual([{ kind: 'enemy-rider', rider: 'signal-gain', amount: 1 }]);
        // Many dice raise it by one, not one per die.
        expect(signalOf(signalFoeTurnStart(signalPaidAfterPlay(s, spent(7))).state)).toBe(1);
        // Fewer than three: nothing rises, and the count still clears.
        const short = signalFoeTurnStart(two);
        expect(signalOf(short.state)).toBe(0);
        expect(paidDiceOf(short.state)).toBe(0);
        expect(short.events).toEqual([]);
        // A foe with no SIGNAL counts nothing.
        const other = { ...s, enemy: { ...scaleEnemyToLevel(LightlessBrother, 3), effects: [] } };
        expect(signalPaidAfterPlay(other, spent(3))).toBe(other);
    });

    it('three dice paid on your turn: SIGNAL +1 at his turn start, before his move reads it', () => {
        const s = yourTurn(at('Light the Beacon'), 3);
        expect(paidDiceOf(s)).toBe(3);
        // The board already reads the SIGNAL his turn will open with.
        expect(threatHits(s)).toEqual([b(6) + b(4)]);
        const res = foeTurn(s);
        expect(signalOf(res.next)).toBe(1);
        expect(paidDiceOf(res.next)).toBe(0);
        expect(res.lost).toBe(b(6) + b(4));
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'signal-gain', amount: 1 });
    });

    it('two dice paid, or FREE lines only: no SIGNAL', () => {
        for (const [paid, free] of [[2, 0], [0, 4], [2, 3]] as const) {
            const s = yourTurn(at('Light the Beacon'), paid, free);
            expect(paidDiceOf(s), `${paid} paid`).toBe(paid);
            const res = foeTurn(s);
            expect(signalOf(res.next), `${paid} paid, ${free} free`).toBe(0);
            expect(res.lost).toBe(b(6));
        }
    });

    it('the count is per turn: two dice, his turn, two more is still no SIGNAL', () => {
        let s = foeTurn(yourTurn(at('Light the Beacon'), 2)).next;
        s = foeTurn(yourTurn(s, 2)).next;
        expect(signalOf(s)).toBe(0);
        // The third turn is Have You Seen Him with nothing banked: the paid dice's +1, then the ask's +1.
        s = foeTurn(yourTurn(s, 3)).next;
        expect(signalOf(s)).toBe(2);
    });
});

describe('the Beaconward\'s moves (at the Stone Gate\'s level)', () => {
    it('Light the Beacon: 6, +4 per SIGNAL', () => {
        expect(threatHits(at('Light the Beacon'))).toEqual([b(6)]);
        expect(threatHits(withSignal(at('Light the Beacon'), 3))).toEqual([b(6) + b(4) * 3]);
        expect(foeTurn(withSignal(at('Light the Beacon'), 2)).lost).toBe(b(6) + b(4) * 2);
    });

    it('Watch the Stair: GUARD 11 with UNBROKEN SHOCK 1', () => {
        const res = foeTurn(at('Watch the Stair'));
        expect(res.lost).toBe(0);
        expect(res.next.enemyWords?.ward).toBe(b(11));
        expect(res.next.enemyWords?.unbroken).toMatchObject({ shock: 1 });
    });

    it('A6 — Have You Seen Him, with a die banked: he takes your newest one, and SIGNAL holds', () => {
        const s = { ...withSignal(at('Have You Seen Him'), 1), reserve: [die('old'), die('new')] };
        const res = foeTurn(s);
        expect(res.lost).toBe(0);
        expect(res.next.reserve?.map(d => d.id)).toEqual(['old']);
        expect(signalOf(res.next)).toBe(1);
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'signal-ask', amount: 1 });
    });

    it('A6 — Have You Seen Him, with none banked: SIGNAL +1', () => {
        const res = foeTurn(withSignal(at('Have You Seen Him'), 1));
        expect(res.lost).toBe(0);
        expect(res.next.reserve ?? []).toEqual([]);
        expect(signalOf(res.next)).toBe(2);
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'signal-gain', amount: 1 });
        // Three dice paid as well: the turn start's +1 and the ask's +1 both land.
        const paid = foeTurn(yourTurn(at('Have You Seen Him'), 3));
        expect(signalOf(paid.next)).toBe(2);
    });

    it('The Glass Turns: SIGNAL +2 and SHOCK 2', () => {
        const res = foeTurn(at('The Glass Turns', 1));
        expect(res.lost).toBe(0);
        expect(signalOf(res.next)).toBe(2);
        expect(res.events).toContainEqual({ kind: 'enemy-word', word: 'shock', op: 'gained', amount: 2 });
        expect(res.next.player.effects.find(e => e.effectId === 'debuff_shock')?.intensity).toBe(2);
    });

    it('Fire on the Stair: 8 per SIGNAL, then the SIGNAL clears', () => {
        const s = withSignal(at('Fire on the Stair', 2), 3);
        expect(threatHits(s)).toEqual([b(8) * 3]);
        const res = foeTurn(s);
        expect(res.lost).toBe(b(8) * 3);
        expect(signalOf(res.next)).toBe(0);
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'signal-call', amount: 3 });
        // With no SIGNAL it has nothing to call.
        expect(foeTurn(at('Fire on the Stair', 2)).lost).toBe(0);
    });

    it('He Lights It From His Piece: INFERNO 4 on both', () => {
        const res = foeTurn(at('He Lights It From His Piece', 3));
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'inferno-both', amount: 4 });
        expect(res.next.program?.el).toMatchObject({ infFoe: 4, infSelf: 4 });
    });
});

describe('A6 — the Beaconward fights at the Stone Gate (bc-15)', () => {
    it('the door holds the Beaconward, a boss, at the door\'s level; the Death Beholder stays in the library', () => {
        expect(BC_ENCOUNTER_FOES['bc-15']).toMatchObject({ slug: 'beaconward', isBoss: true });
        const entries = getNodeEventPool('northern-continent', 'beacon-crags', 'bc-15')!.entries;
        expect(entries.map(e => (e.payload as { enemySlug?: string }).enemySlug)).toEqual(['beaconward']);
        expect(ENEMY_REGISTRY.beaconward).toBe(Beaconward);
        expect(ENEMY_REGISTRY['death-beholder']).toBe(DeathBeholder);
        expect(Object.values(BC_ENCOUNTER_FOES).some(f => f.slug === 'death-beholder')).toBe(false);
    });

    it('fought from the map, through all four phases, his SIGNAL fed by the dice paid', () => {
        const map = getMapDefinition('northern-continent', 'beacon-crags');
        const fresh = createNewGameState();
        const game: GameState = {
            ...fresh,
            player: { ...fresh.player, health: 5000, maxHealth: 5000, knownCards: [PAID] },
            world: { ...fresh.world, currentMap: { ...createMapState(map), currentNode: 'bc-15' } },
        };
        const { event } = resolvePastScene(game, () => 0.5);
        expect(event.kind).toBe('encounter');
        if (event.kind !== 'encounter') throw new Error('bc-15');
        const foe = event.encounter.enemies[0]!;
        expect(foe.id).toBe(Beaconward.id);
        expect(foe.level).toBe(DOOR_LEVEL);
        let s = rollEncounterDice(initializeCombatEncounter(game.player, foe, [PAID], 7), rng).state;

        const entered: number[] = [];
        const stages: string[] = [];
        let maxSignal = 0;
        // Each line crossed in turn, three dice paid each of your turns.
        for (const line of [...PHASE_LINES.boss, null]) {
            for (let turn = 0; turn < 3; turn++) {
                s = yourTurn(s, 3);
                const res = resolveThreatPhase(s, rng);
                for (const e of res.events) {
                    if (e.kind === 'enemy-phase-entered') entered.push(e.phase);
                    if (e.kind === 'stage-entered') stages.push(e.name);
                }
                s = res.state;
                maxSignal = Math.max(maxSignal, signalOf(s));
                expect(s.phase).not.toBe('complete');
            }
            if (line !== null) s = { ...s, enemy: { ...s.enemy, health: Math.floor(s.enemy.maxHealth * line) } };
        }
        expect(entered).toEqual([1, 2, 3]);
        expect(stages).toEqual(['THE GLASS TURNS', 'HE ASKS', 'THE GLASS GOES DOWN']);
        expect(maxSignal).toBeGreaterThanOrEqual(3);
        expect(s.threatPhases[s.currentPhaseIndex]!.enemyMove?.phase).toBe(3);
        expect(s.player.health).toBeLessThan(5000);
    });
});
