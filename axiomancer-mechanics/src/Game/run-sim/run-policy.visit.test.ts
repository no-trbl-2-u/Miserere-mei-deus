/**
 * How each bot meets a night visitor: its answer, and what it takes when the
 * visit asks. Card ids come from the lane registry, never typed.
 */

import { describe, expect, it } from 'vitest';

import { getCardLane, GREY_LANE } from '../../Cards/card.lanes';
import {
    BLOOD_PRICE_POLICY,
    DEFENDER_POLICY,
    ELEMENTALIST_POLICY,
    MERCIFUL_POLICY,
} from './run-policy.archetypes';
import { RUN_POLICIES } from './run-policy.registry';
import type { RunVisitContext, RunVisitPickContext } from './run-policy.types';
import { VISIT_ANSWERS } from './run-policy.visit';

const night = (roll = 0): RunVisitContext => ({ health: 10, maxHealth: 100, currency: 30, rng: () => roll });
const ask = (over: Partial<RunVisitPickContext>): RunVisitPickContext => ({ kind: 'free-card', currency: 30, deck: [], ...over });
const own = getCardLane('defender')!.cardIds[0]!;
const grey = GREY_LANE.cardIds[0]!;

describe('the bots at a night visit', () => {
    it('each archetype answers its own way', () => {
        expect(BLOOD_PRICE_POLICY.answerVisit(night())).toBe('attack');
        expect(DEFENDER_POLICY.answerVisit(night())).toBe('rest');
        expect(MERCIFUL_POLICY.answerVisit(night())).toBe('greet');
        const rolled = [0, 0.5, 0.99].map(r => ELEMENTALIST_POLICY.answerVisit(night(r)));
        expect(rolled).toEqual([...VISIT_ANSWERS]);
    });

    it('takes its lane card of those offered, and removes the grey one', () => {
        expect(DEFENDER_POLICY.pickInVisit(ask({ cardIds: [grey, own] }))).toEqual({ cardId: own });
        const deck = Array.from({ length: 20 }, () => grey);
        expect(DEFENDER_POLICY.pickInVisit(ask({ kind: 'remove-card', cardIds: [own, grey], deck }))).toEqual({ cardId: grey });
        expect(DEFENDER_POLICY.pickInVisit(ask({ kind: 'remove-card', cardIds: [own], deck }))).toEqual({ skip: true });
    });

    it('every policy buys what it can pay for, declines what it cannot, and hones a die on offer', () => {
        for (const policy of Object.values(RUN_POLICIES)) {
            expect(policy.pickInVisit(ask({ kind: 'flask', price: 3 }))).toEqual({ buy: true });
            expect(policy.pickInVisit(ask({ kind: 'boots', price: 99 }))).toEqual({ skip: true });
            const picked = policy.pickInVisit(ask({ kind: 'hone-die', dice: ['heart', 'body'] }));
            expect(['heart', 'body']).toContain(picked.die);
        }
    });
});
