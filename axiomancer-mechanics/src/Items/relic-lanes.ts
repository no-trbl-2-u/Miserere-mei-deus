import type { Equipment } from './types';
import type { Character } from '../Character/types';
import { CARD_LANES, getCardLane, type CardLane } from '../Cards/card.lanes';
import { relicLibrary } from './relic.library';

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
