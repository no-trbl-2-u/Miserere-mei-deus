/**
 * The fight summary carries what picks a foe's final-blow line: the size of the
 * hit that felled it, read off the log, and the tier that size falls in (20 or
 * more brutal, 10 to 19 quiet, under 10 ironic). Only the foe's own VITAE loss
 * counts: a hit on the pilgrim, or a heal, never names the felling hit.
 */

import { describe, expect, it } from 'vitest';

import { buildCombatSummary, fellingDamageOf, finalBlowTier } from '../combat.attribution';
import type { CombatEncounterState, CombatEvent } from '../combat.encounter.types';
import { buildFixtureState } from '../../test-utils/card-fixture';

function won(log: CombatEvent[], over: Partial<CombatEncounterState> = {}): CombatEncounterState {
    return { ...buildFixtureState({ clean: true }), log, finalOutcome: 'victory', ...over };
}

const hit = (amount: number): CombatEvent => ({ kind: 'damage-dealt', cardId: 'grey-strike', target: 'enemy', amount });

describe('the felling hit', () => {
    it('is the size of the last hit that lowered the foe', () => {
        const s = won([hit(30), hit(7)]);
        expect(fellingDamageOf(s)).toBe(7);
        expect(buildCombatSummary(s).fellingDamage).toBe(7);
    });

    it('skips a hit on the pilgrim and a heal on the foe, which lowered no VITAE of the foe', () => {
        const s = won([
            hit(25),
            { kind: 'damage-dealt', cardId: 'foe-claw', target: 'self', amount: 40 },
            { kind: 'damage-dealt', cardId: 'grey-strike', target: 'enemy', amount: -6 },
            { kind: 'enemy-healed', amount: 6 } as CombatEvent,
        ]);
        expect(fellingDamageOf(s)).toBe(25);
    });

    it('reads a status tick, a spike, a riposte, a radiance and a mercy burst as the felling hit too', () => {
        expect(fellingDamageOf(won([hit(30), { kind: 'dot-tick', effectId: 'e', label: 'POISON', amount: 4, target: 'enemy' }]))).toBe(4);
        expect(fellingDamageOf(won([hit(30), { kind: 'spike-struck', spike: 'thorns', amount: 9 }]))).toBe(9);
        expect(fellingDamageOf(won([hit(30), { kind: 'riposte-fired', amount: 12 }]))).toBe(12);
        expect(fellingDamageOf(won([hit(30), { kind: 'radiance-struck', cardId: 'r', healed: 3, amount: 3 }]))).toBe(3);
        expect(fellingDamageOf(won([hit(30), { kind: 'mercy-burst', total: 10, amount: 20, onClock: true }]))).toBe(20);
    });

    it('skips a spike, riposte, radiance, mercy burst or status tick that took nothing off the foe', () => {
        const zero: CombatEvent[] = [
            { kind: 'dot-tick', effectId: 'e', label: 'POISON', amount: 0, target: 'enemy' },
            { kind: 'spike-struck', spike: 'thorns', amount: 0 },
            { kind: 'riposte-fired', amount: 0 },
            { kind: 'radiance-struck', cardId: 'r', healed: 0, amount: 0 },
            { kind: 'mercy-burst', total: 0, amount: 0, onClock: true },
        ];
        for (const ev of zero) {
            expect(fellingDamageOf(won([hit(17), ev]))).toBe(17);
        }
    });

    it('is absent when the log holds no hit on the foe, and on a fight that was not won', () => {
        expect(buildCombatSummary(won([])).fellingDamage).toBeUndefined();
        expect(buildCombatSummary(won([hit(30)], { finalOutcome: 'defeat' })).fellingDamage).toBeUndefined();
    });

    it('ranks 20 or more brutal, 10 to 19 quiet, under 10 ironic', () => {
        expect(finalBlowTier(20)).toBe('brutal');
        expect(finalBlowTier(23)).toBe('brutal');
        expect(finalBlowTier(19)).toBe('quiet');
        expect(finalBlowTier(10)).toBe('quiet');
        expect(finalBlowTier(9)).toBe('ironic');
        expect(finalBlowTier(0)).toBe('ironic');
    });
});
