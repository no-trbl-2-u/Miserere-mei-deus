/**
 * Hermetic E2E — the sim's witness under the rule pieces.
 *
 *   · each of the six rules fires in a seeded fight the witness plays;
 *   · it trades with the Hook, gives the Hammer a second die, steers the Surge
 *     chain the Irons' way, lands its best FREE line twice under the Habit and
 *     never powers a card with a dead die;
 *   · with no rule worn it never scraps and never adds a second die.
 */

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { CardProgram } from '../../Cards/card-program.types';
import { getCardLane } from '../../Cards/card.lanes';
import { clearSandboxCards, registerSandboxCards } from '../../Cards/cards.sandbox';
import type { Card, CardAspect } from '../../Cards/types';
import { createCharacter } from '../../Character';
import { Player } from '../../Character/characters.mock';
import { FloatEye } from '../../Enemy/enemy.library';
import { cloneEquipmentPiece, getEquipmentPieceById, wearGreyPair } from '../../Items/equipment.library';
import { deepClone } from '../../Utils';
import { getRng } from '../../Utils/rng';
import type { CombatDieColor, CombatEncounterState, CombatEvent, CombatManaDie } from '../combat.encounter.types';
import { playSimPhase } from '../combat.encounter.sim';
import { initializeCombatEncounter, resolveThreatPhase, rollEncounterDice } from '../combat.engine';
import { chooseMercyCheck } from '../combat.mercy-check';

const HOOK = 'weapon-boat-breakers-hook';
const RAKE = 'weapon-colliers-rake';
const IRONS = 'weapon-climbers-irons';
const HAMMER = 'weapon-cradle-hammer';
const HARNESS = 'armor-wreck-salvors-harness';
const HABIT = 'armor-dark-rule-habit';

const card = (id: string, program: CardProgram, color: CardAspect = 'body'): Card => ({
    id, name: id, color, description: id, tier: 1, rank: 1, cardType: 'attack', targetType: 'enemy', program,
});

const hit = (id: string, color: CardAspect): Card =>
    card(id, { paid: { text: 'DEAL 5', run: c => { c.deal(5); } } }, color);

const valued = (id: string, free: number, paid: number): Card => card(id, {
    valueWitness: true,
    free: { text: `DEAL ${free}`, run: c => { c.deal(free); } },
    paid: { text: `DEAL ${paid}`, run: c => { c.deal(paid); } },
});

const SANDBOX: Card[] = [
    hit('test-heart', 'heart'), hit('test-body', 'body'), hit('test-mind', 'mind'),
    valued('test-loud', 10, 18), valued('test-quiet', 1, 7),
];

beforeAll(() => registerSandboxCards(SANDBOX));
afterAll(() => clearSandboxCards());

const rng = (): number => getRng().random();

function equip(player: ReturnType<typeof createCharacter>, pieces: readonly string[]) {
    const equipment = { ...player.equipment };
    for (const id of pieces) {
        const piece = cloneEquipmentPiece(getEquipmentPieceById(id)!);
        equipment[id.startsWith('weapon') ? 'weapon' : 'armor'] = piece;
    }
    return { ...player, equipment };
}

/** A whole seeded fight as the greedy witness plays it, with `pieces` worn over the grey pair. */
function fought(
    pieces: readonly string[], seed: number, lane = 'merciful', emptyIron = false,
): CombatEncounterState {
    const deck = [...getCardLane(lane)!.testDeck];
    const player = equip(wearGreyPair(createCharacter({
        name: 'Witness', level: 8, baseStats: { body: 8, mind: 8, heart: 8 }, knownCards: [...new Set(deck)],
    })), pieces);
    const opened = initializeCombatEncounter(player, deepClone(FloatEye), deck, seed);
    let state = rollEncounterDice(emptyIron ? { ...opened, iron: { worn: [], turn: {} } } : opened).state;
    for (let phase = 0; state.phase === 'phase-play' && phase < 200; phase++) {
        state = playSimPhase(state, 'greedy', rng).state;
        if (state.finalOutcome || state.phase !== 'phase-play') break;
        state = chooseMercyCheck(resolveThreatPhase(state).state, 'finish');
    }
    return state;
}

const die = (id: string, color: CombatDieColor, more: Partial<CombatManaDie> = {}): CombatManaDie =>
    ({ id, color, face: 'mana', state: 'available', temporary: false, ...more });

/** One turn in play: a set hand and tray, and a foe too big to die. */
function turn(
    pieces: readonly string[], hand: string[], dice: CombatManaDie[], more: Partial<CombatEncounterState> = {},
): CombatEvent[] {
    const player = deepClone(Player);
    player.combatRewardCards = [...hand, 'grey-strike'];
    player.equipment = { ...player.equipment, weapon: null, armor: null };
    const rolled = rollEncounterDice(initializeCombatEncounter(equip(player, pieces), deepClone(FloatEye), undefined, 7)).state;
    const state: CombatEncounterState = {
        ...rolled,
        hand: hand.map((cardId, i) => ({ uid: `h${i}`, cardId })),
        dice,
        reserve: [],
        enemy: { ...rolled.enemy, health: 100000, maxHealth: 100000, effects: [] },
        ...more,
    };
    return playSimPhase(state, 'greedy', rng).state.log.slice(state.log.length);
}

type Events<K extends CombatEvent['kind']> = Extract<CombatEvent, { kind: K }>[];
const of = <K extends CombatEvent['kind']>(events: readonly CombatEvent[], kind: K): Events<K> =>
    events.filter(e => e.kind === kind) as Events<K>;
const played = (events: CombatEvent[]) => of(events, 'card-played').map(e => e.cardId);

describe('the witness in a seeded fight', () => {
    it.each([
        [HOOK, 'scrap-recall'], [RAKE, 'bank-two'], [IRONS, 'any-order-surge'],
        [HAMMER, 'second-die'], [HARNESS, 'big-hand'], [HABIT, 'free-twice'],
    ])('%s: the rule fires', (piece, rule) => {
        const fights = [1, 2, 3, 4, 5].flatMap(seed => fought([piece], seed).log);
        expect(of(fights, 'iron-fired').filter(e => e.rule === rule).length).toBeGreaterThan(0);
    });

    it('doubles a FREE line and rolls dead gold dice under the Habit', () => {
        const amounts = [1, 2, 3, 4, 5].flatMap(seed => of(fought([HABIT], seed).log, 'iron-fired')).map(e => e.amount);
        expect(amounts).toContain(1);
        expect(amounts).toContain(0);
    });
});

describe('the witness with no rule worn', () => {
    it('plays a fight with an empty rule state step for step as one with none', () => {
        for (const lane of ['grey', 'blood-price', 'elementalist', 'defender', 'merciful']) {
            const plain = fought([], 3, lane);
            const { iron, ...empty } = fought([], 3, lane, true);
            expect(iron).toBeDefined();
            expect(empty.log).toEqual(plain.log);
            expect(of(plain.log, 'iron-fired')).toEqual([]);
            expect(of(plain.log, 'conviction-gained').filter(e => e.reason === 'scrap')).toEqual([]);
            expect(of(plain.log, 'die-spent').length).toBeLessThanOrEqual(of(plain.log, 'card-played').length);
        }
    });
});

describe('what the witness does under each piece', () => {
    it('trades a card no die can power for a better one with the Hook', () => {
        const events = turn([HOOK], ['test-mind'], [die('a', 'body')], { discard: ['test-body'] });
        expect(of(events, 'conviction-gained').filter(e => e.reason === 'scrap').map(e => e.cardId))
            .toEqual(['test-mind']);
        expect(played(events)[0]).toBe('test-body');
    });

    it('keeps its hand when the discard holds nothing better', () => {
        const events = turn([HOOK], ['test-body'], [die('a', 'body')], { discard: ['test-mind'] });
        expect(of(events, 'iron-fired')).toEqual([]);
    });

    it('gives the Hammer a second die', () => {
        const events = turn([HAMMER], ['grey-strike'], [die('a', 'wild'), die('b', 'wild')]);
        expect(of(events, 'die-spent').map(e => e.dieId).sort()).toEqual(['a', 'b']);
        expect(of(events, 'iron-fired').map(e => e.rule)).toEqual(['second-die']);
    });

    it('steers the Irons to a colour not yet in the chain, out of the wheel order', () => {
        const more = {
            momentumV2: { color: 'body' as const, length: 2 },
        };
        const state = { worn: [{ rule: 'any-order-surge' as const, itemId: IRONS, itemName: 'Climber\'s Irons' }], turn: {}, chain: ['mind' as const, 'body' as const] };
        const events = turn(
            [IRONS], ['test-mind', 'test-heart'], [die('a', 'mind'), die('b', 'heart')], { ...more, iron: state },
        );
        expect(played(events)[0]).toBe('test-heart');
        expect(of(events, 'momentum-surged')).toHaveLength(1);
    });

    it('lands its best FREE line first under the Habit', () => {
        const events = turn([HABIT], ['test-quiet', 'test-loud'], [die('a', 'body', { face: 'miss' })]);
        expect(played(events)[0]).toBe('test-loud');
        expect(of(events, 'damage-dealt')).toHaveLength(3);
    });

    it('counts both landings before it spends a die on that card', () => {
        const hand = ['test-loud', 'test-quiet'];
        expect(played(turn([], hand, [die('a', 'body')]))[0]).toBe('test-loud');
        expect(played(turn([HABIT], hand, [die('a', 'body')]))[0]).toBe('test-quiet');
    });

    it('never powers a card with a deadened die', () => {
        const dead = die('a', 'wild', { face: 'miss', state: 'locked', deadened: true });
        const events = turn([HABIT], ['grey-strike'], [dead]);
        expect(of(events, 'die-spent')).toEqual([]);
        expect(of(events, 'effect-fizzled')).toEqual([]);
        expect(played(events)).toEqual(['grey-strike']);
    });
});
