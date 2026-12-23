/**
 * Hermetic E2E — the rule pieces of the hand, through the engine's public turn:
 *
 *   · the hand fills to 6 with the Wreck-Salvor's Harness, 4 with the Cradle
 *     Hammer and 5 with both, at the opening and at each refill;
 *   · a hand above the target keeps every card;
 *   · at turn end the Harness takes 1 VITAE per card held, never the last;
 *   · that is VITAE lost: never damage taken, never a SACRIFICE.
 */

import { describe, expect, it } from 'vitest';

import { cardLibrary } from '../../Cards/cards.library';
import { BARNACLE_ID } from '../../Cards/library/enemy-curses.cards';
import { Player } from '../../Character/characters.mock';
import { FloatEye } from '../../Enemy/enemy.library';
import { cloneEquipmentPiece, getEquipmentPieceById, greyPair } from '../../Items/equipment.library';
import type { Equipment } from '../../Items/types';
import { deepClone } from '../../Utils';
import { initProgramLedger } from '../combat.card-program';
import {
    discardCombatCard, endTurn, initializeCombatEncounter, playCombatCard, processBetweenPhases, resolveThreatPhase, rollEncounterDice,
} from '../combat.engine';
import type { CombatEncounterState } from '../combat.encounter.types';

const HARNESS = 'armor-wreck-salvors-harness';
const HAMMER = 'weapon-cradle-hammer';
/** Eight cards with no program line: the fight holds no program ledger. */
const PLAIN = Array<string>(8).fill('strike-body');
/** A card whose lines read VITAE lost this combat, looked up by its name. */
const FULL_TALLY = cardLibrary.find(c => c.name === 'Full Tally')!.id;

const piece = (id: string): Equipment => cloneEquipmentPiece(getEquipmentPieceById(id)!);
const harness = () => piece(HARNESS);
const hammer = () => piece(HAMMER);

function fight(weapon: Equipment | null, armor: Equipment | null, deck: string[] = PLAIN) {
    const player = deepClone(Player);
    player.equipment = { ...player.equipment, weapon, armor };
    return initializeCombatEncounter(player, deepClone(FloatEye), deck, 7);
}

const inPlay = (state: CombatEncounterState) => rollEncounterDice(state).state;

const held = (ids: string[]) => ids.map((cardId, i) => ({ uid: `t${i}`, cardId }));

const withVitae = (state: CombatEncounterState, health: number): CombatEncounterState =>
    ({ ...state, player: { ...state.player, health } });

const levied = (events: { kind: string }[]) => events.filter(e => e.kind === 'iron-fired');

describe('the hand target', () => {
    const cases: [string, Equipment | null, Equipment | null, number][] = [
        ['no iron', greyPair().weapon, greyPair().armor, 5],
        ['the Harness', greyPair().weapon, harness(), 6],
        ['the Cradle Hammer', hammer(), greyPair().armor, 4],
        ['both', hammer(), harness(), 5],
    ];

    it.each(cases)('fills the opening hand with %s', (_name, weapon, armor, size) => {
        expect(fight(weapon, armor).hand).toHaveLength(size);
    });

    it.each(cases)('fills each refill with %s', (_name, weapon, armor, size) => {
        const state = inPlay(fight(weapon, armor));
        for (const kept of [0, 2]) {
            const after = processBetweenPhases({ ...state, hand: state.hand.slice(0, kept) }).state;
            expect(after.hand).toHaveLength(size);
            const again = processBetweenPhases({ ...after, hand: after.hand.slice(0, 1) }).state;
            expect(again.hand).toHaveLength(size);
        }
    });

    it.each(cases)('refills through a whole turn with %s', (_name, weapon, armor, size) => {
        let state = inPlay(fight(weapon, armor));
        for (const card of state.hand.slice(0, 3)) state = discardCombatCard(state, card.uid).state;
        expect(state.hand).toHaveLength(size - 3);
        const next = resolveThreatPhase(endTurn(state).state).state;
        expect(next.finalOutcome).toBeNull();
        expect(next.hand).toHaveLength(size);
    });

    it.each(cases)('discards nothing from a hand above the target with %s', (_name, weapon, armor) => {
        const state = inPlay(fight(weapon, armor));
        const hand = held(Array<string>(9).fill('strike-body'));
        const after = processBetweenPhases({ ...state, hand });
        expect(after.state.hand).toEqual(hand);
        expect(after.state.discard).toEqual(state.discard);
        expect(after.events).toContainEqual({ kind: 'hand-drawn', cards: [] });
    });

    it('fills from the whole deck when the pile and the discard run out', () => {
        const state = fight(null, harness(), ['strike-body', 'strike-mind']);
        expect(state.hand).toHaveLength(6);
        const after = processBetweenPhases({ ...inPlay(state), hand: [], drawPile: [], discard: [] }).state;
        expect(after.hand).toHaveLength(6);
    });

    it('stays short when a program fight has no card left to draw', () => {
        const state = inPlay(fight(null, harness()));
        const deck = [FULL_TALLY, FULL_TALLY];
        const after = processBetweenPhases({
            ...state, deck, hand: held(deck), drawPile: [], discard: [], program: initProgramLedger(),
        }).state;
        expect(after.hand).toHaveLength(2);
    });
});

describe('the Harness levy', () => {
    const start = (deck?: string[]) => inPlay(fight(greyPair().weapon, harness(), deck));

    it('takes 1 VITAE per card held', () => {
        const state = start();
        const ended = endTurn(state);
        expect(ended.state.player.health).toBe(state.player.health - 6);
        expect(ended.state.hand).toEqual(state.hand);
        expect(ended.events[0]).toEqual({
            kind: 'iron-fired', rule: 'big-hand', itemId: HARNESS, itemName: "Wreck-Salvor's Harness", amount: 6,
        });
        expect(ended.state.log).toContainEqual(ended.events[0]);
        expect(levied(ended.events)).toHaveLength(1);
    });

    it('is paid before the dice bank', () => {
        const ended = endTurn(start());
        expect(ended.events.map(e => e.kind)).toEqual(['iron-fired', 'die-banked']);
        expect(ended.state.log.slice(-2)).toEqual(ended.events);
    });

    it('charges for every card above the target, Curses and Barnacles included', () => {
        const hand = held([...Array<string>(6).fill('strike-body'), BARNACLE_ID, 'pledge']);
        const state = { ...start(), hand };
        expect(endTurn(state).state.player.health).toBe(state.player.health - 8);
    });

    it('charges nothing for an empty hand', () => {
        const state = { ...start(), hand: [] };
        const ended = endTurn(state);
        expect(ended.state.player.health).toBe(state.player.health);
        expect(levied(ended.events)).toEqual([]);
    });

    it('does not charge for a card scrapped this turn', () => {
        const state = start();
        const scrapped = discardCombatCard(state, state.hand[0].uid).state;
        expect(endTurn(scrapped).state.player.health).toBe(state.player.health - 5);
    });

    it('stops at 1 VITAE and ends no fight', () => {
        const ended = endTurn(withVitae(start(), 3));
        expect(ended.state.player.health).toBe(1);
        expect(levied(ended.events)).toMatchObject([{ amount: 2 }]);
        expect(ended.state.finalOutcome).toBeNull();
        expect(ended.state.phase).toBe('phase-play');
        expect(ended.events.map(e => e.kind)).not.toContain('combat-ended');
    });

    it('takes nothing at exactly 1 VITAE', () => {
        const ended = endTurn(withVitae(start(), 1));
        expect(ended.state.player.health).toBe(1);
        expect(levied(ended.events)).toEqual([]);
        expect(ended.state.finalOutcome).toBeNull();
    });

    it('is not stopped by GUARD, which it leaves whole', () => {
        const state = { ...start(), guard: 30 };
        const ended = endTurn(state).state;
        expect(ended.player.health).toBe(state.player.health - 6);
        expect(ended.guard).toBe(30);
    });

    it('charges nothing while a mercy check holds a won fight', () => {
        const state = { ...start(), mercyCheck: 'offered' as const };
        expect(endTurn(state).state.player.health).toBe(state.player.health);
    });

    it('is VITAE lost this combat and this round, never damage taken or a SACRIFICE', () => {
        const before = start([FULL_TALLY, ...PLAIN]);
        const ledger = before.program!;
        const state = {
            ...before,
            program: { ...ledger, lostThisCombat: 4, lostThisRound: 3, takenThisRound: 2, takenLastRound: 1 },
        };
        const ended = endTurn(state);
        const lost = state.hand.length;
        expect(ended.state.program).toEqual({
            ...state.program, lostThisCombat: 4 + lost, lostThisRound: 3 + lost,
        });
        expect(ended.events.map(e => e.kind)).not.toContain('vitae-sacrificed');
        expect(ended.events.map(e => e.kind)).not.toContain('equipment-fired');
        const rolled = processBetweenPhases(ended.state).state.program!;
        expect(rolled.lostThisCombat).toBe(4 + lost);
        expect(rolled.lostThisRound).toBe(0);
        expect(rolled.takenLastRound).toBe(2);
    });

    it('is counted by a card that reads VITAE lost this combat', () => {
        const ended = endTurn(start([FULL_TALLY, ...PLAIN])).state;
        const next = inPlay(processBetweenPhases(ended).state);
        const lost = next.program!.lostThisCombat;
        expect(lost).toBe(6);
        const hand = held([FULL_TALLY]);
        const dealt = (state: CombatEncounterState) =>
            state.enemy.health - playCombatCard({ ...state, hand }, { uid: 't0' }, false).state.enemy.health;
        // Its FREE line deals half of it: nothing without the levy's count.
        expect(dealt({ ...next, program: { ...next.program!, lostThisCombat: 0 } })).toBe(0);
        expect(dealt(next)).toBeGreaterThanOrEqual(3);
    });

    it('opens no program ledger in a fight that has none', () => {
        const state = start();
        expect(state.program).toBeUndefined();
        const ended = endTurn(state).state;
        expect('program' in ended).toBe(false);
        expect(ended.player.health).toBe(state.player.health - 6);
    });

    it('is absent with no iron worn', () => {
        const state = inPlay(fight(greyPair().weapon, greyPair().armor));
        const ended = endTurn(state);
        expect('iron' in ended.state).toBe(false);
        expect(ended.state.player).toBe(state.player);
        expect(ended.state.hand).toBe(state.hand);
        expect(ended.events.every(e => e.kind === 'die-banked')).toBe(true);
    });
});
