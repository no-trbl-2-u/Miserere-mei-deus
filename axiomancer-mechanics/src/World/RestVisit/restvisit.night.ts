/**
 * What CONTINUE RESTING does to the night, before the visitor's own result:
 * one of seven nights. A camp visitor's own result comes half the time, the
 * others' always; on a night that leaves the boots by your feet no one comes
 * at you.
 */

import { RESTVISIT_TUNING } from './restvisit.content';
import type { OpenVisit, VisitResult, Visitor } from './restvisit.types';

export interface NightRoll {
    /** The share of the rest's heal the night gives, 0 to 1. */
    healShare: number;
    /** What the night itself does, applied before the visitor's own results. */
    results: readonly VisitResult[];
    /** Whether the visitor's own result comes. */
    own: boolean;
}

export type NightRoller = (visit: OpenVisit, visitor: Visitor, rng: () => number) => NightRoll;

const T = RESTVISIT_TUNING;
const FLASK: VisitResult = { kind: 'flask', count: 1 };

const NIGHTS: Readonly<Record<keyof typeof T.nights, Omit<NightRoll, 'own'>>> = {
    attacked: { healShare: 0, results: [{ kind: 'fight', hurtPercent: T.attackedHurtPercent }] },
    hurt: { healShare: 0, results: [{ kind: 'lose-vitae', percent: T.hurtPercent }] },
    sleepless: { healShare: 0, results: [] },
    half: { healShare: 0.5, results: [] },
    halfAndFlask: { healShare: 0.5, results: [FLASK] },
    whole: { healShare: 1, results: [] },
    wholeAndFlask: { healShare: 1, results: [FLASK] },
};

function leavesBoots(visit: OpenVisit, visitor: Visitor): boolean {
    const answer = visitor.nights[visit.night]?.answers.rest;
    if (answer === undefined) return false;
    return ('results' in answer ? [answer] : answer)
        .some(outcome => outcome.results.some(r => r.kind === 'boots' && r.how === 'given'));
}

export const rollNight: NightRoller = (visit, visitor, rng) => {
    const kinds = (Object.keys(T.nights) as (keyof typeof T.nights)[])
        .filter(kind => kind !== 'attacked' || !leavesBoots(visit, visitor));
    let roll = rng() * kinds.reduce((sum, kind) => sum + T.nights[kind], 0);
    const night = kinds.find(kind => (roll -= T.nights[kind]) < 0) ?? kinds[kinds.length - 1]!;
    const own = visitor.kind !== 'camp' || rng() < T.campOwnChance;
    return { ...NIGHTS[night], own };
};
