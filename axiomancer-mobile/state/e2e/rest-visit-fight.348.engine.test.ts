/**
 * Hermetic E2E — a fight that starts from a rest, on the app's store (348.4).
 * A visited night is claimed with no second heal and closes its visit; the
 * owed fight is then staged, and a WITHDRAW leaves the player on the node.
 */

import { describe, expect, it } from '@jest/globals';
import type { GameState, VisitorState } from '@mechanics';

import { createAppActions } from '@/state/actions';
import { beginRestAction, chooseRestChoiceOfferAction, claimRestChoiceOutcomeAction } from '@/state/rest/store-actions';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

/** An answered visit that started a fight, on the rest at `bw-w4`. */
const VISITED: VisitorState = {
    met: [], nights: 1, villageNights: {}, boots: [],
    open: {
        visitorId: 'gone', nodeId: 'bw-w4', night: 0, seed: 1, healAmount: 20, price: 0,
        answered: { answer: 'attack', outcomeId: 'fight', healed: 0, chips: [], waiting: [] },
    },
    fight: {
        foe: 'quay-crab', level: 2,
        answer: 'attack', outcomeId: 'fight',
        visit: { visitorId: 'gone', nodeId: 'bw-w4', night: 0, seed: 1, healAmount: 20, price: 0 },
    },
};

function visitedStore() {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const actions = createAppActions(store);
    const { player } = store.getState();
    actions.moveTo('bw-w2');
    store.setState({ player: { ...player, health: 5 }, dying: true, visitors: VISITED } as never);
    return { store, actions };
}

const game = (store: ReturnType<typeof createAppStore>) => store.getState() as unknown as GameState;

describe('a fight from a rest', () => {
    it('is not staged while the visit is open', () => {
        const { store, actions } = visitedStore();
        expect(actions.beginVisitFight()).toBeNull();
        expect(store.getState().currentEncounter).toBeUndefined();
    });

    it('claims the night with no heal, then stages the fight', () => {
        const { store, actions } = visitedStore();
        beginRestAction(store, { seed: 7, shelter: 'camp' });
        chooseRestChoiceOfferAction(store, 'rest');
        const claim = claimRestChoiceOutcomeAction(store);

        expect(claim).toMatchObject({ applied: true, healed: 0 });
        expect(store.getState().player.health).toBe(5);
        expect(game(store).dying).toBe(true);
        expect(game(store).visitors?.open).toBeUndefined();

        expect(actions.beginVisitFight()?.id).toBe(store.getState().currentEncounter?.enemies[0]?.id);
        expect(store.getState().currentEncounter).toBeDefined();
    });

    it('a withdraw sends the player nowhere', () => {
        const { store, actions } = visitedStore();
        beginRestAction(store, { seed: 7, shelter: 'camp' });
        chooseRestChoiceOfferAction(store, 'rest');
        claimRestChoiceOutcomeAction(store);
        actions.beginVisitFight();
        const node = game(store).world.currentMap.currentNode;

        actions.fleeEncounter();
        actions.endCombat('flee');

        expect(game(store).world.currentMap.currentNode).toBe(node);
        expect(game(store).visitors?.fight).toBeUndefined();
    });
});
