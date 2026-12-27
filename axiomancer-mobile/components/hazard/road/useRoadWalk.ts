/**
 * The walk after a hazard is confirmed: he goes as far as the road was built,
 * stands there long enough for its sign to be read, and only then is the
 * result shown. The caller has claimed the result already, so nothing here can
 * lose it.
 *
 * Inputs: `result`, the resolved round, or null while it is played.
 * Outputs: `walk`, for `HazardRoad`, null while the round is played; `done`,
 * true once the result may show; `skip`, for a touch. A round already over
 * when this mounts starts done. With reduced motion he does not walk, but
 * stands at the end of it for the same sign.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';

import type { HazardPuzzleResult } from '@mechanics';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { selectHazardRoadShort, type HazardRoadShortVM } from '@/state/presenters/hazard-road.engine';

import { roadStop } from './road.geometry';

/** The whole road, his feet to the light. */
export const ROAD_WALK_MS = 2400;
/** How long he stands before the result. */
export const ROAD_STAND_MS = 900;

export interface RoadWalk {
    /** How far he goes, 0 to 1. */
    walked: number;
    ms: number;
    /** The sign over him once he has stopped; null while he walks, on a road that was whole, and once the result says it. */
    short: readonly HazardRoadShortVM[] | null;
}

type Stage = 'playing' | 'walking' | 'standing' | 'done';

export function useRoadWalk(result: HazardPuzzleResult | null): { walk: RoadWalk | null; done: boolean; skip: () => void } {
    const reduced = useReducedMotion();
    const [stage, setStage] = useState<Stage>(result === null ? 'playing' : 'done');
    const over = result !== null;
    const walked = result === null ? 0 : roadStop(result.goal, result);
    const ms = reduced ? 0 : ROAD_WALK_MS * walked;

    useEffect(() => {
        if (!over) setStage('playing');
        else setStage((at) => (at === 'playing' ? 'walking' : at));
    }, [over]);

    useEffect(() => {
        if (stage !== 'walking' && stage !== 'standing') return undefined;
        const timer = setTimeout(
            () => setStage(stage === 'walking' ? 'standing' : 'done'),
            stage === 'walking' ? ms : ROAD_STAND_MS,
        );
        return () => clearTimeout(timer);
    }, [stage, ms]);

    const walk = useMemo(
        (): RoadWalk | null =>
            result === null
                ? null
                : { walked, ms, short: result.cleared || stage !== 'standing' ? null : selectHazardRoadShort(result.goal, result) },
        [result, walked, ms, stage],
    );
    return { walk, done: over && stage === 'done', skip: useCallback(() => setStage('done'), []) };
}
