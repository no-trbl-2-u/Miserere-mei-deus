/**
 * The Act Boss on the board: a foe that keeps DEBT shows it on
 * its side from the first turn, 0 included, and the number follows the
 * Pledges you play. The Pledge it puts in your hand renders as a card with
 * its FREE line. A fixture foe carries the DEBT riders; no live foe moves.
 */

import { describe, expect, it } from '@jest/globals';
import {
    getThreatSequence, playCombatCard, rollEncounterDice, type CombatEncounterState, type Enemy,
} from '@mechanics';

import { buildCombatViewModel, effectChipA11y } from '../combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';

const DECK = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward'];

const FIXTURE: Enemy = {
    id: 'enemy-qa-act-boss', name: 'QA Act Boss', description: 'fixture', level: 2,
    health: 420, maxHealth: 420, baseStats: { heart: 5, body: 5, mind: 5 },
    mapName: 'lantern-deep', logic: 'boss', difficulty: 'boss', actBoss: true, effects: [],
    phases: [{
        moves: [
            { name: 'Advance', kind: 'status', text: 'A Pledge into your hand.', rider: { kind: 'pledge-advance', pledges: 1 } },
            { name: 'Audit', kind: 'attack', text: '8, +2 per DEBT.', damage: 8, rider: { kind: 'debt-hit', damage: 2 } },
        ],
    }],
};

/** A live fight with the fixture in the foe's seat. */
function debtFight(): CombatEncounterState {
    const { combat } = startRealFight(REAL_FIGHT_FIXTURE, { deck: DECK, seed: 3 });
    const s = rollEncounterDice(combat).state;
    return { ...s, enemy: FIXTURE, threatPhases: getThreatSequence(FIXTURE), currentPhaseIndex: 0 };
}

const debtChip = (s: CombatEncounterState) =>
    buildCombatViewModel(s).enemy.effects.find((e) => e.effectId === 'enemy-counter-debt');

describe('the Act Boss pane', () => {
    it('shows DEBT 0 from the first turn, before anything is borrowed', () => {
        const chip = debtChip(debtFight())!;
        expect(chip).toMatchObject({ intensity: 0, glyph: { label: 'Debt' }, caption: 'nothing borrowed' });
        expect(effectChipA11y(chip)).toMatch(/Debt/);
    });

    it('follows the Pledges: FREE raises it, PAID lowers it', () => {
        const s = { ...debtFight(), hand: [{ uid: 'p1', cardId: 'pledge' }, { uid: 'p2', cardId: 'pledge' }] };
        const lent = playCombatCard(s, { uid: 'p1' }, false).state;
        expect(debtChip(lent)!.intensity).toBe(1);
        const die = lent.dice.find((d) => d.state === 'available' && d.face !== 'miss')!;
        const repaid = playCombatCard(lent, { uid: 'p2' }, true, die.id).state;
        expect(debtChip(repaid)!.intensity).toBe(0);
    });

    it('a foe with no DEBT rider shows no DEBT', () => {
        const { combat } = startRealFight(REAL_FIGHT_FIXTURE, { deck: DECK, seed: 3 });
        expect(debtChip(rollEncounterDice(combat).state)).toBeUndefined();
    });

    it('renders the Pledge in hand as a card with its FREE line', () => {
        const vm = buildCombatViewModel({ ...debtFight(), hand: [{ uid: 'p1', cardId: 'pledge' }] });
        const card = vm.hand.find((c) => c.uid === 'p1')!;
        expect(card.name).toBe('Pledge');
        expect(card.topActionText).toMatch(/Guard 6/);
        expect(card.topActionText).toMatch(/Deal 6/);
    });
});
