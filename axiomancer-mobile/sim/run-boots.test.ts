/**
 * Whole runs in each pair (chunk 347.7): the pair stays on from start to end
 * and no run sticks. It asserts no rate and no clear.
 */

import { BOOTS_PAIR_IDS, DEFENDER_POLICY } from '@mechanics';

import { bootsIdOf } from './run-boots';
import { playRun } from './run-driver';
import { tunedPolicy } from './run-options';

const SEEDS = [1, 2, 3, 4];

describe('the run driver in the boots', () => {
    it.each(['own', ...BOOTS_PAIR_IDS])('%s: every run ends in the pair it started in', (boots) => {
        const tuning = { boots };
        for (const seed of SEEDS) {
            let worn = 'own';
            playRun({
                policy: tunedPolicy(DEFENDER_POLICY, tuning),
                seed,
                tuning,
                onStep: (store) => { worn = (store.getState() as { boots?: { worn: string } }).boots?.worn ?? 'own'; },
            });
            expect(worn).toBe(boots);
        }
    }, 120_000);

    it('refuses a pair that does not exist', () => {
        expect(() => bootsIdOf('slippers')).toThrow(/--boots/);
    });
});
