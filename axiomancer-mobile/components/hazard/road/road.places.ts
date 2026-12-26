/**
 * The painting behind the road at each hazard: one shared road, laid over the
 * place's own scene. Each row says where in the painting the road ends and how
 * wide the painting is drawn, so its own road runs into ours.
 */

import { CUTSCENE_SCENES } from '@/assets/images/cutscenes';

import type { HazardRoadPlace } from './HazardRoad';

/** A painting's height over its width: the scenes come in three shapes. */
const WIDE = 512 / 640;

const PLACES: Readonly<Record<string, HazardRoadPlace>> = {
    // The wreck: a close crop, with fog where the road meets the sea.
    'bw-h4': { source: CUTSCENE_SCENES['wreck-reef']!.source, end: [0.6, 0.66], width: 690, ratio: WIDE, fog: 0.8 },
    // River meadow: the toll bridge stands in until a meadow is painted.
    'bw-m2': { source: CUTSCENE_SCENES['river-bridge']!.source, end: [0.5, 0.36], width: 560, ratio: WIDE, fog: 0.42 },
    // Foothills.
    'bw-p1': { source: CUTSCENE_SCENES['high-pass']!.source, end: [0.56, 0.54], width: 560, ratio: WIDE },
    // Manor road.
    'bw-m4': { source: CUTSCENE_SCENES['walled-manor']!.source, end: [0.535, 0.66], width: 560, ratio: WIDE },
    // Back lanes: a close crop.
    'bw-t5': { source: CUTSCENE_SCENES['harbour-town']!.source, end: [0.7, 0.66], width: 720, ratio: WIDE },
    // Clifftop chapel.
    'bw-l2': { source: CUTSCENE_SCENES['clifftop-chapel']!.source, end: [0.645, 0.6], width: 600, ratio: 480 / 640 },
    // Tower switchbacks: a close crop, darker.
    'bw-d4': { source: CUTSCENE_SCENES['old-watchtower']!.source, end: [0.61, 0.66], width: 600, ratio: 544 / 640, dark: 0.42 },
};

/** The painting at a hazard's node, or null (a plain dark ground) at none. */
export function hazardRoadPlace(nodeId: string | null | undefined): HazardRoadPlace | null {
    return (nodeId ? PLACES[nodeId] : undefined) ?? null;
}
