/**
 * The round limit: ending round `ROUND_LIMIT` without a winner is a defeat, and
 * no earlier round ends a fight by itself.
 */

import { describe, expect, it } from 'vitest';

import { ROUND_LIMIT, processBetweenPhases } from '../combat.engine';
import { buildFixtureState } from '../../test-utils/card-fixture';

describe('the round limit', () => {
    it('is round 60', () => {
        expect(ROUND_LIMIT).toBe(60);
    });

    it('ending the last round is the defeat; ending the one before it is not', () => {
        const at = (round: number) => {
            const s = { ...buildFixtureState({ clean: true }), round };
            return processBetweenPhases({ ...s, phase: 'between-phases' as const }).state;
        };
        const before = at(ROUND_LIMIT - 1);
        expect(before.finalOutcome).toBeNull();
        expect(before.round).toBe(ROUND_LIMIT);
        expect(at(ROUND_LIMIT).finalOutcome).toBe('defeat');
    });
});
