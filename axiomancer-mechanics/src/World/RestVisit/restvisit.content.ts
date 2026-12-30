/**
 * Night visitors: the rates, and who comes in each chapter. A chapter with no
 * entry never rolls.
 */

import type { MapName } from '../map.library';
import type { Visitor } from './restvisit.types';

export const RESTVISIT_TUNING = Object.freeze({
    /** A rest used once brings its own visitor. */
    campChance: 0.5,
    /** A village's paid rest brings someone. */
    villageChance: 0.35,
    /** Of a village's visits, the share that are its own visitor's while they still come. */
    ownShare: 0.5,
    /** After CONTINUE RESTING, a camp visitor's own result comes this often. */
    campRestShare: 0.5,
});

const VISITORS: Partial<Record<MapName, readonly Visitor[]>> = {};

/** The visitors of a map, empty where none are written. */
export function visitorsFor(map: MapName): readonly Visitor[] {
    return VISITORS[map] ?? [];
}
