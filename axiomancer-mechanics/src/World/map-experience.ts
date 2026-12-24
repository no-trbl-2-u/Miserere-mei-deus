/**
 * What a map pays of the shared experience tables.
 *
 * Fights pay `level × DEFAULT_XP_BY_DIFFICULTY` and hazards pay
 * `HAZARD_PUZZLE_REWARDS.xpPerLevel × player level` on every map. A map with a
 * row here pays that share of them, so one chapter can be slowed without
 * moving a table the others read. A map with no row, and a kind its row does
 * not name, pays in full.
 */

import type { Enemy, EnemyDifficulty } from '../Enemy/types';
import type { MapName } from './map.library';

export interface MapExperienceShare {
    /** The share a won fight pays, by the foe's staged difficulty. */
    fights: Readonly<Partial<Record<EnemyDifficulty, number>>>;
    /** The share a hazard's crossing pays. */
    hazards: number;
}

/**
 * The Breakwater's shares are set so a full run meets the Saint Beneath at
 * level 8 to 10. The Saint himself is not named: his win pays in full.
 */
export const MAP_EXPERIENCE_SHARES: Readonly<Partial<Record<MapName, MapExperienceShare>>> = Object.freeze({
    breakwater: Object.freeze({
        fights: Object.freeze({ normal: 0.45, elite: 0.45 }),
        hazards: 0.25,
    }),
});

function shareOf(map: MapName | undefined): MapExperienceShare | undefined {
    return map === undefined ? undefined : MAP_EXPERIENCE_SHARES[map];
}

/** The foe as `map` pays it: its `xpReward` at the map's share for its staged difficulty. */
export function paidAtMapShare(enemy: Enemy, map: MapName): Enemy {
    const share = shareOf(map)?.fights[enemy.difficulty ?? 'normal'];
    if (share === undefined || enemy.xpReward === undefined) return enemy;
    return { ...enemy, xpReward: Math.round(enemy.xpReward * share) };
}

/** The share of its experience a hazard pays on `map`. */
export function hazardExperienceShare(map: MapName | undefined): number {
    return shareOf(map)?.hazards ?? 1;
}
