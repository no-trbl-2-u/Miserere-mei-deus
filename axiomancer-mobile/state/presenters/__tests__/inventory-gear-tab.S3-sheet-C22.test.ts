/**
 * Hermetic presenter test — the equipment tab's badge (cluster S3-sheet-C22).
 *
 * The tab was once labelled WORN and badged with every piece carried. Worn
 * pieces are now in the slots above and leave the list, so the badge is the
 * carried count and the label names the filter (Gear).
 */

import { describe, expect, it } from '@jest/globals';
import { createCharacter, type Equipment, type Item } from '@mechanics';

import { wornRows } from '@/test-utils/wornRows';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { selectInventoryViewModel } from '@/state/presenters/inventory.engine';

function gear(id: string, name: string, slot: Equipment['slot']): Equipment {
    return {
        id,
        name,
        description: 'Iron, notched.',
        category: 'equipment',
        slot,
    };
}

/** Fresh store carrying exactly `items` — no seeded signet relics. */
function makeStore(items: readonly Item[]) {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const state = store.getState();
    const clean = createCharacter({
        id: state.player.id,
        name: state.player.name,
        level: state.player.level,
        baseStats: state.player.baseStats,
        currency: state.player.currency,
        knownCards: state.player.knownCards,
        inventory: [...items],
        // Five on the body: one weapon, the armor, three trinkets.
        equipment: items.filter((i): i is Equipment => WORN_IDS.includes(i.id)),
    });
    store.setState({ player: { ...state.player, ...clean } });
    return store;
}

/** Eight pieces of equipment; slot capacity (1 weapon, 1 armor, 3 trinkets)
 *  lets five of them be worn (`WORN_IDS`). This is the reviewer's sack. */
const WORN_IDS: readonly string[] = ['blade-a', 'mail-a', 'ring-a', 'ring-b', 'ring-c'];

const EIGHT_PIECES: readonly Item[] = [
    gear('blade-a', 'Long Blade', 'weapon'),
    gear('blade-b', 'Bone Dagger', 'weapon'),
    gear('mail-a', 'Rusted Mail', 'armor'),
    gear('ring-a', 'Iron Ring', 'relic'),
    gear('ring-b', 'Copper Ring', 'relic'),
    gear('ring-c', 'Bone Ring', 'relic'),
    gear('ring-d', 'Glass Ring', 'relic'),
    gear('ring-e', 'Ash Ring', 'relic'),
];

describe('selectInventoryViewModel: the equipment tab badge (S3-sheet-C22)', () => {
    it('does not label a carried-equipment count WORN', () => {
        const vm = selectInventoryViewModel(makeStore(EIGHT_PIECES).getState());
        const tab = vm.tabs.find((t) => t.key === 'equipment')!;

        expect(tab.label).not.toBe('Worn');
        expect(tab.label).toBe('Gear');
    });

    it('badges the carried count: a worn piece is not listed', () => {
        const state = makeStore(EIGHT_PIECES).getState();
        const vm = selectInventoryViewModel(state, { activeTab: 'equipment' });
        const tab = vm.tabs.find((t) => t.key === 'equipment')!;

        expect(tab.count).toBe(3);
        expect(vm.items.map((r) => r.id).sort()).toEqual(['blade-b', 'ring-d', 'ring-e']);
        expect(wornRows(state.player).filter((s) => s.item !== null)).toHaveLength(5);
    });
});
