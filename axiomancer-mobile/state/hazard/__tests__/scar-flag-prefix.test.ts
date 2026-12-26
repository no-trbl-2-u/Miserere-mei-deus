/**
 * The hazard puzzle's engine claim, the live hazard claim and a night's mend
 * read one flag prefix, so a puzzle scar mends at the next rest like any other.
 */

import { describe, expect, it } from '@jest/globals';

import { bankedScarMagnitude, HAZARD_SCAR_FLAG_PREFIX, mendHazardScar } from '@mechanics';

describe('hazard scar flag', () => {
    it('keeps the prefix a save already carries', () => {
        expect(HAZARD_SCAR_FLAG_PREFIX).toBe('hazard-scar:');
    });

    it('a scar counts toward what a rest mends', () => {
        expect(bankedScarMagnitude([`${HAZARD_SCAR_FLAG_PREFIX}5`])).toBe(5);
        expect(mendHazardScar(95, ['night-keepsake:kept', 'hazard-scar:5']))
            .toEqual({ maxHealth: 100, flags: ['night-keepsake:kept'], mended: 5 });
    });
});
