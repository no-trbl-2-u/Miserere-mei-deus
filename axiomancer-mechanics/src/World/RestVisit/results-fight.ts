/**
 * A visitor's fight. The answer only records it (`visitors.fight`), so the
 * night can be claimed and saved first; the host then stages it
 * (`openVisitFight`), and `END_COMBAT` settles it (`settleVisitFight`). The
 * record is saved, so the fight and its prize are still owed after the game
 * is closed.
 */

import { ENEMY_REGISTRY, EnemiesByMap, type EnemySlug } from '../../Enemy/enemy.library';
import type { Enemy } from '../../Enemy/types';
import { enemySlugOf } from '../../Game/defeat-ledger';
import { sourceAtTier } from '../encounter-tier';
import { scaleEnemyToLevel } from '../encounter';
import { paidAtMapShare } from '../map-experience';
import type { MapName } from '../map.library';
import { visitorsFor } from './restvisit.content';
import type { VisitResultHandler, VisitResultHandlers } from './restvisit.results';
import { visitRng } from './restvisit.roll';
import type { OpenVisit, VisitChip, VisitHost, VisitResult, VisitResultKind, Visitor } from './restvisit.types';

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

/** Records the fight the answer starts. No `foe` draws a normal foe of the map. */
export const visitFightResult: VisitResultHandler<'fight'> = (state, result, { visit, rng }) => {
    const { map, level } = placeOf(visit.nodeId);
    const pool = EnemiesByMap[map as keyof typeof EnemiesByMap];
    const foe: EnemySlug = result.foe ?? enemySlugOf(pool[Math.floor(rng() * pool.length)]!)!;
    const prize = result.prize !== undefined && rng() < (result.prizeChance ?? 1) ? result.prize : undefined;
    const { answered: _answered, ...night } = visit;
    return {
        status: 'done',
        chips: [{ kind: 'fight', gained: false }],
        state: {
            ...state,
            visitors: {
                ...state.visitors!,
                fight: { foe, level, visit: night, ...(prize ? { prize } : {}) },
            },
        },
    };
};

/** The foe of the owed fight as it is staged, or null when none is owed. */
export function openVisitFight(state: Pick<VisitHost, 'visitors'>): Enemy | null {
    const fight = state.visitors?.fight;
    if (fight === undefined) return null;
    const source = ENEMY_REGISTRY[fight.foe];
    if (source === undefined) return null;
    const { map } = placeOf(fight.visit.nodeId);
    return paidAtMapShare(scaleEnemyToLevel(sourceAtTier(source, 'normal'), fight.level), map);
}

/** Drops the owed fight: withdrawn from, or over. */
export function clearVisitFight<S extends VisitHost>(state: S): S {
    if (state.visitors?.fight === undefined) return state;
    const { fight: _fought, ...visitors } = state.visitors;
    return { ...state, visitors };
}

/**
 * The win: pays the visitor's own prize through the result handlers and drops
 * the owed fight. A prize that cannot happen pays its `second`. A prize asks
 * the player nothing, so one that would is not paid.
 */
export function settleVisitFight<S extends VisitHost>(
    state: S,
    handlers: VisitResultHandlers,
    roster?: readonly Visitor[],
): { state: S; chips: readonly VisitChip[] } {
    const fight = state.visitors?.fight;
    if (fight === undefined) return { state, chips: [] };
    let next = clearVisitFight(state);
    const chips: VisitChip[] = [];
    const visit: OpenVisit = fight.visit;
    const visitor: Visitor = (roster ?? visitorsFor(placeOf(visit.nodeId).map)).find(v => v.id === visit.visitorId)
        ?? { id: visit.visitorId, name: visit.visitorId, kind: 'common', nights: [] };
    const rng = visitRng(`${visit.seed}:prize`);
    let result: VisitResult | undefined = fight.prize;
    while (result !== undefined) {
        const handler = handlers[result.kind] as VisitResultHandler<VisitResultKind> | undefined;
        if (handler === undefined) throw new Error(`rest visit: no handler for "${result.kind}" results.`);
        const step = handler(next, result, { visitor, visit, rng });
        if (step.status === 'done') {
            next = step.state;
            chips.push(...step.chips);
            result = step.then;
        } else {
            result = step.status === 'cannot' ? result.second : undefined;
        }
    }
    return { state: next, chips };
}
