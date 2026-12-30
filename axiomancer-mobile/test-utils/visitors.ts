/**
 * Test-only night visitors. The results of most kinds are built by their own
 * phases, so these move shillings and ask to remove a card through handlers
 * the test registers itself.
 */

import type { Visitor, VisitResultHandlers } from '@mechanics';

const night = (arriving: string): Visitor['nights'][number] => ({
    arriving,
    answers: {
        rest: { id: 'r', line: 'He goes on by.', results: [] },
        attack: { id: 'a', line: 'He runs and drops his purse.', results: [{ kind: 'shillings', amount: 25 }] },
        greet: { id: 'g', line: 'He carries something away for you.', results: [{ kind: 'remove-card', count: 1 }] },
    },
});

export const TEST_CAMP_LINE =
    'A hand on the hull, from an older wreck than the town\'s own boat, and then the whole arm, and the rest of him coming after it over the rail while the lamp gutters and nobody else wakes.';
export const TEST_COMMON_LINE = 'A man with a pack on his back stops at your feet.';

export const TEST_VISITORS: readonly Visitor[] = [
    { id: 'test-camp', name: 'The Test Camper', kind: 'camp', nodeId: 'bw-w4', nights: [night(TEST_CAMP_LINE)] },
    { id: 'test-common', name: 'The Test Pedlar', kind: 'common', nights: [night(TEST_COMMON_LINE)] },
];

export const TEST_HANDLERS: VisitResultHandlers = {
    shillings: (state, result) => ({
        status: 'done',
        state: { ...state, player: { ...state.player, currency: state.player.currency + result.amount } },
        chips: [{ kind: 'shillings', gained: true, amount: result.amount }],
    }),
    'remove-card': (state, _result, context) => {
        if (context.pick === undefined) {
            return { status: 'ask', ask: { kind: 'remove-card', cardIds: [...new Set(state.player.combatRewardCards ?? [])] } };
        }
        if (context.pick.cardId === undefined) return { status: 'done', state, chips: [] };
        const deck = state.player.combatRewardCards ?? [];
        const at = deck.indexOf(context.pick.cardId);
        return {
            status: 'done',
            state: { ...state, player: { ...state.player, combatRewardCards: deck.filter((_, i) => i !== at) } },
            chips: [{ kind: 'remove-card', gained: false, cardId: context.pick.cardId }],
        };
    },
};
