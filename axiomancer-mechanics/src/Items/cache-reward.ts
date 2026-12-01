import { consumableLibrary } from './consumable.library';
import { EQUIPMENT_DROP_TUNING, rollEquipmentDrop, type EquipmentCarrier } from './equipment-drop';
import type { Item } from './types';

export type CacheLootTier = 'modest' | 'rich';

export interface RollCacheRewardOptions {
    playerLevel: number;
    seed: number;
    tier: CacheLootTier;
    carrier?: EquipmentCarrier;
}

interface TierTuning {
    count: readonly [number, number];
}

export const CACHE_REWARD_TUNING: Readonly<Record<CacheLootTier, TierTuning>> = Object.freeze({
    modest: { count: [1, 2] },
    rich: { count: [2, 3] },
});

function mulberry32(seed: number): () => number {
    let a = seed >>> 0;
    return function next(): number {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const CACHE_EQUIPMENT_STREAM_OFFSET = 0x85ebca6b;

const CACHE_CARD_STREAM_OFFSET = 0x9e3779b9;

export function cacheCardRng(seed: number): () => number {
    return mulberry32((seed ^ CACHE_CARD_STREAM_OFFSET) >>> 0);
}

function rollInt(rng: () => number, min: number, max: number): number {
    if (max <= min) return min;
    return min + Math.floor(rng() * (max - min + 1));
}

export function rollCacheReward(opts: RollCacheRewardOptions): Item[] {
    const rng = mulberry32(opts.seed);
    const pool = consumableLibrary;
    if (pool.length === 0) return [];

    const count = rollInt(rng, ...CACHE_REWARD_TUNING[opts.tier].count);
    const out: Item[] = [];
    for (let i = 0; i < count; i++) {
        const pick = pool[Math.floor(rng() * pool.length)];
        out.push({ ...pick, quantity: 1 });
    }
    if (opts.carrier) {
        const piece = rollEquipmentDrop(
            opts.carrier,
            mulberry32((opts.seed ^ CACHE_EQUIPMENT_STREAM_OFFSET) >>> 0),
            EQUIPMENT_DROP_TUNING.cache,
        );
        if (piece) out.push(piece);
    }
    return out;
}
