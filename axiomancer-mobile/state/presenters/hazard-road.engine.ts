/**
 * The two counts at the hazard road's foot: a step and "10 of 18", a lamp and
 * "4 of 10", each with what the gold half would change. One goal for both
 * shows one count. And what a confirmed road was short of. Pure: the totals come from the session's own projection.
 */

import type { HazardPuzzleGoal } from '@mechanics';

import { HAZARD_ROAD_SHORT_OF, hazardRoadShort } from './hazard-puzzle.copy';
import { hazardMeterSpokenLabel, hazardRouteMeters, hazardSignedNumber, type HazardMeterVM } from './hazard.engine';

export interface HazardRoadCountVM {
    key: HazardMeterVM['key'];
    /** The pictures beside the number: a step, a lamp, or both for one goal. */
    pictures: readonly ('step' | 'lamp')[];
    value: number;
    /** As printed, with a true minus sign below zero. */
    valueLabel: string;
    need: number;
    needLabel: string;
    /** What the gold half would change, e.g. "+6"; null when it changes nothing. */
    changeLabel: string | null;
    /** The change takes points away. */
    takes: boolean;
    met: boolean;
    debt: boolean;
    spoken: string;
}

const PICTURES: Record<HazardMeterVM['key'], HazardRoadCountVM['pictures']> = {
    force: ['step'],
    escape: ['lamp'],
    passage: ['step', 'lamp'],
};

/** The counts, FORCE first. `gain` is what the gold half would add to each total. */
export function selectHazardRoadCounts(
    goal: HazardPuzzleGoal,
    now: { force: number; escape: number },
    gain: { force: number; escape: number } = { force: 0, escape: 0 },
): HazardRoadCountVM[] {
    const change: Record<HazardMeterVM['key'], number> = { ...gain, passage: gain.force + gain.escape };
    return hazardRouteMeters(typeof goal === 'number' ? 'safe' : 'risk', now, goal).meters.map((meter) => {
        const by = change[meter.key];
        const spoken = hazardMeterSpokenLabel(meter);
        return {
            key: meter.key,
            pictures: PICTURES[meter.key],
            value: meter.value,
            valueLabel: meter.valueLabel,
            need: meter.need,
            needLabel: `of ${meter.need}`,
            changeLabel: by === 0 ? null : by > 0 ? `+${by}` : hazardSignedNumber(by),
            takes: by < 0,
            met: meter.met,
            debt: meter.debt,
            spoken: by === 0 ? spoken : `${spoken}, ${hazardSignedNumber(meter.value + by)} if played`,
        };
    });
}

/** One goal the road fell short of. */
export interface HazardRoadShortVM {
    key: HazardMeterVM['key'];
    pictures: HazardRoadCountVM['pictures'];
    /** How many points were missing, e.g. "6 short". */
    label: string;
    spoken: string;
}

/** What a confirmed road was short of, FORCE first; empty when it was whole. */
export function selectHazardRoadShort(goal: HazardPuzzleGoal, totals: { force: number; escape: number }): HazardRoadShortVM[] {
    return selectHazardRoadCounts(goal, totals)
        .filter((c) => !c.met)
        .map(({ key, pictures, need, value }) => {
            const label = hazardRoadShort(need - value);
            return { key, pictures, label, spoken: `${HAZARD_ROAD_SHORT_OF[key]}: ${label}` };
        });
}
