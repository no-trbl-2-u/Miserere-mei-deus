/**
 * A visitor's fight, and VITAE lost in the night. The answer only records the
 * fight (`visitors.fight`), so the night can be claimed and saved first; the
 * host then stages it (`openVisitFight`), and `END_COMBAT` settles it
 * (`restvisit.fight`). The record is saved, so the fight and its prize are
 * still owed after the game is closed.
 */

import { ENEMY_REGISTRY, EnemiesByMap, type EnemySlug } from '../../Enemy/enemy.library';
import type { Enemy } from '../../Enemy/types';
import { enemySlugOf } from '../../Game/defeat-ledger';
import { sourceAtTier } from '../encounter-tier';
import { scaleEnemyToLevel } from '../encounter';
import { paidAtMapShare } from '../map-experience';
import type { MapName } from '../map.library';
import type { VisitResultHandler } from './restvisit.results';
import type { VisitChip, VisitHost } from './restvisit.types';

/** Where each place to sleep is, and the level of the chapter's foes around it. */
export const NIGHT_FIGHT_PLACES: Readonly<Record<string, { map: MapName; level: number }>> = Object.freeze({
    'bw-w4': { map: 'breakwater', level: 2 },
    'bw-h5': { map: 'breakwater', level: 3 },
    'bw-l3': { map: 'breakwater', level: 6 },
    'bw-t4': { map: 'breakwater', level: 5 },
    'bw-m5': { map: 'breakwater', level: 2 },
});

function placeOf(nodeId: string): { map: MapName; level: number } {
    const place = NIGHT_FIGHT_PLACES[nodeId];
    if (place === undefined) throw new Error(`rest visit: no fight level for the place "${nodeId}".`);
    return place;
}

/** `player` with a percent of their maximum VITAE gone, never the last point. */
function hurt<P extends VisitHost['player']>(player: P, percent: number): { player: P; chips: VisitChip[] } {
    const lost = Math.min(Math.round(player.maxHealth * (percent / 100)), player.health - 1);
    if (lost <= 0) return { player, chips: [] };
    return {
        player: { ...player, health: player.health - lost },
        chips: [{ kind: 'lose-vitae', gained: false, amount: lost }],
    };
}

export const visitLoseVitaeResult: VisitResultHandler<'lose-vitae'> = (state, result) => {
    const { player, chips } = hurt(state.player, result.percent);
    if (chips.length === 0) return { status: 'cannot' };
    return { status: 'done', state: { ...state, player }, chips };
};

/** Records the fight the answer starts. No `foe` draws a normal foe of the map. */
export const visitFightResult: VisitResultHandler<'fight'> = (state, result, { visit, rng }) => {
    const { map, level } = placeOf(visit.nodeId);
    const pool = EnemiesByMap[map as keyof typeof EnemiesByMap];
    const foe: EnemySlug = result.foe ?? enemySlugOf(pool[Math.floor(rng() * pool.length)]!)!;
    const prize = result.prize !== undefined && rng() < (result.prizeChance ?? 1) ? result.prize : undefined;
    const { answered, ...night } = visit;
    const started = hurt(state.player, result.hurtPercent ?? 0);
    return {
        status: 'done',
        chips: [{ kind: 'fight', gained: false }, ...started.chips],
        state: {
            ...state,
            player: started.player,
            visitors: {
                ...state.visitors!,
                fight: {
                    foe, level, visit: night,
                    answer: answered!.answer, outcomeId: answered!.outcomeId,
                    ...(prize ? { prize } : {}),
                },
            },
        },
    };
};

/** The foe of the owed fight as it is staged, or null when none is owed or it cannot be. */
export function openVisitFight(state: Pick<VisitHost, 'visitors'>): Enemy | null {
    const fight = state.visitors?.fight;
    if (fight === undefined) return null;
    const source = ENEMY_REGISTRY[fight.foe];
    const place = NIGHT_FIGHT_PLACES[fight.visit.nodeId];
    if (source === undefined || place === undefined) return null;
    return paidAtMapShare(scaleEnemyToLevel(sourceAtTier(source, 'normal'), fight.level), place.map);
}

/** Drops the owed fight: withdrawn from, or over. */
export function clearVisitFight<S extends VisitHost>(state: S): S {
    if (state.visitors?.fight === undefined) return state;
    const { fight: _fought, ...visitors } = state.visitors;
    return { ...state, visitors };
}
