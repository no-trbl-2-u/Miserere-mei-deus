/**
 * The Lantern Deep's own foes on the board: the Tallyman's pane counts the
 * Pledges you have played this fight from the first turn (0 included) and
 * shows no DEBT, and the Lampwright's pane shows his hot WARD while it stands.
 * Neither has a portrait yet, so neither borrows another foe's face. The
 * Creditor, the Act Boss at the Ruined City, shows his DEBT from the first
 * turn, 0 included, and follows the Pledges you borrow on and repay.
 */

import { describe, expect, it } from '@jest/globals';
import {
    ENEMY_REGISTRY, getThreatSequence, playCombatCard, rollEncounterDice, type CombatEncounterState, type Enemy,
} from '@mechanics';

import { buildCombatViewModel, effectChipA11y } from '../combat-encounter.engine';
import { REAL_DECK_BOSS_FIGHT_FIXTURE, REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';

const DECK = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward'];

/** A live fight with `foe` in the foe's seat. */
function fightWith(foe: Enemy): CombatEncounterState {
    const { combat } = startRealFight(REAL_FIGHT_FIXTURE, { deck: DECK, seed: 3 });
    const s = rollEncounterDice(combat).state;
    return { ...s, enemy: { ...foe, effects: [] }, threatPhases: getThreatSequence(foe), currentPhaseIndex: 0 };
}

const chip = (s: CombatEncounterState, id: string) =>
    buildCombatViewModel(s).enemy.effects.find((e) => e.effectId === id);

describe('the Tallyman pane', () => {
    const tally = ENEMY_REGISTRY.tallyman as Enemy;

    it('counts the Pledges played from the first turn, 0 included, and shows no DEBT', () => {
        const s = fightWith(tally);
        expect(chip(s, 'enemy-counter-pledged')).toMatchObject({
            intensity: 0, glyph: { label: 'Pledged' }, caption: 'no Pledge played yet',
        });
        expect(effectChipA11y(chip(s, 'enemy-counter-pledged')!)).toMatch(/Pledged/);
        expect(chip(s, 'enemy-counter-debt')).toBeUndefined();
    });

    it('follows the Pledges you play, FREE or PAID', () => {
        const s = { ...fightWith(tally), hand: [{ uid: 'p1', cardId: 'pledge' }, { uid: 'p2', cardId: 'pledge' }] };
        const lent = playCombatCard(s, { uid: 'p1' }, false).state;
        expect(chip(lent, 'enemy-counter-pledged')!.intensity).toBe(1);
        const die = lent.dice.find((d) => d.state === 'available' && d.face !== 'miss')!;
        const repaid = playCombatCard(lent, { uid: 'p2' }, true, die.id).state;
        expect(chip(repaid, 'enemy-counter-pledged')).toMatchObject({ intensity: 2, caption: '2 Pledges played this fight' });
    });

    it('has no portrait of its own: the frame engine falls back, never another foe\'s face', () => {
        expect(tally.portraitAsset).toBeUndefined();
        expect(buildCombatViewModel(fightWith(tally)).enemy.name).toBe('The Tallyman');
    });
});

describe('the Lampwright pane', () => {
    const lamp = ENEMY_REGISTRY.lampwright as Enemy;

    it('shows HOT with what each DEAL into the WARD costs, only while the hot WARD stands', () => {
        const s = fightWith(lamp);
        expect(chip(s, 'enemy-counter-hot-ward')).toBeUndefined();
        const hot = {
            ...s,
            enemyWords: { ward: 12, brine: 0, leechTurns: 0, leechPotency: 0 },
            enemyRiders: { ...s.enemyRiders, hotWard: 2 },
        };
        expect(chip(hot, 'enemy-counter-hot-ward')).toMatchObject({
            intensity: 2, glyph: { label: 'Hot' }, caption: 'each DEAL into its WARD costs you 2 VITAE',
        });
        const broken = { ...hot, enemyWords: { ...hot.enemyWords, ward: 0 } };
        expect(chip(broken, 'enemy-counter-hot-ward')).toBeUndefined();
        expect(chip(hot, 'enemy-counter-pledged')).toBeUndefined();
    });

    it('has no portrait of its own', () => {
        expect(lamp.portraitAsset).toBeUndefined();
    });
});

describe('the Creditor pane, at the Ruined City (ld-16)', () => {
    /** The live door fight, as the map stages it. */
    function door(): CombatEncounterState {
        const { combat, enemy } = startRealFight(REAL_DECK_BOSS_FIGHT_FIXTURE, { deck: DECK, seed: 3 });
        expect(enemy.id).toBe('enemy-creditor');
        expect(enemy.actBoss).toBe(true);
        return rollEncounterDice(combat).state;
    }

    it('shows DEBT from the first turn, 0 included, and no Pledged count', () => {
        const s = door();
        expect(chip(s, 'enemy-counter-debt')).toMatchObject({
            intensity: 0, glyph: { label: 'Debt' }, caption: 'nothing borrowed',
        });
        expect(effectChipA11y(chip(s, 'enemy-counter-debt')!)).toMatch(/Debt/);
        expect(chip(s, 'enemy-counter-pledged')).toBeUndefined();
    });

    it('follows the Pledges you borrow on and repay', () => {
        const s = { ...door(), hand: [{ uid: 'p1', cardId: 'pledge' }, { uid: 'p2', cardId: 'pledge' }] };
        const lent = playCombatCard(s, { uid: 'p1' }, false).state;
        expect(chip(lent, 'enemy-counter-debt')).toMatchObject({ intensity: 1, caption: 'its moves grow with it' });
        const die = lent.dice.find((d) => d.state === 'available' && d.face !== 'miss')!;
        const repaid = playCombatCard(lent, { uid: 'p2' }, true, die.id).state;
        expect(chip(repaid, 'enemy-counter-debt')!.intensity).toBe(0);
    });

    it('has no portrait of his own: the frame engine falls back, never another foe\'s face', () => {
        expect((ENEMY_REGISTRY.creditor as Enemy).portraitAsset).toBeUndefined();
        expect(buildCombatViewModel(door()).enemy.name).toBe('The Creditor');
    });
});
