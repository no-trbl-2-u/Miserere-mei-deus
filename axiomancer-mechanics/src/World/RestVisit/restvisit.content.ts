/**
 * Night visitors: the rates, and who comes in each chapter. A chapter with no
 * entry never rolls.
 */

import type { MapName } from '../map.library';
import type { Visitor } from './restvisit.types';
import { VILLAGE_VISITORS } from './restvisit.villages';

export const RESTVISIT_TUNING = Object.freeze({
    /** A rest used once brings its own visitor. */
    campChance: 0.5,
    /** A village's paid rest brings someone. */
    villageChance: 0.35,
    /** Of a village's visits, the share that are its own visitor's while they still come. */
    ownShare: 0.5,
    /** CONTINUE RESTING heals on a visited night. */
    healChance: 0.75,
});

const VISITORS: Partial<Record<MapName, readonly Visitor[]>> = {
    breakwater: VILLAGE_VISITORS,
};

/** The visitors of a map, empty where none are written. */
export function visitorsFor(map: MapName): readonly Visitor[] {
    return VISITORS[map] ?? [];
}
