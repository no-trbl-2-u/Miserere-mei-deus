// guard-test: pins the rule that foe GUARD soaks a REFLECT answer, shipped untested by #2501, so it passes on the parent by design
/**
 * Hermetic E2E: SHOCK and UNBROKEN, the two words 162.2 adds.
 *
 *   · SHOCK n: every DEAL against the bearer deals n more, per hit, before
 *     VULNERABLE. It has no timer: a new SHOCK adds to n, and it drops by 1 at
 *     the end of the opponent's turn. It works on either side.
 *   · UNBROKEN: a clause on a GUARD move. If any GUARD is left when your turn
 *     ends it is held, and pays at the start of your next turn, whether or not
 *     the foe got to act; broken GUARD pays nothing, a partly broken GUARD in full.
 *
 * Fixture moves: no live foe plays either word until the recast foes land.
 * Fixed RNG; no disk / network / TTY.
 */

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy, EnemyMove } from '../../Enemy/types';
import { FloatEye } from '../../Enemy/enemy.library';
import { enemyPhaseKeywords, moveKeywords } from '../../Enemy/enemy-keywords';
import { PHASES_AUTHORED_LEVEL } from '../../Enemy/enemy-phases';
import { clearSandboxCards, registerSandboxCards } from '../../Cards/cards.sandbox';
import type { Card } from '../../Cards/types';
import type { ProgramCtx } from '../../Cards/card-program.types';
import type { ActiveEffect } from '../../Effects/types';
import { deepClone } from '../../Utils';
import {
    initializeCombatEncounter, payTheToll, playCombatCard, projectIncomingThreat, resolveThreatPhase, rollEncounterDice, startTurn, threatHits,
} from '../combat.engine';
import { getThreatSequence, scaleMoveNumber } from '../combat.threat';
import { initProgramLedger, programSpikeStrike } from '../combat.card-program';
import { getDamageTakenFlat } from '../effects';
import { unbrokenPayoutEvents } from '../combat.enemy-words';
import { BARNACLE_ID } from '../../Cards/library/enemy-curses.cards';
import type { CombatEncounterState, CombatEvent } from '../combat.encounter.types';

const rng = (): number => 0.5;
const WILD = { id: 'w', color: 'wild' as const, state: 'available' as const, temporary: false, face: 'mana' as const };
const STATS = { heart: 5, body: 5, mind: 5 };

function program(id: string, run: (c: ProgramCtx) => void): Card {
    return {
        id, name: id, color: 'any', description: 'A SHOCK test card.',
        tier: 1, rank: 1, cardType: 'skill', targetType: 'self',
        program: { free: { text: 'TEST.', run }, paid: { text: 'TEST.', run } },
    };
}

const CARDS: Card[] = [
    { id: 'su-hit-5', name: 'Hit 5', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'spell', targetType: 'enemy', free: { damage: 5 } },
    { id: 'su-hit-30', name: 'Hit 30', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'spell', targetType: 'enemy', free: { damage: 30 } },
    program('su-deal-10', c => { c.deal(10, { exact: true }); }),
    { id: 'su-paid-deal-6', name: 'Paid 6', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'attack', targetType: 'enemy', free: { damage: 1 }, specialMechanics: [{ kind: 'deal', amount: 6 }] },
    { id: 'su-guard-global', name: 'Guard Global', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'global', targetType: 'self', program: { global: { trigger: 'turn', text: 'TEST.', run: c => { c.guard(20, { exact: true }); } } } },
    program('su-deal-1-thrice', c => { c.deal(1, { exact: true }); c.deal(1, { exact: true }); c.deal(1, { exact: true }); }),
];

beforeAll(() => registerSandboxCards(CARDS));
afterAll(() => clearSandboxCards());

const FILLER: EnemyMove = { name: 'Wait', kind: 'unknown', text: 'It waits.' };
const STATIC: EnemyMove = { name: 'Static', kind: 'status', text: 'SHOCK 2.', shock: 2 };
const STINGS: EnemyMove = { name: 'Stings', kind: 'attack', text: 'DEAL 3 five times.', damage: 3, hits: 5 };
const RIPOSTE: EnemyMove = { name: 'Riposte', kind: 'defend', text: 'GUARD 10. UNBROKEN: DEAL 4 twice.', ward: 10, unbroken: { damage: 4, hits: 2 } };

/** A normal foe at its authored level whose loop is `moves`, then a do-nothing move. */
function foe(moves: EnemyMove[], opts: { level?: number } = {}): Enemy {
    return {
        ...deepClone(FloatEye),
        id: 'enemy-mv1b-fixture', difficulty: 'normal',
        level: opts.level ?? PHASES_AUTHORED_LEVEL.normal,
        health: 1000, maxHealth: 1000, effects: [],
        keywords: undefined, stages: undefined,
        phases: [{ moves: [...moves, FILLER] }],
    };
}

function makePlayer(): Character {
    const p = deepClone(Player);
    p.baseStats = { ...STATS };
    p.health = 500; p.maxHealth = 500;
    p.effects = [];
    p.knownCards = ['grey-strike', 'grey-ward', 'su-paid-deal-6'];
    return p;
}

function open(enemy: Enemy): CombatEncounterState {
    const s = initializeCombatEncounter(makePlayer(), enemy, ['su-deal-10', 'su-hit-5'], 7);
    return rollEncounterDice(s, rng).state;
}

const foeTurn = (s: CombatEncounterState) => resolveThreatPhase(s, rng);

/** Your next turn starts; the hand becomes `hand`, one wild die in the tray, no GUARD. */
function yourTurn(s: CombatEncounterState, hand: string[] = []): CombatEncounterState {
    return { ...startTurn(s, rng).state, hand: hand.map((cardId, i) => ({ uid: `h${i}`, cardId })), dice: [{ ...WILD }], guard: 0 };
}

const play = (s: CombatEncounterState, uid: string) => playCombatCard({ ...s, dice: [{ ...WILD }] }, { uid }, false, undefined, rng);

const hitsOnYou = (events: readonly CombatEvent[]): number[] => events
    .filter((e): e is Extract<CombatEvent, { kind: 'damage-dealt' }> => e.kind === 'damage-dealt' && e.target === 'self')
    .map(e => e.amount);

const shockOf = (s: CombatEncounterState): ActiveEffect | undefined => s.player.effects.find(e => e.effectId === 'debuff_shock');

const SHOCK_2: ActiveEffect = { effectId: 'debuff_shock', remainingDuration: -1, intensity: 2, appliedAt: 1, tier: 1 };

describe('SHOCK', () => {
    it('the move carries SHOCK as a count: its number does not scale with level', () => {
        const [entry] = getThreatSequence(foe([STATIC], { level: 6 }));
        expect(entry.threatAction.effects).toContainEqual({ shock: 2 });
        expect(moveKeywords(STATIC)).toEqual(['shock']);
    });

    it('a foe\'s SHOCK adds to every hit of its next attack: five hits of 3 at SHOCK 2 land 5 each', () => {
        const shocked = foeTurn(open(foe([STATIC, STINGS]))).state;
        expect(shockOf(shocked)).toMatchObject({ intensity: 2, remainingDuration: -1 });
        const r = foeTurn(yourTurn(shocked));
        expect(hitsOnYou(r.events)).toEqual([5, 5, 5, 5, 5]);
    });

    it('with no SHOCK the same hits land as printed', () => {
        const r = foeTurn(open(foe([STINGS])));
        expect(hitsOnYou(r.events)).toEqual([3, 3, 3, 3, 3]);
    });

    it('SHOCK 2 from the foe adds 2 on its next turn, 1 on the one after, then ends', () => {
        const hit: EnemyMove = { name: 'Hit', kind: 'attack', text: 'DEAL 3.', damage: 3 };
        let s = foeTurn(open(foe([STATIC, hit, hit, hit]))).state;
        const seen: number[] = [];
        const held: (number | undefined)[] = [];
        for (let i = 0; i < 3; i++) {
            held.push(shockOf(s)?.intensity);
            const r = foeTurn(yourTurn(s));
            seen.push(...hitsOnYou(r.events));
            s = r.state;
        }
        expect(held).toEqual([2, 1, undefined]);
        expect(seen).toEqual([5, 4, 3]);
    });

    it('a new SHOCK adds to what is left', () => {
        const again: EnemyMove = { name: 'Again', kind: 'status', text: 'SHOCK 1.', shock: 1 };
        let s = foeTurn(open(foe([STATIC, FILLER, again]))).state;
        expect(shockOf(s)).toMatchObject({ intensity: 2, remainingDuration: -1 });
        s = foeTurn(yourTurn(s)).state;
        expect(shockOf(s)?.intensity).toBe(1);
        s = foeTurn(yourTurn(s)).state;
        // The 1 carried into that turn drops; the new 1 keeps its number.
        expect(shockOf(s)?.intensity).toBe(1);
    });

    it('joins each hit before VULNERABLE, and GUARD still blocks the larger hit', () => {
        const big: EnemyMove = { name: 'Big', kind: 'attack', text: 'DEAL 4.', damage: 4 };
        const s = open(foe([big]));
        const vulnerable: ActiveEffect = { effectId: 'debuff_vulnerable', remainingDuration: 3, intensity: 50, appliedAt: 1, tier: 1 };
        const both = { ...s, player: { ...s.player, effects: [SHOCK_2, vulnerable] }, guard: 2 };
        expect(hitsOnYou(foeTurn(both).events)).toEqual([7]); // (4 + 2) x 1.5 = 9, less 2 GUARD
    });

    it('the wall math sees it', () => {
        const s = open(foe([STINGS]));
        const shocked = { ...s, player: { ...s.player, effects: [SHOCK_2] } };
        expect(threatHits(shocked)).toEqual([5, 5, 5, 5, 5]);
        expect(projectIncomingThreat(shocked).projectedDamage).toBe(25);
    });

    describe('works on either side', () => {
        const onFoe = (): CombatEncounterState => {
            const s = open(foe([FILLER]));
            return { ...s, enemy: { ...s.enemy, effects: [SHOCK_2] } };
        };
        const dealt = (s: CombatEncounterState, card: string): number => {
            const before = s.enemy.health;
            const hand = yourTurn(s, [card]);
            return before - play(hand, 'h0').state.enemy.health;
        };

        it('SHOCK 2 on the foe adds 2 on your turn, 1 on the next, then ends', () => {
            let s = onFoe();
            const seen: number[] = [];
            for (let i = 0; i < 3; i++) {
                seen.push(dealt(s, 'su-hit-5'));
                s = foeTurn(yourTurn(s)).state;
            }
            expect(seen).toEqual([7, 6, 5]);
            expect(s.enemy.effects.find(e => e.effectId === 'debuff_shock')).toBeUndefined();
        });

        it('reads the status off whichever combatant carries it', () => {
            expect(getDamageTakenFlat(onFoe().enemy)).toBe(2);
            expect(getDamageTakenFlat(makePlayer())).toBe(0);
        });

        it('a FREE DEAL against a SHOCKED foe deals n more', () => {
            expect(dealt(onFoe(), 'su-hit-5')).toBe(7);
        });

        it('a program DEAL deals n more, per DEAL', () => {
            expect(dealt(onFoe(), 'su-deal-10')).toBe(12);
            expect(dealt(onFoe(), 'su-deal-1-thrice')).toBe(9);
        });

        const dealtBottom = (s: CombatEncounterState, card: string): number => {
            const before = s.enemy.health;
            const hand = yourTurn(s, [card]);
            return before - playCombatCard({ ...hand, dice: [{ ...WILD }] }, { uid: 'h0' }, true, WILD.id, rng).state.enemy.health;
        };
        const plain = (): CombatEncounterState => open(foe([FILLER]));

        it('the PAID path: a card\'s DEAL line deals n more than it does unshocked', () => {
            const base = dealtBottom(plain(), 'su-paid-deal-6');
            expect(base).toBeGreaterThan(0);
            expect(dealtBottom(onFoe(), 'su-paid-deal-6')).toBe(base + 2);
        });

        it('the FREE rider path (applyRiderToState): n more than unshocked', () => {
            const base = dealt(plain(), 'su-hit-5');
            expect(base).toBe(5);
            expect(dealt(onFoe(), 'su-hit-5')).toBe(base + 2);
        });

        it('a THORNS or REFLECT strike (programSpikeStrike) is a DEAL: it takes n more per hit', () => {
            const s = onFoe();
            const spikes = { ...initProgramLedger().spikes!, thorns: 3, reflect: 50 };
            const hits = (enemy: typeof s.enemy) => programSpikeStrike(
                { ...initProgramLedger(), spikes }, enemy, 10,
            ).hits;
            // THORNS 3 and REFLECT 50% of a 10 hit (5), each plus SHOCK 2.
            expect(hits(plain().enemy)).toEqual([{ spike: 'thorns', amount: 3 }, { spike: 'reflect', amount: 5 }]);
            expect(hits(s.enemy)).toEqual([{ spike: 'thorns', amount: 5 }, { spike: 'reflect', amount: 7 }]);
        });

        it('a TETHER hit (the toll paid with a tether up) takes n more', () => {
            const levy: EnemyMove = { name: 'Levy', kind: 'attack', text: 'x', damage: 1, rider: { kind: 'toll-levy', damage: 1 } };
            const owing = (shocked: boolean): CombatEncounterState => {
                const s = open(foe([levy]));
                return {
                    ...s, phase: 'phase-play',
                    enemy: shocked ? { ...s.enemy, effects: [SHOCK_2] } : s.enemy,
                    enemyRiders: { tollOwed: 3 },
                    program: { ...initProgramLedger(), tetherUntil: 99, tetherCardId: 'su-hit-5' },
                };
            };
            const lost = (s: CombatEncounterState): number => s.enemy.health - payTheToll(s).state.enemy.health;
            expect(lost(owing(false))).toBe(3);
            expect(lost(owing(true))).toBe(5);
        });
    });

    describe('on a card DEAL the order is FROZEN doubling, then SHOCK, then VULNERABLE', () => {
        it('(10 x 2 + 2) x 1.5 = 33, not 36 or 32', () => {
            const vulnerable: ActiveEffect = { effectId: 'debuff_vulnerable', remainingDuration: 3, intensity: 50, appliedAt: 1, tier: 1 };
            const s = open(foe([FILLER]));
            const hand = yourTurn(s, ['su-deal-10']);
            const rigged: CombatEncounterState = {
                ...hand,
                enemy: { ...hand.enemy, effects: [SHOCK_2, vulnerable] },
                program: { ...(hand.program ?? initProgramLedger()), el: { ...(hand.program?.el ?? initProgramLedger().el!), frozen: true } },
            };
            const before = rigged.enemy.health;
            expect(before - play(rigged, 'h0').state.enemy.health).toBe(33);
        });
    });
});

describe('UNBROKEN', () => {
    const armed = (moves: EnemyMove[]): CombatEncounterState => foeTurn(open(foe(moves))).state;

    it('arms when the GUARD move fires, damage scaled, counts not', () => {
        const [entry] = getThreatSequence(foe([{ ...RIPOSTE, unbroken: { damage: 4, hits: 2, shock: 1, barnacle: 1 } }], { level: 6 }));
        expect(entry.threatAction.effects).toContainEqual({
            unbroken: { damage: scaleMoveNumber(4, 6, PHASES_AUTHORED_LEVEL.normal), hits: 2, shock: 1, barnacle: 1 },
        });
        expect(armed([RIPOSTE]).enemyWords?.unbroken).toEqual({ damage: 4, hits: 2 });
        expect(moveKeywords(RIPOSTE)).toEqual(['guard', 'unbroken']);
    });

    /** The foe's next turn, then the start of yours: the clause is read on the first and pays on the second. */
    const SPENT = { kind: 'enemy-word', word: 'unbroken', op: 'spent', amount: 1 } as const;
    const payOut = (s: CombatEncounterState) => startTurn(foeTurn(s).state, rng);
    const DRIFT: EnemyMove = { name: 'Drift', kind: 'defend', text: 'GUARD 8. UNBROKEN: SHOCK 1.', ward: 8, unbroken: { shock: 1 } };
    const SHELL: EnemyMove = { name: 'Shell', kind: 'defend', text: 'GUARD 10. UNBROKEN: BARNACLE 1.', ward: 10, unbroken: { barnacle: 1 } };

    it('nothing fires at the start of the foe\'s turn: the clause is held', () => {
        const r = foeTurn(yourTurn(armed([RIPOSTE])));
        expect(hitsOnYou(r.events)).toEqual([]);
        expect(r.events).not.toContainEqual(SPENT);
        expect(r.state.enemyWords?.ward).toBe(0);
        expect(r.state.enemyWords?.unbroken).toBeUndefined();
        expect(r.state.enemyWords?.unbrokenHeld).toMatchObject({ damage: 4, hits: 2 });
    });

    it('GUARD whole: a DEAL pays at the start of your next turn and the clause is spent', () => {
        const r = payOut(yourTurn(armed([RIPOSTE])));
        expect(hitsOnYou(r.events)).toEqual([4, 4]);
        expect(r.events).toContainEqual(SPENT);
        expect(r.state.enemyWords?.unbrokenHeld).toBeUndefined();
    });

    it('GUARD partly broken: any left pays, in full', () => {
        const s = yourTurn(armed([RIPOSTE]), ['su-hit-5']);
        const broken = play(s, 'h0').state;
        expect(broken.enemyWords?.ward).toBe(5);
        expect(hitsOnYou(payOut(broken).events)).toEqual([4, 4]);
    });

    it('GUARD gone: pays nothing, at either turn, and the clause is gone', () => {
        const s = yourTurn(armed([RIPOSTE]), ['su-hit-30']);
        const broken = play(s, 'h0').state;
        expect(broken.enemyWords?.ward).toBe(0);
        const foes = foeTurn(broken);
        expect(foes.state.enemyWords?.unbroken).toBeUndefined();
        expect(foes.state.enemyWords?.unbrokenHeld).toBeUndefined();
        const r = startTurn(foes.state, rng);
        expect(hitsOnYou(r.events)).toEqual([]);
        expect(r.events).not.toContainEqual(SPENT);
    });

    it('with GUARD up: the GUARD left from the foe\'s turn soaks the payout first, then goes', () => {
        const s = yourTurn(armed([RIPOSTE]));
        const r = payOut({ ...s, guard: 5 });
        expect(hitsOnYou(r.events)).toEqual([3]);
        expect(r.state.guard ?? 0).toBe(0);
        expect(r.state.enemyWords?.unbrokenHeld).toBeUndefined();
    });

    it('the payout meets the GUARD left over, never what this turn\'s Global adds', () => {
        const s = yourTurn(armed([RIPOSTE]));
        const program = { ...(s.program ?? initProgramLedger()), globals: [{ uid: 'g1', cardId: 'su-guard-global', paid: false, turnsLeft: null }] };
        const r = payOut({ ...s, guard: 0, program });
        expect(hitsOnYou(r.events)).toEqual([4, 4]);
        expect(r.state.guard).toBe(20);
        const stale = { ...s, turnTakenThisPhase: false, guard: 50, guardFading: 50, program };
        expect(startTurn(stale, rng).state.guard).toBe(20);
    });

    it('THORNS answering a held hit is a DEAL: the foe\'s new GUARD stops it', () => {
        const s = yourTurn(armed([RIPOSTE, RIPOSTE]));
        const foes = foeTurn(s).state;
        expect(foes.enemyWords).toMatchObject({ ward: 10, unbrokenHeld: { damage: 4, hits: 2 } });
        const program = foes.program ?? initProgramLedger();
        const r = startTurn({ ...foes, program: { ...program, spikes: { ...initProgramLedger().spikes!, thorns: 3 } } }, rng);
        expect(hitsOnYou(r.events)).toEqual([4, 4]);
        expect(r.state.enemy.health).toBe(foes.enemy.health);
        expect(r.state.enemyWords!.ward).toBeLessThan(10);
    });

    it.each([
        // REFLECT 50% of a 4 hit answers 2, twice.
        ['GUARD that covers it', 10, { lost: 0, ward: 6 }],
        ['GUARD that covers part of it', 3, { lost: 1, ward: 0 }],
        ['no GUARD', 0, { lost: 4, ward: 0 }],
    ])('REFLECT answering a held hit is a DEAL too: %s', (_name, ward, want) => {
        const foes = foeTurn(yourTurn(armed([RIPOSTE, RIPOSTE]))).state;
        const program = foes.program ?? initProgramLedger();
        const r = startTurn({
            ...foes, enemyWords: { ...foes.enemyWords!, ward },
            program: { ...program, spikes: { ...initProgramLedger().spikes!, reflect: 50, reflectTurns: 3 } },
        }, rng);
        expect(hitsOnYou(r.events)).toEqual([4, 4]);
        expect({ lost: foes.enemy.health - r.state.enemy.health, ward: r.state.enemyWords!.ward }).toEqual(want);
    });

    it('the GUARD left over stays up through the foe\'s turn and is gone once yours starts', () => {
        const s = yourTurn(armed([RIPOSTE]));
        const foes = foeTurn({ ...s, guard: 50 });
        expect(foes.state.guard).toBe(50);
        const r = startTurn(foes.state, rng);
        expect(hitsOnYou(r.events)).toEqual([]);
        expect(r.state.guard ?? 0).toBe(0);
    });

    it('its hits are DEALs: SHOCK adds to them', () => {
        const s = yourTurn(armed([RIPOSTE]));
        // Carried into the foe's turn, SHOCK 2 has dropped to 1 by the payout.
        const shocked = { ...s, player: { ...s.player, effects: [SHOCK_2] } };
        expect(hitsOnYou(payOut(shocked).events)).toEqual([5, 5]);
    });

    it('pays a status: SHOCK lands and is there for the foe\'s next attack', () => {
        expect(enemyPhaseKeywords(foe([DRIFT]))).toEqual(['guard', 'shock', 'unbroken']);
        const hit: EnemyMove = { name: 'Hit', kind: 'attack', text: 'DEAL 3.', damage: 3 };
        const r = payOut(yourTurn(armed([DRIFT, hit, hit, hit, hit, hit])));
        expect(r.events).toContainEqual({ kind: 'enemy-word', word: 'shock', op: 'gained', amount: 1 });
        expect(shockOf(r.state)).toMatchObject({ intensity: 1, remainingDuration: -1 });
        const seen: number[] = [];
        let s = r.state;
        for (let i = 0; i < 4; i++) {
            const turn = foeTurn({ ...s, guard: 0 });
            seen.push(...hitsOnYou(turn.events));
            s = startTurn(turn.state, rng).state;
        }
        expect(seen).toEqual([4, 3, 3, 3]);
    });

    it('pays Curses: a BARNACLE joins your hand at the start of your turn', () => {
        const foes = foeTurn(yourTurn(armed([SHELL])));
        expect(foes.state.hand.filter(h => h.cardId === BARNACLE_ID)).toHaveLength(0);
        const r = startTurn(foes.state, rng);
        expect(r.state.hand.filter(h => h.cardId === BARNACLE_ID)).toHaveLength(1);
    });

    it('a foe denied its turn still pays: it is held, and lands at the start of your turn', () => {
        const s = yourTurn(armed([RIPOSTE]));
        const stone: ActiveEffect = { effectId: 'debuff_petrify', remainingDuration: 3, intensity: 1, appliedAt: 1, tier: 1 };
        const foes = foeTurn({ ...s, enemy: { ...s.enemy, effects: [stone] } });
        expect(hitsOnYou(foes.events)).toEqual([]);
        expect(foes.state.enemyWords?.unbrokenHeld).toMatchObject({ damage: 4, hits: 2 });
        expect(hitsOnYou(startTurn(foes.state, rng).events)).toEqual([4, 4]);
    });

    it('a clause armed while another is held: each pays at its own turn', () => {
        const first = yourTurn(armed([RIPOSTE, DRIFT]));
        const foes = foeTurn(first);
        expect(foes.state.enemyWords).toMatchObject({ unbrokenHeld: { damage: 4, hits: 2 }, unbroken: { shock: 1 } });
        const paidFirst = startTurn(foes.state, rng);
        expect(hitsOnYou(paidFirst.events)).toEqual([4, 4]);
        expect(shockOf(paidFirst.state)).toBeUndefined();
        expect(paidFirst.state.enemyWords?.unbroken).toEqual({ shock: 1 });
        const paidSecond = payOut({ ...paidFirst.state, guard: 0 });
        expect(shockOf(paidSecond.state)).toMatchObject({ intensity: 1, remainingDuration: -1 });
        expect(hitsOnYou(paidSecond.events)).toEqual([]);
    });

    it('a foe dead before your turn starts pays nothing', () => {
        const foes = foeTurn(yourTurn(armed([RIPOSTE])));
        const dead = { ...foes.state, enemy: { ...foes.state.enemy, health: 0 } };
        const r = startTurn(dead, rng);
        expect(hitsOnYou(r.events)).toEqual([]);
        expect(r.events).not.toContainEqual(SPENT);
    });

    it('a payout that kills you ends the fight cleanly at the start of your turn', () => {
        const s = yourTurn(armed([RIPOSTE]));
        const r = payOut({ ...s, player: { ...s.player, health: 5 } });
        expect(r.state.finalOutcome).toBe('defeat');
        expect(r.state.phase).toBe('complete');
        expect(r.state.player.health).toBe(0);
    });

    it('the board reads the payout off the tail of the turn start, and nothing else of it', () => {
        const r = payOut(yourTurn(armed([RIPOSTE])));
        const tail = unbrokenPayoutEvents(r.events);
        expect(tail[0]).toEqual(SPENT);
        expect(hitsOnYou(tail)).toEqual([4, 4]);
        expect(tail.some(e => e.kind === 'turn-dice-rolled' || e.kind === 'dice-rolled')).toBe(false);
        expect(unbrokenPayoutEvents(startTurn(foeTurn(open(foe([FILLER]))).state, rng).events)).toEqual([]);
    });

    it('the wall math reads only the foe\'s own move: the payout lands at your turn start, off it', () => {
        const s = yourTurn(armed([RIPOSTE]));
        expect(threatHits(s)).toEqual([]);
        expect(projectIncomingThreat(s).projectedDamage).toBe(0);
    });
});
