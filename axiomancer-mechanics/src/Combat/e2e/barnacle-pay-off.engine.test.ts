/**
 * Paying a Barnacle off (`payOffBarnacle`): a SACRIFICE 15 that takes no die,
 * is not a card play and never locks. The hand a foe filled with Barnacles can
 * always be cleared, and the price never kills.
 *
 * Hermetic: fixed RNG, no disk / network / TTY.
 */

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../../Enemy/types';
import { ENEMY_REGISTRY, FloatEye } from '../../Enemy/enemy.library';
import { enemyPhaseKeywords } from '../../Enemy/enemy-keywords';
import { clearSandboxCards, registerSandboxCards } from '../../Cards/cards.sandbox';
import { getCardById } from '../../Cards/cards.library';
import { BARNACLE_ID, BARNACLE_SACRIFICE } from '../../Cards/library/enemy-curses.cards';
import { deepClone } from '../../Utils';
import {
    BARNACLE_PLAY_REFUSAL, barnaclePayCost, initializeCombatEncounter, payOffBarnacle, playCombatCard,
    resolveThreatPhase, rollEncounterDice, startTurn,
} from '../combat.engine';
import { initProgramLedger } from '../combat.card-program';
import { BOT_BARNACLES_KEPT, barnacleToPayOff, playSimPhase } from '../combat.encounter.sim';
import type { CombatEncounterState } from '../combat.encounter.types';

const rng = (): number => 0.5;
const PLAIN = 'hit-card';
const TRIAL = 'trial-card';

beforeAll(() => registerSandboxCards([
    { id: PLAIN, name: 'Hit', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'spell', targetType: 'enemy', free: { damage: 1 } },
    {
        id: TRIAL, name: 'Trial', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'skill', targetType: 'self',
        program: { free: { text: 'GUARD 1.', run: c => { c.guard(1); } }, paid: { text: 'GUARD 2.', run: c => { c.guard(2); } } },
    },
]));
afterAll(() => clearSandboxCards());

function player(vitae: number, deck: string[]): Character {
    const p = deepClone(Player);
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.health = vitae; p.maxHealth = Math.max(500, vitae);
    p.effects = [];
    p.knownCards = [...new Set(deck)];
    return p;
}

const plainDeck = (id = PLAIN): string[] => Array.from({ length: 12 }, () => id);
const barnacleHand = (n: number): CombatEncounterState['hand'] =>
    Array.from({ length: n }, (_, i) => ({ uid: `bn${i + 1}`, cardId: BARNACLE_ID }));
const held = (s: CombatEncounterState): number => s.hand.filter(h => h.cardId === BARNACLE_ID).length;

/** Your turn, holding `n` Barnacles and nothing else. */
function holding(n: number, vitae: number, deck = plainDeck(), extra: Partial<CombatEncounterState> = {}): CombatEncounterState {
    const foe: Enemy = { ...deepClone(FloatEye), health: 1000, maxHealth: 1000, effects: [] };
    const s = rollEncounterDice(initializeCombatEncounter(player(vitae, deck), foe, deck, 7), rng).state;
    return { ...s, hand: barnacleHand(n), ...extra };
}

describe('paying one off (A1)', () => {
    it.each([['a plain deck', PLAIN], ['a deck of trial cards', TRIAL]])('with %s it costs 15 VITAE, removes that one, and spends no die', (_name, id) => {
        const s = holding(3, 200, plainDeck(id));
        const r = payOffBarnacle(s, 'bn2');
        expect(barnaclePayCost(s)).toBe(BARNACLE_SACRIFICE);
        expect(r.state.player.health).toBe(185);
        expect(r.state.hand.map(h => h.uid)).toEqual(['bn1', 'bn3']);
        expect(r.state.dice).toEqual(s.dice);
        expect(r.state.discard).toEqual(s.discard);
        expect(r.state.drawPile).toEqual(s.drawPile);
        expect(r.events).toContainEqual({ kind: 'enemy-word', word: 'barnacle', op: 'shed', amount: 1 });
        expect(r.events).toContainEqual({ kind: 'vitae-sacrificed', cardId: BARNACLE_ID, amount: 15, counted: 15 });
        expect(r.events).toContainEqual({ kind: 'card-exiled', cardId: BARNACLE_ID });
        expect(r.state.program?.exiled).toEqual([BARNACLE_ID]);
        expect(r.state.log.slice(-3)).toEqual(r.events);
    });

    it.each([[16, 15], [15, 14], [7, 6], [1, 0]])('at %i VITAE it takes %i, leaves 1 and the fight goes on', (vitae, cost) => {
        const s = holding(1, vitae);
        expect(barnaclePayCost(s)).toBe(cost);
        const r = payOffBarnacle(s, 'bn1');
        expect(r.state.player.health).toBe(1);
        expect(r.state.hand).toEqual([]);
        expect(r.state.finalOutcome).toBe(s.finalOutcome);
        expect(r.state.phase).toBe('phase-play');
    });

    it('is a real SACRIFICE: a WAIVE makes it free, TETHER sends the VITAE paid at the foe, the ledger counts it', () => {
        const waived = holding(1, 200, plainDeck(), { program: { ...initProgramLedger(), waives: 1 } });
        expect(barnaclePayCost(waived)).toBe(0);
        expect(payOffBarnacle(waived, 'bn1').state.player.health).toBe(200);

        const tethered = holding(1, 200, plainDeck(), { program: { ...initProgramLedger(), tetherUntil: 99, tetherCardId: PLAIN } });
        const paid = payOffBarnacle(tethered, 'bn1').state;
        expect(tethered.enemy.health - paid.enemy.health).toBe(15);
        expect(paid.program).toMatchObject({ sacrificeCount: 1, sacrificePaid: 15 });
    });

    it('a TETHER that empties the foe wins the fight', () => {
        const s = holding(1, 200, plainDeck(), {
            program: { ...initProgramLedger(), tetherUntil: 99, tetherCardId: PLAIN }, mercyCheck: 'none',
        });
        const r = payOffBarnacle({ ...s, enemy: { ...s.enemy, health: 5, difficulty: 'boss' } }, 'bn1');
        expect(r.state.finalOutcome).toBe('victory');
    });

    it('is refused while a mercy check is open: the Barnacle stays and nothing is paid', () => {
        const s = holding(2, 200, plainDeck(), { mercyCheck: 'offered' });
        const r = payOffBarnacle(s, 'bn1');
        expect(r).toEqual({ state: s, events: [] });
        expect(held(r.state)).toBe(2);
    });

    it('changes nothing for a uid that is no Barnacle in hand, or off your turn', () => {
        const s = holding(1, 200);
        const mixed = { ...s, hand: [...s.hand, { uid: 'x', cardId: PLAIN }] };
        expect(payOffBarnacle(mixed, 'x')).toEqual({ state: mixed, events: [] });
        expect(payOffBarnacle(mixed, 'gone')).toEqual({ state: mixed, events: [] });
        const foesTurn = { ...s, phase: 'threat' as unknown as CombatEncounterState['phase'] };
        expect(payOffBarnacle(foesTurn, 'bn1').state).toBe(foesTurn);
    });

    it('`playCombatCard` still refuses it, FREE or with a die, and says the price', () => {
        const s = holding(1, 200);
        const free = playCombatCard(s, { uid: 'bn1' }, false, undefined, rng);
        expect(free.events).toEqual([{ kind: 'effect-fizzled', cardId: BARNACLE_ID, effectId: '', message: BARNACLE_PLAY_REFUSAL }]);
        expect(free.state.player.health).toBe(200);
        const die = playCombatCard(s, { uid: 'bn1' }, true, s.dice[0]!.id, rng);
        expect(die.events[0]).toMatchObject({ message: BARNACLE_PLAY_REFUSAL });
        expect(die.state.dice).toEqual(s.dice);
        expect(BARNACLE_PLAY_REFUSAL).toContain(`SACRIFICE ${BARNACLE_SACRIFICE}`);
    });

    it('the card says its price in its own text', () => {
        expect(getCardById(BARNACLE_ID)?.description).toBe(
            'A dead card that holds a hand slot. SACRIFICE 15 to be rid of it, or spend a body die on another card to knock it off. It cannot be scrapped.',
        );
    });
});

describe('the hand never locks (A2)', () => {
    it('under TANGLE, a spent curfew, no dice and 1 VITAE every one can be paid, and none of those moves', () => {
        const base = holding(5, 1);
        let s: CombatEncounterState = {
            ...base,
            dice: [], reserve: [],
            momentumV2: { color: 'body', length: 1 },
            enemyWords: { ward: 0, brittle: 0, leechTurns: 0, leechPotency: 0, tangle: 8 },
            enemyRiders: { ...base.enemyRiders, curfew: 1, played: 1 } as CombatEncounterState['enemyRiders'],
        };
        for (const { uid } of base.hand) {
            const next = payOffBarnacle(s, uid).state;
            expect(held(next)).toBe(held(s) - 1);
            s = next;
        }
        expect(s.hand).toEqual([]);
        expect(s.player.health).toBe(1);
        expect(s.finalOutcome).toBe(base.finalOutcome);
        expect(s.momentumV2).toEqual({ color: 'body', length: 1 });
        expect(s.enemyWords?.tangle).toBe(8);
        expect(s.enemyRiders).toMatchObject({ curfew: 1, played: 1 });
    });

    const placers = Object.entries(ENEMY_REGISTRY).filter(([, foe]) => enemyPhaseKeywords(foe).includes('barnacle'));

    it('some foes in the roster place Barnacles', () => {
        expect(placers.map(([slug]) => slug)).toContain('saint-beneath');
    });

    it.each(placers)('against %s, ending each turn with none starts the next with at least two other cards', (_slug, foe) => {
        const deck = plainDeck();
        const open = rollEncounterDice(initializeCombatEncounter(player(100000, deck), { ...foe, effects: [] }, deck, 7), rng).state;
        for (let idx = 0; idx < open.threatPhases.length; idx++) {
            let s: CombatEncounterState = { ...open, currentPhaseIndex: idx };
            // Two turns from each move, so an UNBROKEN clause it armed pays out too.
            for (let turn = 0; turn < 2; turn++) {
                for (const h of s.hand.filter(c => c.cardId === BARNACLE_ID)) s = payOffBarnacle(s, h.uid).state;
                s = { ...s, hand: [], discard: [...s.discard, ...s.hand.map(h => h.cardId)] };
                s = startTurn(resolveThreatPhase(s, rng).state, rng).state;
                expect(s.finalOutcome ?? null).toBeNull();
                expect(s.hand.length - held(s), `${foe.name}, move ${idx}, turn ${turn}`).toBeGreaterThanOrEqual(2);
            }
        }
    });
});

describe('the bot pays them off too', () => {
    it('pays down to the number it lives with, and keeps those', () => {
        expect(barnacleToPayOff(holding(BOT_BARNACLES_KEPT, 400))).toBeNull();
        expect(barnacleToPayOff(holding(BOT_BARNACLES_KEPT + 1, 400))).toBe('bn1');
    });

    it('does not pay into a lethal hit while a card still fits, and does when none can', () => {
        expect(barnacleToPayOff(holding(4, 1))).toBeNull();
        expect(barnacleToPayOff(holding(5, 1))).toBe('bn1');
    });

    it('a full hand of Barnacles is played down in one simulated turn', () => {
        const s = holding(5, 400);
        const { state } = playSimPhase(s, 'greedy', rng);
        expect(state.log.filter(e => e.kind === 'vitae-sacrificed' && e.cardId === BARNACLE_ID)).toHaveLength(5 - BOT_BARNACLES_KEPT);
        expect(state.player.health).toBeLessThanOrEqual(400 - 15 * (5 - BOT_BARNACLES_KEPT));
    });
});
