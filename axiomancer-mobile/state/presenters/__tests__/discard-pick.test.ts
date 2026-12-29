import { describe, expect, it } from '@jest/globals';

import { discardPickVM, type CombatCardVM } from '@/state/presenters/combat-encounter.engine';

const hand = ['played', 'curse', 'barnacle'].map((uid) => ({ uid, name: uid }) as unknown as CombatCardVM);

describe('discardPickVM', () => {
    it('offers every other card, marks what may go and what is chosen, and counts what is left', () => {
        const pick = discardPickVM(hand, 'played', { count: 2, uids: ['barnacle'] }, ['barnacle']);
        expect(pick.playedName).toBe('played');
        expect(pick.title).toBe('DISCARD 1: touch a card');
        expect(pick.cards.map((c) => [c.card.uid, c.pickable, c.picked])).toEqual([['curse', false, false], ['barnacle', true, true]]);
    });
});
