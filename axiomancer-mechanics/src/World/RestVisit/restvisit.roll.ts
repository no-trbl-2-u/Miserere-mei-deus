/**
 * Who comes, and when. The roll is seeded by the run, the place and the count
 * of nights, so closing the game before it does not roll again.
 */

import type { RestChoiceOfferId } from '../RestChoice/restchoice.types';
import { isWearingBoots } from '../boots';
import { seedInputToUint32 } from '../seed';
import { RESTVISIT_TUNING } from './restvisit.content';
import type { OpenVisit, VisitHost, VisitPlace, Visitor, VisitorState } from './restvisit.types';

const T = RESTVISIT_TUNING;

/** The record of a run no night has been counted in. */
export const FRESH_VISITOR_STATE: VisitorState = Object.freeze({
    met: Object.freeze([]) as readonly string[],
    nights: 0,
    villageNights: Object.freeze({}),
    boots: Object.freeze([]) as readonly string[],
});

/** mulberry32, the small deterministic generator the minigames use. */
export function visitRng(seed: number | string): () => number {
    let a = seedInputToUint32(seed);
    return function next(): number {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export interface RestNight {
    nodeId: string;
    place: VisitPlace;
    /** At a camp, what the player chose; an upgrade is not slept and brings no one. */
    choice?: RestChoiceOfferId;
    /** The chapter's visitors (`visitorsFor`). */
    roster: readonly Visitor[];
    /** What a heal tonight gives, and what it costs (0 at a camp). */
    healAmount: number;
    price: number;
    /** Nothing comes tonight. The Quiet Boots need no flag: the roll reads them. */
    quiet?: boolean;
}

/** The village's own visitor, while they still come. */
function ownVisitor(roster: readonly Visitor[], nodeId: string, seen: VisitorState): Visitor | undefined {
    return roster.find(v => v.kind === 'village' && v.nodeId === nodeId
        && !seen.boots.includes(v.id) && (seen.villageNights[v.id] ?? 0) < v.nights.length);
}

/** The order this run plays a village visitor's nights in, so no visit tells which one it is. */
function nightOrder(runId: string, visitor: Visitor): number[] {
    const rng = visitRng(`night-order:${runId}:${visitor.id}`);
    const order = visitor.nights.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [order[i], order[j]] = [order[j]!, order[i]!];
    }
    return order;
}

function pickVisitor(night: RestNight, seen: VisitorState, rng: () => number): Visitor | undefined {
    if (night.place === 'camp') {
        const camp = night.roster.find(v => v.kind === 'camp' && v.nodeId === night.nodeId && !seen.met.includes(v.id));
        return camp !== undefined && rng() < T.campChance ? camp : undefined;
    }
    if (rng() >= T.villageChance) return undefined;
    const own = ownVisitor(night.roster, night.nodeId, seen);
    if (own !== undefined && rng() < T.ownShare) return own;
    const commons = night.roster.filter(v => v.kind === 'common' && v.id !== seen.lastCommon);
    return commons[Math.floor(rng() * commons.length)];
}

/**
 * Sleeps a night: counts it and rolls who comes. With a visitor, the night's
 * heal and price wait for the answer; without one the host settles the night
 * as it always has. A visit already open is returned as it is.
 *
 * Call it for a camp's heal or a village's paid rest.
 */
export function rollRestVisit<S extends VisitHost>(host: S, night: RestNight): { state: S; visit: OpenVisit | null } {
    const seen = host.visitors ?? FRESH_VISITOR_STATE;
    if (seen.open !== undefined) return { state: host, visit: seen.open };
    const quiet = night.quiet === true || isWearingBoots(host, 'quiet');
    if (night.choice === 'upgrade' || quiet || night.roster.length === 0) return { state: host, visit: null };

    const seed = seedInputToUint32(`rest-visit:${host.runId}:${night.nodeId}:${seen.nights}`);
    const rng = visitRng(seed);
    const counted: VisitorState = { ...seen, nights: seen.nights + 1 };
    const visitor = pickVisitor(night, seen, rng);
    if (visitor === undefined) return { state: { ...host, visitors: counted }, visit: null };

    const had = visitor.kind === 'village' ? seen.villageNights[visitor.id] ?? 0 : 0;
    const visit: OpenVisit = {
        visitorId: visitor.id,
        nodeId: night.nodeId,
        night: visitor.kind === 'village' ? nightOrder(host.runId, visitor)[had]! : 0,
        seed,
        healAmount: night.healAmount,
        price: night.price,
    };
    const visitors: VisitorState = {
        ...counted,
        ...(visitor.kind === 'camp' ? { met: [...seen.met, visitor.id] } : {}),
        ...(visitor.kind === 'village' ? { villageNights: { ...seen.villageNights, [visitor.id]: had + 1 } } : {}),
        ...(visitor.kind === 'common' ? { lastCommon: visitor.id } : {}),
        open: visit,
    };
    return { state: { ...host, visitors }, visit };
}
