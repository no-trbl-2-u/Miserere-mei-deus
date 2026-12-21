import type { Equipment } from './types';
import type { Character } from '../Character/types';
import { CARD_LANES, getCardLane, type CardLane } from '../Cards/card.lanes';
import { relicLibrary } from './relic.library';
import { EQUIPMENT_LANE, equipmentLibrary } from './equipment.library';

export type Wearer = Partial<Pick<Character, 'equipment'>>;

export function relicLaneId(
    item: Pick<Equipment, 'id' | 'laneId'>,
    lanes: readonly CardLane[] = CARD_LANES,
    relics: readonly Equipment[] = relicLibrary,
): string | undefined {
    const named = relics.find(relic => relic.id === item.id)?.laneId ?? item.laneId;
    if (named === undefined) return undefined;
    return getCardLane(named, lanes)?.id;
}

export function wornPieces(player: Wearer): Equipment[] {
    return (player.equipment?.relics ?? []).flatMap(r => (r ? [r] : []));
}

export function wornLaneCounts(
    player: Wearer,
    lanes: readonly CardLane[] = CARD_LANES,
    relics: readonly Equipment[] = relicLibrary,
): Map<string, number> {
    const counts = new Map<string, number>();
    for (const piece of wornPieces(player)) {
        const laneId = relicLaneId(piece, lanes, relics);
        if (laneId !== undefined) counts.set(laneId, (counts.get(laneId) ?? 0) + 1);
    }
    return counts;
}

/** The pieces of one lane's set: three relics, one weapon, one armor. */
export const SET_SIZE = 5;

/** The lane each lane weapon and armor belongs to, by item id. */
export type EquipmentLanes = Readonly<Record<string, string>>;

/** The lane a worn weapon or armor belongs to, when the registry carries it. */
function equipmentLane(
    piece: Pick<Equipment, 'id'> | null | undefined,
    lanes: readonly CardLane[],
    equipment: EquipmentLanes,
): string | undefined {
    const named = piece ? equipment[piece.id] : undefined;
    return named === undefined ? undefined : getCardLane(named, lanes)?.id;
}

/**
 * The pieces worn from each lane's set: its worn relics, plus 1 for a worn
 * weapon and 1 for a worn armor of that lane. Only a lane a worn relic opens
 * is in the map: a weapon or armor never opens a lane by itself.
 *
 * @param player    - The wearer.
 * @param lanes     - The lane registry; defaults to {@link CARD_LANES}.
 * @param relics    - The relic library; defaults to {@link relicLibrary}.
 * @param equipment - Each lane weapon's and armor's lane; defaults to {@link EQUIPMENT_LANE}.
 * @returns Lane id to pieces worn, at most {@link SET_SIZE} each.
 * @example wornSetCounts(wearingABloodRelicAndTheSiphoningBlade).get('blood-price') // 2
 */
export function wornSetCounts(
    player: Wearer,
    lanes: readonly CardLane[] = CARD_LANES,
    relics: readonly Equipment[] = relicLibrary,
    equipment: EquipmentLanes = EQUIPMENT_LANE,
): Map<string, number> {
    const counts = wornLaneCounts(player, lanes, relics);
    for (const piece of [player.equipment?.weapon, player.equipment?.armor]) {
        const laneId = equipmentLane(piece, lanes, equipment);
        if (laneId !== undefined && counts.has(laneId)) counts.set(laneId, (counts.get(laneId) ?? 0) + 1);
    }
    return counts;
}

/** One lane's set as the screens show it. */
export interface SetProgress {
    readonly laneId: string;
    /** The lane's pieces worn: relics, weapon and armor, counted or not. */
    readonly worn: number;
    readonly total: typeof SET_SIZE;
    /** False while no relic of the lane is worn: its weapon and armor then count for nothing. */
    readonly counted: boolean;
}

/**
 * How much of one lane's set the player wears. Read from the gear; nothing is saved.
 *
 * @param player    - The wearer.
 * @param laneId    - The lane.
 * @param lanes     - The lane registry; defaults to {@link CARD_LANES}.
 * @param relics    - The relic library; defaults to {@link relicLibrary}.
 * @param equipment - Each lane weapon's and armor's lane; defaults to {@link EQUIPMENT_LANE}.
 * @example setProgress(wearingOnlyTheSiphoningBlade, 'blood-price') // { laneId: 'blood-price', worn: 1, total: 5, counted: false }
 */
export function setProgress(
    player: Wearer,
    laneId: string,
    lanes: readonly CardLane[] = CARD_LANES,
    relics: readonly Equipment[] = relicLibrary,
    equipment: EquipmentLanes = EQUIPMENT_LANE,
): SetProgress {
    const relicCount = wornLaneCounts(player, lanes, relics).get(laneId) ?? 0;
    const gear = [player.equipment?.weapon, player.equipment?.armor]
        .filter(piece => equipmentLane(piece, lanes, equipment) === laneId).length;
    return { laneId, worn: relicCount + gear, total: SET_SIZE, counted: relicCount > 0 };
}

/**
 * What a roster lacks to make every lane a set of five: a relic with no lane
 * or no signature, and a lane with relics that lacks exactly three relics,
 * one weapon and one armor. Empty when the roster is whole.
 *
 * @param relics    - The relic library.
 * @param pieces    - The weapon and armor library.
 * @param equipment - Each lane weapon's and armor's lane.
 */
export function setRosterGaps(
    relics: readonly Equipment[] = relicLibrary,
    pieces: readonly Equipment[] = equipmentLibrary,
    equipment: EquipmentLanes = EQUIPMENT_LANE,
): string[] {
    const gaps: string[] = [];
    for (const relic of relics) {
        if (!relic.laneId) gaps.push(`${relic.id}: no lane`);
        if (!relic.grantsSignature) gaps.push(`${relic.id}: no signature`);
    }
    const laneIds = [...new Set(relics.flatMap(r => (r.laneId ? [r.laneId] : [])))];
    for (const laneId of laneIds) {
        const relicCount = relics.filter(r => r.laneId === laneId).length;
        if (relicCount !== 3) gaps.push(`${laneId}: ${relicCount} relics, not 3`);
        for (const slot of ['weapon', 'armor'] as const) {
            const n = pieces.filter(p => p.slot === slot && equipment[p.id] === laneId).length;
            if (n !== 1) gaps.push(`${laneId}: ${n} ${slot}, not 1`);
        }
    }
    return gaps;
}
