/**
 * Hermetic store test - accepting a quest step keeps the run log.
 *
 * Accepting runs the quest log through the engine's settle seam, which logs
 * an errand that completes there (a carry objective met by a key already in the
 * satchel); the store action must write that `runLog` back, as the turn-in does.
 */

import { beforeAll, describe, expect, it } from '@jest/globals';
import { createMapState, type GameState, type Quest } from '@mechanics';
import {
    CASTLE_KEY, LONG_CHAIN_DEF, LONG_MAIN_LINE, LONG_STEP_1, LONG_STEP_2,
    registerLongChainFixture,
} from '@mechanics/Game/fixtures';

import { acceptQuestStepAction } from '@/state/quest/store-actions';
import { EMPTY_QUEST_SLICE, type AppStore } from '@/state/store';
import { createFixtureStore } from '@/test-utils/fixtureStore';

beforeAll(() => { registerLongChainFixture(); });

function gs(store: AppStore): GameState {
    return store.getState() as unknown as GameState;
}

/** An errand already on the log whose carried key was picked up without a sync: the accept settles it. */
const WAITING_ERRAND = {
    name: 'waiting-errand',
    description: 'A step waiting on a key already carried.',
    mapName: LONG_CHAIN_DEF.name,
    objectives: [{ id: 'goal', description: 'Bring the key.', type: 'carry', target: CASTLE_KEY.id, requiredCount: 1, currentCount: 0 }],
    reward: 'quest',
    status: 'active',
    questline: 'other-line',
} as unknown as Quest;

describe('acceptQuestStepAction: the Chronicle line of an errand the accept settles', () => {
    it('writes the errand the settle seam logged', () => {
        const { store } = createFixtureStore({
            id: 'accept-run-log',
            seed: 'accept-run-log',
            world: { continent: 'coastal-continent', map: 'breakwater', node: 'bw-w2' },
        });
        const state = gs(store);
        const lighthouse = { ...createMapState(LONG_CHAIN_DEF), currentNode: 'light' };
        store.setState({
            world: { ...state.world, currentMap: lighthouse },
            quests: { ...state.quests, active: [WAITING_ERRAND], completed: [LONG_STEP_1, LONG_STEP_2] },
            player: { ...state.player, inventory: [...state.player.inventory, CASTLE_KEY] },
            quest: { ...EMPTY_QUEST_SLICE, open: { questline: LONG_MAIN_LINE, node: 3 } },
        } as never);
        const before = gs(store).runLog ?? [];

        expect(acceptQuestStepAction(store)).toBe(true);

        const added = (gs(store).runLog ?? []).slice(before.length);
        expect(added).toEqual([{ kind: 'errand', quest: WAITING_ERRAND.name }]);
    });
});
