import type { Character } from '../Character/types';
import { deepClone } from '../Utils';
import { equipmentLibrary, EQUIPMENT_LANE } from './equipment.library';
import type { Equipment } from './types';

export const EQUIPMENT_DROP_TUNING = Object.freeze({
    elite: 0.25,
    cache: 0.33,
    shopCount: 2,
    shopPrice: 40,
});

export type EquipmentCarrier = Partial<Pick<Character, 'inventory' | 'equipment'>>;

export function carriedPieceIds(carrier: EquipmentCarrier): Set<string> {
    const ids = new Set<string>((carrier.inventory ?? []).map(item => item.id));
    const worn = carrier.equipment;
    if (worn?.weapon) ids.add(worn.weapon.id);
    if (worn?.armor) ids.add(worn.armor.id);
    for (const relic of worn?.relics ?? []) if (relic) ids.add(relic.id);
    return ids;
}

export function equipmentDropPool(
    carrier: EquipmentCarrier,
    pieces: readonly Equipment[] = equipmentLibrary,
): Equipment[] {
    const carried = carriedPieceIds(carrier);
    return pieces.filter(piece => EQUIPMENT_LANE[piece.id] !== undefined && !carried.has(piece.id));
}

export function rollEquipmentDrop(
    carrier: EquipmentCarrier,
    rng: () => number,
    chance: number,
    pieces: readonly Equipment[] = equipmentLibrary,
): Equipment | null {
    const pool = equipmentDropPool(carrier, pieces);
    if (pool.length === 0) return null;
    if (rng() >= chance) return null;
    const pick = pool[Math.min(Math.floor(rng() * pool.length), pool.length - 1)]!;
    return deepClone(pick);
}
