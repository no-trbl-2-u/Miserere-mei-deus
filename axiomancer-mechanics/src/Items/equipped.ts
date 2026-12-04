import { isEquipment, SLOT_CAPACITY } from './types';
import type { Equipment, EquipmentSlot, Item } from './types';

export function wornPerSlot(
    inventory: readonly Item[],
): Map<EquipmentSlot, Equipment[]> {
    const out = new Map<EquipmentSlot, Equipment[]>();
    for (const item of inventory) {
        if (!isEquipment(item)) continue;
        const list = out.get(item.slot);
        if (list === undefined) {
            out.set(item.slot, [item]);
            continue;
        }
        if (list.length >= SLOT_CAPACITY[item.slot]) continue;
        list.push(item);
    }
    return out;
}

export function isEquippedFirstOfSlot(
    inventory: readonly Item[],
    target: Equipment,
): boolean {
    const worn = wornPerSlot(inventory).get(target.slot);
    return worn !== undefined && worn.some(w => w.id === target.id);
}

export function findEquippedInSlot(
    inventory: readonly Item[],
    target: Equipment,
): Equipment | null {
    const worn = wornPerSlot(inventory).get(target.slot) ?? [];
    if (worn.some(w => w.id === target.id)) return null;
    if (worn.length < SLOT_CAPACITY[target.slot]) return null;
    return worn[worn.length - 1];
}
