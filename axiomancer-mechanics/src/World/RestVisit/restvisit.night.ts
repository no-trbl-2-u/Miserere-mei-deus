/**
 * What CONTINUE RESTING does to the night, before the visitor's own result.
 * This is the seam the spec's table of nights fills: until it does, the night
 * is whole and always leaves room for the visitor's result.
 */

import type { OpenVisit, VisitResult, Visitor } from './restvisit.types';

export interface NightRoll {
    /** The share of the rest's heal the night gives, 0 to 1. */
    healShare: number;
    /** What the night itself does, applied before the visitor's own results. */
    results: readonly VisitResult[];
    /** Whether the night leaves room for the visitor's own result; a camp's half share is the engine's. */
    own: boolean;
}

export type NightRoller = (visit: OpenVisit, visitor: Visitor, rng: () => number) => NightRoll;

export const rollNight: NightRoller = () => ({ healShare: 1, results: [], own: true });
