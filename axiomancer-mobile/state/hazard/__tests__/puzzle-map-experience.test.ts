/** A hazard's crossing pays the experience share of the map the player stands on, not of the puzzle's own region. */

import { describe, expect, it } from '@jest/globals';
import { getHazardPuzzleLayout } from '@mechanics';

import { createAppActions } from '@/state/actions';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

/** The experience a full safe crossing pays a level 1 player on `map`. */
function crossingXp(map: string): number {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const { world } = store.getState();
    store.setState({ world: { ...world, currentMap: { ...world.currentMap, name: map } } } as never);
    const before = store.getState().player.experience;
    createAppActions(store).claimHazardPuzzle(getHazardPuzzleLayout('demo-cliff-easy'), 'safe', 1, 11);
    return store.getState().player.experience - before;
}

describe('claimHazardPuzzle', () => {
    it('pays a quarter on the Breakwater and in full elsewhere', () => {
        expect(crossingXp('breakwater')).toBe(4);
        expect(crossingXp('charcoal-wood')).toBe(15);
    });
});
