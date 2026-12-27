/**
 * The set row's filters over the satchel: what it lists, what each button
 * keeps, and how it holds together with a picked place and the other tabs.
 */

import { describe, expect, it } from '@jest/globals';
import {
    CARD_LANES,
    EQUIPMENT_LANE,
    createCharacter,
    equipmentLibrary,
    relicLibrary,
    type Consumable,
    type Equipment,
    type Item,
} from '@mechanics';

import { laneSign } from '@/components/icons/lane-signs';
import { selectInventoryViewModel, type InventoryLocalUi } from '@/state/presenters/inventory.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

const relicOf = (laneId: string): Equipment => relicLibrary.find((r) => r.laneId === laneId)!;
const pieceOf = (laneId: string, slot: Equipment['slot']): Equipment =>
    equipmentLibrary.find((e) => e.slot === slot && EQUIPMENT_LANE[e.id] === laneId)!;
const loneWeapon = equipmentLibrary.find((e) => e.slot === 'weapon' && EQUIPMENT_LANE[e.id] === undefined)!;
const phial: Consumable = { id: 'phial', name: 'Phial', description: '', category: 'consumable', healAmount: 6, quantity: 1 };

const DEFENDER = [relicOf('defender'), pieceOf('defender', 'weapon'), pieceOf('defender', 'armor')];
const BLOOD = [relicOf('blood-price')];

function stateWith(inventory: readonly Item[], worn: readonly Equipment[] = []) {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const player = createCharacter({
        name: 'Pilgrim',
        level: 1,
        baseStats: { heart: 4, body: 4, mind: 4 },
        inventory: [...inventory],
        equipment: [...worn],
    });
    store.setState({ player: { ...store.getState().player, ...player } });
    return store.getState();
}

const state = stateWith([...DEFENDER, ...BLOOD, loneWeapon, phial], [BLOOD[0]]);
const ids = (ui: InventoryLocalUi) => selectInventoryViewModel(state, ui).items.map((i) => i.id).sort();
const sorted = (items: readonly Item[]) => items.map((i) => i.id).sort();

describe('the set row (A6)', () => {
    it('lists All, No set and only the sets a piece is held of, in registry order, each with its sign', () => {
        const { options, selected, dimmed } = selectInventoryViewModel(state).setRow;
        const held = CARD_LANES.filter((l) => l.id === 'blood-price' || l.id === 'defender');
        expect(options.map((o) => o.key)).toEqual(['all', 'none', ...held.map((l) => l.id)]);
        expect(options.map((o) => o.label)).toEqual(['All', 'No set', ...held.map((l) => l.name)]);
        expect(options.slice(2).map((o) => o.sign)).toEqual(held.map((l) => laneSign(l.id)));
        expect(selected).toBe('all');
        expect(dimmed).toBe(false);
    });

    it('filters the gear to exactly each button\'s pieces', () => {
        // The one Blood Price piece is worn, so no list carries it.
        expect(ids({})).toEqual(sorted([...DEFENDER, loneWeapon]));
        expect(ids({ setFilter: 'defender' })).toEqual(sorted(DEFENDER));
        expect(ids({ setFilter: 'blood-price' })).toEqual([]);
        expect(ids({ setFilter: 'none' })).toEqual([loneWeapon.id]);
    });

    it('holds together with a picked place', () => {
        expect(ids({ setFilter: 'defender', selectedRow: 'relic-1' })).toEqual([DEFENDER[0].id]);
        expect(ids({ setFilter: 'none', selectedRow: 'weapon' })).toEqual([loneWeapon.id]);
    });

    it('filters gear only, and dims over anything else', () => {
        const vm = selectInventoryViewModel(state, { activeTab: 'consumable', setFilter: 'defender' });
        expect(vm.setRow.dimmed).toBe(true);
        expect(vm.items.map((i) => i.id)).toEqual(['phial']);
    });

    it('falls back to All when the picked set is no longer held', () => {
        const vm = selectInventoryViewModel(stateWith([loneWeapon]), { setFilter: 'defender' });
        expect(vm.setRow.selected).toBe('all');
        expect(vm.items.map((i) => i.id)).toEqual([loneWeapon.id]);
    });
});
