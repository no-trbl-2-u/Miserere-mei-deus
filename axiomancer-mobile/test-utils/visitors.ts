/** Test-only night visitors: one result per answer, so a case knows what it gets. */

import type { VisitResult, Visitor } from '@mechanics';

const night = (arriving: string, greet: VisitResult): Visitor['nights'][number] => ({
    arriving,
    answers: {
        rest: { id: 'r', line: 'He goes on by.', results: [] },
        attack: { id: 'a', line: 'He runs and drops his purse.', results: [{ kind: 'shillings', amount: 25 }] },
        greet: { id: 'g', line: 'He has an answer for you.', results: [greet] },
    },
});

export const TEST_CAMP_LINE =
    'A hand on the hull, from an older wreck than the town\'s own boat, and then the whole arm, and the rest of him coming after it over the rail while the lamp gutters and nobody else wakes.';
export const TEST_COMMON_LINE = 'A man with a pack on his back stops at your feet.';

export const TEST_VISITORS: readonly Visitor[] = [
    { id: 'test-camp', name: 'The Test Camper', kind: 'camp', nodeId: 'bw-w4', nights: [night(TEST_CAMP_LINE, { kind: 'remove-card', count: 1 })] },
    { id: 'test-common', name: 'The Test Pedlar', kind: 'common', nights: [night(TEST_COMMON_LINE, { kind: 'fight', prize: { kind: 'shillings', amount: 30 } })] },
];
