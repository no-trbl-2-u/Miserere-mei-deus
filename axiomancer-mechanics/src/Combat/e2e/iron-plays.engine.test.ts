/**
 * Hermetic E2E — the Cradle Hammer and the Dark-Rule Habit, through
 * `playCombatCard`.
 *
 *   · the Hammer lands a PAID attack's DEAL again, held to DEAL 16 at your body,
 *     before WARD, once a turn; the line itself runs once;
 *   · a refused second die spends nothing;
 *   · the Habit lands the turn's first FREE line of an Attack or Skill twice,
 *     pays its costs once, and deadens a rolled gold die's mana face.
 *
 * The program lines are sandbox cards; the cap on the library's uncapped and X
 * lines is pinned in each card set's own test.
 */

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { CardProgram } from '../../Cards/card-program.types';
import { clearSandboxCards, registerSandboxCards } from '../../Cards/cards.sandbox';
import type { Card, CardAspect } from '../../Cards/types';
import { Player } from '../../Character/characters.mock';
import { FloatEye } from '../../Enemy/enemy.library';
import { cloneEquipmentPiece, getEquipmentPieceById } from '../../Items/equipment.library';
import { deepClone } from '../../Utils';
import { getRng } from '../../Utils/rng';
import { initProgramLedger, type ProgramLedger } from '../combat.card-program';
import type { CombatDieColor, CombatEncounterState, CombatEvent, CombatManaDie } from '../combat.encounter.types';
import {
    endTurn, initializeCombatEncounter, overheatSpentDie, playCombatCard, rollEncounterDice, secondDieOffer, startTurn,
} from '../combat.engine';

const HAMMER = 'weapon-cradle-hammer';
const HABIT = 'armor-dark-rule-habit';

const die = (id: string, color: CombatDieColor, more: Partial<CombatManaDie> = {}): CombatManaDie =>
    ({ id, color, face: 'mana', state: 'available', temporary: false, ...more });

const card = (
    id: string, cardType: Card['cardType'], program: CardProgram, color: CardAspect = 'body',
): Card => ({
    id, name: id, color, description: id, tier: 1, rank: 1, cardType, targetType: 'enemy', program,
});

const SANDBOX: Card[] = [
    card('test-forfeit', 'attack', {
        free: { text: 'SACRIFICE 2, DEAL 7', run: c => { c.sacrifice(2); c.deal(7); } },
        paid: { text: 'SACRIFICE 4, DEAL 16', run: c => { c.sacrifice(4); c.deal(16); } },
    }),
    card('test-twice', 'attack', {
        paid: { text: 'DEAL 9, twice', run: c => { c.deal(9); c.sacrifice(2); c.deal(9); c.sacrifice(2); } },
    }),
    card('test-pinpricks', 'skill', {
        free: { text: 'SACRIFICE 1, twice', run: c => { c.sacrifice(1); c.sacrifice(1); } },
    }),
    card('test-reclaim', 'attack', {
        paid: { text: 'DEAL 6, HEAL = the damage dealt', run: c => { const d = c.deal(6); c.heal(d, { exact: true }); } },
    }),
    card('test-barb', 'attack', {
        paid: { text: 'DISCARD 1. DEAL 3, REFLECT 75%', run: c => { c.discardRandom(1); c.deal(3); c.reflect(75); } },
    }),
    card('test-tally', 'attack', {
        paid: {
            text: 'DEAL the VITAE lost. EXILE', exile: true,
            run: c => { c.deal(c.q.lostThisCombat, { exact: true }); },
        },
    }),
    card('test-cup', 'attack', {
        paid: {
            text: 'DEAL 9 at max VITAE; if not, MERCY 5',
            run: c => { if (c.q.foeAtMax) c.deal(9); else c.mercy(5); },
        },
    }),
    card('test-spell', 'spell', { paid: { text: 'DEAL 8', run: c => { c.deal(8); } } }),
    card('test-callus', 'global', { global: { trigger: 'sac', text: 'DEAL x', run: (c, n) => { c.deal(n); } } }),
];

beforeAll(() => registerSandboxCards(SANDBOX));
afterAll(() => clearSandboxCards());

interface Setup {
    hand: string[];
    hammer?: boolean;
    habit?: boolean;
    body?: number;
    vitae?: number;
    program?: Partial<ProgramLedger>;
    ward?: number;
}

/** A fight in play with a set hand, two gold dice (`a`, `b`) and a foe too big to die. */
function fight(opts: Setup): CombatEncounterState {
    const player = deepClone(Player);
    player.combatRewardCards = [...opts.hand, 'grey-strike', 'grey-word'];
    player.equipment = {
        ...player.equipment,
        weapon: opts.hammer ? cloneEquipmentPiece(getEquipmentPieceById(HAMMER)!) : null,
        armor: opts.habit ? cloneEquipmentPiece(getEquipmentPieceById(HABIT)!) : null,
    };
    const rolled = rollEncounterDice(initializeCombatEncounter(player, deepClone(FloatEye), undefined, 7)).state;
    const vitae = opts.vitae ?? 100;
    const ledger = opts.program ? { program: { ...initProgramLedger(), ...opts.program } } : {};
    return {
        ...rolled,
        ...ledger,
        ...(opts.ward ? { enemyWords: { ...rolled.enemyWords, ward: opts.ward } as CombatEncounterState['enemyWords'] } : {}),
        hand: opts.hand.map((cardId, i) => ({ uid: `h${i}`, cardId })),
        dice: [die('a', 'wild'), die('b', 'wild')],
        reserve: [],
        player: {
            ...rolled.player, health: vitae, maxHealth: 100,
            baseStats: { ...rolled.player.baseStats, body: opts.body ?? 5, heart: 5, mind: 5 },
        },
        enemy: { ...rolled.enemy, health: 100000, maxHealth: 100000, effects: [] },
    };
}

type Events<K extends CombatEvent['kind']> = Extract<CombatEvent, { kind: K }>[];
const of = <K extends CombatEvent['kind']>(events: CombatEvent[], kind: K): Events<K> =>
    events.filter(e => e.kind === kind) as Events<K>;
const deals = (events: CombatEvent[]) => of(events, 'damage-dealt').map(e => e.amount);
const paid = (state: CombatEncounterState, x?: number, second: string | undefined = 'b') =>
    playCombatCard(state, { uid: 'h0' }, true, 'a', undefined, x, second);
const free = (state: CombatEncounterState, uid = 'h0') => playCombatCard(state, { uid }, false);

describe('the Cradle Hammer: the second landing and its cap', () => {
    it('doubles an attack under the cap in full', () => {
        const played = paid(fight({ hand: ['test-forfeit'], hammer: true }));
        expect(deals(played.events)).toEqual([16, 16]);
        expect(of(played.events, 'iron-fired')).toEqual([
            { kind: 'iron-fired', rule: 'second-die', itemId: HAMMER, itemName: 'Cradle Hammer', amount: 16 },
        ]);
    });

    it('holds a line with no printed ceiling to the cap, printed at your body', () => {
        for (const [body, cap] of [[8, 25], [34, 108]]) {
            const state = fight({ hand: ['test-tally'], hammer: true, body, program: { lostThisCombat: 900 } });
            expect(secondDieOffer(state, 'h0', 'b', 'a')).toEqual({ ok: true, adds: cap, cap });
            expect(deals(paid(state).events)).toEqual([900, cap]);
        }
    });

    it('lands every DEAL of a card as one extra DEAL, its SACRIFICES paid once', () => {
        const played = paid(fight({ hand: ['test-twice'], hammer: true }));
        expect(deals(played.events)).toEqual([9, 9, 16]);
        expect(of(played.events, 'vitae-sacrificed')).toHaveLength(2);
        expect(played.state.player.health).toBe(96);
    });

    it('adds no VULNERABLE again: the first landing rises, the cap does not', () => {
        const state = fight({ hand: ['test-forfeit'], hammer: true });
        const marked = playCombatCard(
            { ...state, hand: [...state.hand, { uid: 'v', cardId: 'grey-word' }], dice: [...state.dice, die('c', 'wild')] },
            { uid: 'v' }, true, 'c',
        ).state;
        expect(deals(paid(marked).events)).toEqual([20, 16]);
    });

    it('lets WARD soak its share of each landing', () => {
        const played = paid(fight({ hand: ['test-forfeit'], hammer: true, ward: 20 }));
        expect(deals(played.events)).toEqual([12]);
        expect(of(played.events, 'iron-fired')[0].amount).toBe(12);
    });

    it('lets VULNERABLE\'s part of a capped landing past WARD, as it passes the first', () => {
        const state = fight({ hand: ['test-forfeit'], hammer: true, ward: 100 });
        const vulnerable = { ...state, enemy: { ...state.enemy, effects: [{ effectId: 'debuff_vulnerable', remainingDuration: 2, intensity: 50, appliedAt: 1, tier: 1 as const }] } };
        // DEAL 16 lands as 24, 8 of it VULNERABLE's. Held to 16, the second landing keeps the same third.
        expect(deals(paid(vulnerable).events)).toEqual([8, 6]);
    });

    it('works on the grey Strike, once through WARD', () => {
        const played = paid(fight({ hand: ['grey-strike'], hammer: true }));
        expect(deals(played.events)).toEqual([5, 5]);
        expect(of(played.events, 'card-played')).toHaveLength(1);
        expect(played.state.discard.filter(id => id === 'grey-strike')).toHaveLength(1);
        expect(played.state.program).toBeUndefined();
        const warded = paid(fight({ hand: ['grey-strike'], hammer: true, ward: 7 }));
        expect(deals(warded.events)).toEqual([3]);
    });

    it('spends both dice and counts one play', () => {
        const state = fight({ hand: ['grey-strike'], hammer: true });
        const played = paid(state);
        expect(of(played.events, 'die-spent').map(e => e.dieId)).toEqual(['a', 'b']);
        expect(played.state.dice.map(d => d.state)).toEqual(['spent', 'spent']);
        expect(played.state.spellsPlayedThisTurn).toBe(1);
        expect(of(played.events, 'resonance-gained').length).toBeLessThanOrEqual(1);
        expect(played.state.iron?.turn.hammerUsed).toBe(true);
    });

    it('takes a banked die and a surge die off the table', () => {
        const state = fight({ hand: ['grey-strike'], hammer: true });
        const banked = paid({ ...state, reserve: [die('r', 'body')] }, undefined, 'r');
        expect(banked.state.reserve).toEqual([]);
        const surge = die('s', 'wild', { floating: true, temporary: true });
        const floated = paid({ ...state, dice: [...state.dice, surge], floatingDice: [surge] }, undefined, 's');
        expect(floated.state.floatingDice).toEqual([]);
        expect(floated.state.dice.some(d => d.id === 's')).toBe(false);
        expect(of(floated.events, 'floating-die-spent')).toHaveLength(1);
    });

    it('fires the special and moves the chain on the first die only', () => {
        const state = fight({ hand: ['test-forfeit'], hammer: true });
        const specials = { ...state, dice: [die('a', 'wild', { face: 'special' }), die('b', 'wild', { face: 'special' })] };
        const played = paid(specials);
        expect(of(played.events, 'special-fired').map(e => e.dieId)).toEqual(['a']);
        expect(of(played.events, 'momentum-advanced')).toHaveLength(1);
        expect(played.state.conviction).toBe(state.conviction + 2);
    });

    it('lands HEAL = the damage dealt from the first landing only', () => {
        const played = paid(fight({ hand: ['test-reclaim'], hammer: true, vitae: 50 }));
        expect(deals(played.events)).toEqual([6, 6]);
        expect(of(played.events, 'player-healed').map(e => e.amount)).toEqual([6]);
    });

    it('does not land TETHER, a Global, THORNS or REFLECT twice', () => {
        const state = fight({
            hand: ['test-forfeit'], hammer: true,
            program: {
                tetherUntil: 99, tetherCardId: 'test-forfeit',
                globals: [{ uid: 'g1', cardId: 'test-callus', paid: true, turnsLeft: null }],
                spikes: { ...initProgramLedger().spikes, thorns: 5, reflect: 50, reflectTurns: 2 },
            },
        });
        const played = paid(state);
        // SACRIFICE 4: the Global DEALs 4, TETHER DEALs 4, then the card's 16 and the second 16.
        expect(deals(played.events)).toEqual([4, 4, 16, 16]);
        expect(of(played.events, 'vitae-sacrificed')).toHaveLength(1);
        expect(secondDieOffer(state, 'h0', 'b', 'a')).toMatchObject({ adds: 16 });
    });

    it('discards, EXILEs and lays its statuses once', () => {
        const barb = paid(fight({ hand: ['test-barb', 'grey-ward', 'grey-ward', 'grey-ward'], hammer: true }));
        expect(of(barb.events, 'cards-discarded')).toHaveLength(1);
        expect(barb.state.hand).toHaveLength(2);
        expect(barb.state.program?.spikes.reflect).toBe(75);
        expect(deals(barb.events)).toEqual([3, 3]);
        const exiled = paid(fight({ hand: ['test-tally'], hammer: true, program: { lostThisCombat: 8 } }));
        expect(exiled.state.program?.exiled).toEqual(['test-tally']);
        expect(of(exiled.events, 'card-exiled')).toHaveLength(1);
        expect(deals(exiled.events)).toEqual([8, 8]);
    });

    it('keeps the second die when the first landing ends the fight', () => {
        const state = fight({ hand: ['grey-strike'], hammer: true });
        const dying = { ...state, mercyCheckChance: 0, enemy: { ...state.enemy, health: 3 } };
        expect(secondDieOffer(dying, 'h0', 'b', 'a')).toMatchObject({ ok: true, adds: 0 });
        const played = paid(dying);
        expect(played.state.finalOutcome).toBe('victory');
        expect(of(played.events, 'die-spent').map(e => e.dieId)).toEqual(['a']);
        expect(of(played.events, 'iron-fired')).toEqual([]);
        expect(played.state.iron?.turn.hammerUsed).toBeUndefined();
    });

    it('ends the fight on a lethal second landing', () => {
        const state = fight({ hand: ['grey-strike'], hammer: true });
        const played = paid({ ...state, mercyCheckChance: 0, enemy: { ...state.enemy, health: 8 } });
        expect(played.state.finalOutcome).toBe('victory');
        expect(deals(played.events)).toEqual([5, 5]);
    });

    it('leaves the state and the seeded rng alone when only asked', () => {
        const state = fight({ hand: ['test-forfeit'], hammer: true });
        const before = deepClone(state);
        const seed = getRng().getState();
        secondDieOffer(state, 'h0', 'b');
        expect(state).toEqual(before);
        expect(getRng().getState()).toBe(seed);
    });
});

describe('the Cradle Hammer: refusals spend nothing', () => {
    const refused = (state: CombatEncounterState, message: RegExp, second = 'b', useBottom = true) => {
        const played = playCombatCard(state, { uid: 'h0' }, useBottom, 'a', undefined, undefined, second);
        expect(played.events).toEqual([expect.objectContaining({ kind: 'effect-fizzled', message: expect.stringMatching(message) })]);
        expect(played.state).toEqual({ ...state, log: [...state.log, ...played.events] });
    };

    it('refuses a Skill', () => {
        refused(fight({ hand: ['grey-ward'], hammer: true }), /only an Attack/);
    });

    it('refuses a Spell that deals damage', () => {
        refused(fight({ hand: ['test-spell'], hammer: true }), /only an Attack/);
    });

    it('refuses a die of the wrong colour', () => {
        const state = fight({ hand: ['test-forfeit'], hammer: true });
        refused({ ...state, dice: [die('a', 'wild'), die('b', 'mind')] }, /colors must match/);
    });

    it('refuses a spent or dead die', () => {
        const state = fight({ hand: ['grey-strike'], hammer: true });
        refused({ ...state, dice: [die('a', 'wild'), die('b', 'wild', { state: 'spent' })] }, /cannot power/);
        refused({ ...state, dice: [die('a', 'wild'), die('b', 'wild', { face: 'miss', state: 'locked' })] }, /cannot power/);
    });

    it('refuses the same die twice', () => {
        refused(fight({ hand: ['grey-strike'], hammer: true }), /another die/, 'a');
    });

    it('refuses an attack with no DEAL right now', () => {
        const cup = fight({ hand: ['test-cup'], hammer: true });
        refused({ ...cup, enemy: { ...cup.enemy, health: 500 } }, /no DEAL right now/);
        refused(fight({ hand: ['test-tally'], hammer: true }), /no DEAL right now/);
    });

    it('takes the second die on a conditional DEAL once it holds', () => {
        expect(deals(paid(fight({ hand: ['test-cup'], hammer: true })).events)).toEqual([9, 9]);
    });

    it('refuses a second use in a turn, and allows one the next turn', () => {
        const state = fight({ hand: ['grey-strike', 'grey-strike'], hammer: true });
        const once = paid(state).state;
        const again = { ...once, dice: [die('c', 'wild'), die('d', 'wild')] };
        const second = playCombatCard(again, { uid: 'h1' }, true, 'c', undefined, undefined, 'd');
        expect(second.events).toEqual([expect.objectContaining({ message: expect.stringMatching(/this turn/) })]);
        expect(second.state.dice).toEqual(again.dice);
        const next = rollEncounterDice({ ...endTurn(again).state, turnTakenThisPhase: false }).state;
        expect(next.iron?.turn.hammerUsed).toBeUndefined();
    });

    it('refuses a second die on a FREE line', () => {
        refused(fight({ hand: ['grey-strike'], hammer: true }), /only a PAID line/, 'b', false);
    });

    it('refuses a second die with no Hammer worn', () => {
        refused(fight({ hand: ['grey-strike'] }), /nothing you wear/);
    });

    it('spends nothing when the first die is refused', () => {
        const state = fight({ hand: ['test-forfeit'], hammer: true });
        const bad = paid({ ...state, dice: [die('a', 'mind'), die('b', 'wild')] });
        expect(bad.state.dice.map(d => d.state)).toEqual(['available', 'available']);
        expect(bad.state.iron?.turn).toEqual({});
    });
});

describe('the Dark-Rule Habit: the FREE line twice', () => {
    it('gives everything twice and pays the SACRIFICE once', () => {
        const played = free(fight({
            hand: ['test-forfeit'], habit: true,
            program: { globals: [{ uid: 'g1', cardId: 'test-callus', paid: true, turnsLeft: null }] },
        }));
        // The Global answers the one SACRIFICE once; the card's DEAL 7 lands twice.
        expect(deals(played.events)).toEqual([2, 7, 7]);
        expect(of(played.events, 'vitae-sacrificed')).toHaveLength(1);
        expect(played.state.player.health).toBe(98);
        expect(of(played.events, 'card-played')).toHaveLength(1);
        expect(played.state.discard).toEqual(expect.arrayContaining(['test-forfeit']));
        expect(of(played.events, 'iron-fired')).toEqual([
            { kind: 'iron-fired', rule: 'free-twice', itemId: HABIT, itemName: 'The Dark-Rule Habit', amount: 1 },
        ]);
    });

    it('pays none of a line’s SACRIFICES on the second landing', () => {
        const played = free(fight({ hand: ['test-pinpricks'], habit: true }));
        expect(of(played.events, 'vitae-sacrificed')).toHaveLength(2);
        expect(played.state.player.health).toBe(98);
    });

    it('lands a grey card twice', () => {
        const strike = free(fight({ hand: ['grey-strike'], habit: true }));
        expect(deals(strike.events)).toEqual([2, 2]);
        expect(free(fight({ hand: ['grey-ward'], habit: true })).state.guard).toBe(4);
    });

    it('does it once a turn', () => {
        const state = fight({ hand: ['grey-ward', 'grey-ward'], habit: true });
        const once = free(state).state;
        expect(free(once, 'h1').state.guard).toBe(6);
    });

    it('is not used up by a Spell', () => {
        const state = fight({ hand: ['grey-word', 'grey-ward'], habit: true });
        const word = free(state);
        expect(of(word.events, 'effect-landed')).toHaveLength(1);
        expect(word.state.iron?.turn.habitUsed).toBeUndefined();
        expect(free(word.state, 'h1').state.guard).toBe(4);
    });

    it('is not used up by a refused play', () => {
        const state = fight({ hand: ['test-forfeit', 'grey-ward'], habit: true, vitae: 2 });
        const broke = free(state);
        expect(broke.events).toEqual([expect.objectContaining({ kind: 'effect-fizzled' })]);
        expect(broke.state.iron?.turn.habitUsed).toBeUndefined();
        const tangled = free({ ...state, enemyWords: { tangle: 1 } as CombatEncounterState['enemyWords'] }, 'h1');
        expect(tangled.state.iron?.turn.habitUsed).toBeUndefined();
        expect(free(broke.state, 'h1').state.guard).toBe(4);
    });

    it('stops at a kill on the first landing', () => {
        for (const cardId of ['test-forfeit', 'grey-strike']) {
            const state = fight({ hand: [cardId], habit: true });
            const played = free({ ...state, mercyCheckChance: 0, enemy: { ...state.enemy, health: 1 } });
            expect(played.state.finalOutcome).toBe('victory');
            expect(deals(played.events)).toHaveLength(1);
            expect(of(played.events, 'iron-fired')).toEqual([]);
        }
    });

    it('does not echo again through another echo', () => {
        const state = fight({ hand: ['test-forfeit'], habit: true, program: { nextTwice: true } });
        const played = free(state);
        expect(of(played.events, 'vitae-sacrificed')).toEqual([expect.objectContaining({ amount: 2, counted: 4 })]);
        expect(deals(played.events)).toEqual([7, 7]);
        expect(of(played.events, 'iron-fired')).toHaveLength(1);
    });

    it('leaves the PAID line single', () => {
        const state = fight({ hand: ['grey-strike'], habit: true });
        const played = playCombatCard(state, { uid: 'h0' }, true, 'a');
        expect(deals(played.events)).toEqual([5]);
        expect(played.state.iron?.turn.habitUsed).toBeUndefined();
    });
});

describe('the Dark-Rule Habit: the gold die', () => {
    /** The first seeds' rolls with a permanent gold and lead pair on the table. */
    function rolls(habit: boolean): { state: CombatEncounterState; events: CombatEvent[] }[] {
        const player = deepClone(Player);
        player.equipment = {
            ...player.equipment, weapon: null,
            armor: habit ? cloneEquipmentPiece(getEquipmentPieceById(HABIT)!) : null,
        };
        return Array.from({ length: 60 }, (_, seed) => {
            const state = initializeCombatEncounter(player, deepClone(FloatEye), undefined, seed + 1);
            return rollEncounterDice({ ...state, permanentWildDice: 1 });
        });
    }
    const gold = (s: CombatEncounterState) => s.dice.filter(d => d.color === 'wild');

    it('leaves no rolled gold mana face, on either gold die', () => {
        const all = rolls(true);
        expect(all.every(r => gold(r.state).every(d => d.face !== 'mana'))).toBe(true);
        const dead = all.flatMap(r => gold(r.state).filter(d => d.deadened));
        expect(dead.some(d => d.id.endsWith('-u-wild'))).toBe(true);
        expect(dead.some(d => d.id.endsWith('-u-gold2'))).toBe(true);
        expect(dead.every(d => d.face === 'miss' && d.state === 'locked')).toBe(true);
        expect(all.some(r => gold(r.state).some(d => d.face === 'special' && d.state === 'available'))).toBe(true);
    });

    it('says so once for each dead die, and only for those', () => {
        for (const r of rolls(true)) {
            expect(of(r.events, 'iron-fired')).toHaveLength(gold(r.state).filter(d => d.deadened).length);
        }
    });

    it('is gated by startTurn itself', () => {
        const state = fight({ hand: [], habit: true });
        const dead = Array.from({ length: 60 }, () => startTurn({ ...state, turnTakenThisPhase: false, dice: [] }))
            .flatMap(r => r.state.dice.filter(d => d.deadened));
        expect(dead.length).toBeGreaterThan(0);
    });

    it('powers nothing, is not banked and cannot be overheated', () => {
        const hit = rolls(true).find(r => gold(r.state).some(d => d.deadened))!.state;
        const dead = gold(hit).find(d => d.deadened)!;
        const state = { ...hit, hand: [{ uid: 'h0', cardId: 'grey-strike' }], dice: [dead] };
        const played = playCombatCard(state, { uid: 'h0' }, true, dead.id);
        expect(played.events).toEqual([expect.objectContaining({ kind: 'effect-fizzled' })]);
        expect(endTurn(state).state.reserve).toEqual([]);
        expect(overheatSpentDie(state, dead.id).state).toBe(state);
    });

    it('leaves the surge die and a banked gold die working', () => {
        const state = fight({ hand: ['grey-strike'], habit: true });
        const surge = die('s', 'wild', { floating: true, temporary: true });
        const floated = playCombatCard({ ...state, dice: [surge], floatingDice: [surge] }, { uid: 'h0' }, true, 's');
        expect(deals(floated.events)).toEqual([5]);
        const banked = playCombatCard({ ...state, reserve: [die('r', 'wild')] }, { uid: 'h0' }, true, 'r');
        expect(deals(banked.events)).toEqual([5]);
    });

    it('rolls as it always did without the Habit', () => {
        const all = rolls(false);
        expect(all.some(r => gold(r.state).some(d => d.face === 'mana'))).toBe(true);
        expect(all.every(r => r.state.dice.every(d => !('deadened' in d)) && !('iron' in r.state))).toBe(true);
    });
});
