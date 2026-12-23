/**
 * Hermetic E2E — the Cradle Hammer and the Dark-Rule Habit, through
 * `playCombatCard`.
 *
 *   · the Hammer lands a PAID attack's DEAL again, held to DEAL 16 at your body,
 *     before WARD, once a turn; the line itself runs once;
 *   · a refused second die spends nothing;
 *   · the Habit lands the turn's first FREE line of an Attack or Skill twice,
 *     pays its costs once, and deadens a rolled gold die's mana face.
 */

import { describe, expect, it } from 'vitest';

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
    it.each([
        ['bp-e-08n', 12, 8, 57, 25],
        ['bp-e-08n', 12, 34, 244, 108],
        ['bp-e-08n+++', 21, 8, 134, 25],
        ['bp-e-08n+++', 21, 34, 571, 108],
    ])('holds Blood for Blood (%s, X %i, body %i) to %i then %i', (cardId, x, body, first, second) => {
        const state = fight({ hand: [cardId], hammer: true, body });
        expect(secondDieOffer(state, 'h0', 'b', 'a', x)).toEqual({ ok: true, adds: second, cap: second });
        const played = paid(state, x);
        expect(deals(played.events)).toEqual([first, second]);
        expect(played.state.enemy.health).toBe(100000 - first - second);
        expect(of(played.events, 'vitae-sacrificed')).toHaveLength(1);
        expect(played.state.player.health).toBe(100 - x);
    });

    it('doubles an attack under the cap in full', () => {
        const played = paid(fight({ hand: ['bp-p-01a'], hammer: true }));
        expect(deals(played.events)).toEqual([16, 16]);
        expect(of(played.events, 'iron-fired')).toEqual([
            { kind: 'iron-fired', rule: 'second-die', itemId: HAMMER, itemName: 'Cradle Hammer', amount: 16 },
        ]);
    });

    it.each([
        ['Full Tally', 'bp-p-07b', { lostThisCombat: 90 }, 90],
        ['Weight of Grace', 'mc-p-06a', { mercy: { total: 45, clock: 3 } }, 90],
        ['Mended Wrath', 'mc-p-07b', { heals: { times: 1, plus: 0, nextRadiance: 0, allRadianceDouble: false, healed: 40 } }, 88],
    ])('holds %s, which has no printed ceiling, to the same cap', (_name, cardId, program, first) => {
        const state = fight({ hand: [cardId], hammer: true, vitae: 50, program: program as Partial<ProgramLedger> });
        const played = paid(state);
        expect(deals(played.events)).toEqual([first, 16]);
    });

    it('lands every DEAL of a card as one extra DEAL, its SACRIFICES paid once', () => {
        const played = paid(fight({ hand: ['bp-e-06b'], hammer: true }));
        expect(deals(played.events)).toEqual([9, 9, 16]);
        expect(of(played.events, 'vitae-sacrificed')).toHaveLength(2);
        expect(played.state.player.health).toBe(96);
    });

    it('adds no VULNERABLE again: the first landing rises, the cap does not', () => {
        const state = fight({ hand: ['bp-p-01a'], hammer: true });
        const marked = playCombatCard(
            { ...state, hand: [...state.hand, { uid: 'v', cardId: 'grey-word' }], dice: [...state.dice, die('c', 'wild')] },
            { uid: 'v' }, true, 'c',
        ).state;
        expect(deals(paid(marked).events)).toEqual([20, 16]);
    });

    it('lets WARD soak its share of each landing', () => {
        const played = paid(fight({ hand: ['bp-p-01a'], hammer: true, ward: 20 }));
        expect(deals(played.events)).toEqual([12]);
        expect(of(played.events, 'iron-fired')[0].amount).toBe(12);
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
        const state = fight({ hand: ['bp-p-01a'], hammer: true });
        const specials = { ...state, dice: [die('a', 'wild', { face: 'special' }), die('b', 'wild', { face: 'special' })] };
        const played = paid(specials);
        expect(of(played.events, 'special-fired').map(e => e.dieId)).toEqual(['a']);
        expect(of(played.events, 'momentum-advanced')).toHaveLength(1);
        expect(played.state.conviction).toBe(state.conviction + 2);
    });

    it('lands HEAL = the damage dealt from the first landing only', () => {
        const played = paid(fight({ hand: ['bp-m-02b'], hammer: true, vitae: 50 }));
        expect(deals(played.events)).toEqual([6, 6]);
        expect(of(played.events, 'player-healed').map(e => e.amount)).toEqual([6]);
    });

    it('does not land TETHER, a Global, THORNS or REFLECT twice', () => {
        const state = fight({
            hand: ['bp-p-01a'], hammer: true,
            program: {
                tetherUntil: 99, tetherCardId: 'bp-p-08d',
                globals: [{ uid: 'g1', cardId: 'bp-p-10c', paid: true, turnsLeft: null }],
                spikes: { ...initProgramLedger().spikes, thorns: 5, reflect: 50, reflectTurns: 2 },
            },
        });
        const played = paid(state);
        // Forfeit Strike SACRIFICE 4: Callus DEALs 4, TETHER DEALs 4, then the card's 16 and the second 16.
        expect(deals(played.events)).toEqual([4, 4, 16, 16]);
        expect(of(played.events, 'vitae-sacrificed')).toHaveLength(1);
        expect(secondDieOffer(state, 'h0', 'b', 'a')).toMatchObject({ adds: 16 });
    });

    it('discards, EXILEs and lays its statuses once', () => {
        // Mirror Barb: DISCARD 1, DEAL 3, REFLECT 75%.
        const barb = paid(fight({ hand: ['df-p-04a', 'grey-ward', 'grey-ward', 'grey-ward'], hammer: true }));
        expect(of(barb.events, 'cards-discarded')).toHaveLength(1);
        expect(barb.state.hand).toHaveLength(2);
        expect(barb.state.program?.spikes.reflect).toBe(75);
        expect(deals(barb.events)).toEqual([3, 3]);
        const exiled = paid(fight({ hand: ['bp-p-07b'], hammer: true, program: { lostThisCombat: 8 } }));
        expect(exiled.state.program?.exiled).toEqual(['bp-p-07b']);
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
        const state = fight({ hand: ['bp-p-01a'], hammer: true });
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
        refused(fight({ hand: ['bp-p-09b'], hammer: true }), /only an Attack/);
    });

    it('refuses a die of the wrong colour', () => {
        const state = fight({ hand: ['bp-p-01a'], hammer: true });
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
        const cup = fight({ hand: ['mc-m-10c'], hammer: true });
        refused({ ...cup, enemy: { ...cup.enemy, health: 500 } }, /no DEAL right now/);
        refused(fight({ hand: ['bp-p-07b'], hammer: true }), /no DEAL right now/);
    });

    it('takes the second die on Overflowing Cup at the foe’s max VITAE', () => {
        expect(deals(paid(fight({ hand: ['mc-m-10c'], hammer: true })).events)).toEqual([9, 9]);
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
        const state = fight({ hand: ['bp-p-01a'], hammer: true });
        const bad = paid({ ...state, dice: [die('a', 'mind'), die('b', 'wild')] });
        expect(bad.state.dice.map(d => d.state)).toEqual(['available', 'available']);
        expect(bad.state.iron?.turn).toEqual({});
    });
});

describe('the Dark-Rule Habit: the FREE line twice', () => {
    it('gives everything twice and pays the SACRIFICE once', () => {
        const played = free(fight({
            hand: ['bp-p-01a'], habit: true,
            program: { globals: [{ uid: 'g1', cardId: 'bp-p-10c', paid: true, turnsLeft: null }] },
        }));
        // Callus answers the one SACRIFICE once; the card's DEAL 7 lands twice.
        expect(deals(played.events)).toEqual([2, 7, 7]);
        expect(of(played.events, 'vitae-sacrificed')).toHaveLength(1);
        expect(played.state.player.health).toBe(98);
        expect(of(played.events, 'card-played')).toHaveLength(1);
        expect(played.state.discard).toEqual(expect.arrayContaining(['bp-p-01a']));
        expect(of(played.events, 'iron-fired')).toEqual([
            { kind: 'iron-fired', rule: 'free-twice', itemId: HABIT, itemName: 'The Dark-Rule Habit', amount: 1 },
        ]);
    });

    it('replays a chosen SACRIFICE amount without paying it again', () => {
        const played = free(fight({ hand: ['bp-e-02d'], habit: true }));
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
        const state = fight({ hand: ['bp-p-01a', 'grey-ward'], habit: true, vitae: 2 });
        const broke = free(state);
        expect(broke.events).toEqual([expect.objectContaining({ kind: 'effect-fizzled' })]);
        expect(broke.state.iron?.turn.habitUsed).toBeUndefined();
        const tangled = free({ ...state, enemyWords: { tangle: 1 } as CombatEncounterState['enemyWords'] }, 'h1');
        expect(tangled.state.iron?.turn.habitUsed).toBeUndefined();
        expect(free(broke.state, 'h1').state.guard).toBe(4);
    });

    it('stops at a kill on the first landing', () => {
        for (const cardId of ['bp-p-01a', 'grey-strike']) {
            const state = fight({ hand: [cardId], habit: true });
            const played = free({ ...state, mercyCheckChance: 0, enemy: { ...state.enemy, health: 1 } });
            expect(played.state.finalOutcome).toBe('victory');
            expect(deals(played.events)).toHaveLength(1);
            expect(of(played.events, 'iron-fired')).toEqual([]);
        }
    });

    it('does not echo again through another echo', () => {
        const state = fight({ hand: ['bp-p-01a'], habit: true, program: { nextTwice: true } });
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
