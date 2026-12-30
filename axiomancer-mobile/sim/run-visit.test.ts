/**
 * Whole runs with night visitors (chunk 348.8): the driver answers every visit
 * to its end through the app's store, and no run sticks. It asserts no rate and
 * no clear.
 */

import { BLOOD_PRICE_POLICY, DEFENDER_POLICY, MERCIFUL_POLICY, ELEMENTALIST_POLICY } from '@mechanics';

import { playRun } from './run-driver';
import { tunedPolicy } from './run-options';

jest.mock('@mechanics/World/RestVisit/restvisit.content', () => {
    const wraps = jest.requireActual('./run-wraps') as typeof import('./run-wraps');
    return wraps.wrapVisitContent(jest.requireActual('@mechanics/World/RestVisit/restvisit.content'));
});

const SEEDS = Array.from({ length: 6 }, (_, i) => i + 1);

describe('the run driver at a night visit', () => {
    it.each([BLOOD_PRICE_POLICY, DEFENDER_POLICY, MERCIFUL_POLICY, ELEMENTALIST_POLICY])(
        '$id finishes every run when it sleeps every time',
        (policy) => {
            const tuning = { alwaysSleep: true };
            const visits = SEEDS.flatMap((seed) => playRun({ policy: tunedPolicy(policy, tuning), seed, tuning }).visits);
            expect(visits.length).toBeGreaterThan(0);
        },
        120_000,
    );

    it('meets no one under noVisitors', () => {
        const tuning = { alwaysSleep: true, noVisitors: true };
        for (const seed of SEEDS) {
            const run = playRun({ policy: tunedPolicy(DEFENDER_POLICY, tuning), seed, tuning });
            expect(run.visits).toEqual([]);
        }
    });
});
