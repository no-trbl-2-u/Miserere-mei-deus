/** A visit that hands over boots names what goes on, what comes off, and the sale. */

import { describe, expect, it, jest } from '@jest/globals';
import { BOOTS_FINDINGS } from '@mechanics';

import { selectVisitVM, visitChipLine } from '@/state/presenters/visit.engine';
import { settledBreakwater } from '@/test-utils/settledBreakwater';

// The test setup empties the roster; these need the real visitors.
jest.mock('../../../axiomancer-mechanics/src/World/RestVisit/restvisit.content', () =>
    jest.requireActual('../../../axiomancer-mechanics/src/World/RestVisit/restvisit.content'));

const night = (answered: object) => ({
    world: settledBreakwater('bw-t4'),
    player: { currency: 100, knownCards: [], combatRewardCards: [] },
    visitors: {
        met: [], nights: 1, villageNights: { stakeholder: 1 }, boots: [],
        open: { visitorId: 'stakeholder', nodeId: 'bw-t4', night: 0, seed: 1, healAmount: 1, price: 6, answered },
    },
});

describe('boots changing hands on a night visit', () => {
    it('names both pairs and shows the finding of the pair gained', () => {
        const vm = selectVisitVM(night({
            answer: 'greet', outcomeId: 'first-greet', healed: 0, waiting: [],
            chips: [
                { kind: 'boots', gained: true, itemId: 'gambler' },
                { kind: 'boots', gained: false, itemId: 'own' },
            ],
        }) as never)!;
        expect(vm.answered!.chips).toEqual(["Gained Gambler's Boots", 'Left your own boots behind']);
        expect(vm.answered!.finding).toBe(BOOTS_FINDINGS.gambler);
    });

    it('names a numbered pair left behind, and the pair on sale', () => {
        expect(visitChipLine({ kind: 'boots', gained: false, itemId: 'sea' })).toBe('Left Sea Boots behind');
        const vm = selectVisitVM(night({
            answer: 'greet', outcomeId: 'first-greet', healed: 0, chips: [],
            waiting: [{ kind: 'boots', how: 'sale', price: 25 }],
            ask: { kind: 'boots', itemId: 'gambler', price: 25 },
        }) as never)!;
        expect(vm.ask).toEqual({ kind: 'sale', name: "Gambler's Boots", price: 25 });
        expect(vm.answered!.finding).toBeNull();
    });
});
