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

export const SET_SIZE = 5;

export type EquipmentLanes = Readonly<Record<string, string>>;

function equipmentLane(
    piece: Pick<Equipment, 'id'> | null | undefined,
    lanes: readonly CardLane[],
    equipment: EquipmentLanes,
): string | undefined {
    const named = piece ? equipment[piece.id] : undefined;
    return named === undefined ? undefined : getCardLane(named, lanes)?.id;
}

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

export interface SetProgress {
    readonly laneId: string;
    readonly worn: number;
    readonly total: typeof SET_SIZE;
    readonly counted: boolean;
}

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
