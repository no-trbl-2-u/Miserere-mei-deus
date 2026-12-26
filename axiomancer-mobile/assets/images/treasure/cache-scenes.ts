/**
 * The place each loot cache stands in: one table, map node id to the scene
 * picture (a `CUTSCENE_SCENES` id) the cache screen draws behind the chest.
 *
 * A cache with no row keeps the map's own plate behind the chest, and
 * today's pictures after the take. The Breakwater's five caches have rows;
 * the six later ones are added here, one line each, once there are pictures
 * for them. The boat sheds have no picture of their own and borrow the quay.
 */

import { CUTSCENE_SCENES } from '../cutscenes';

export const CACHE_SCENE_BY_NODE: Readonly<Record<string, string>> = Object.freeze({
    'bw-h8': 'harbour-quay',
    'bw-d2': 'harbour-quay',
    'bw-m3': 'river-bridge',
    'bw-d5': 'old-watchtower',
    'bw-p3': 'high-pass',
});

/** The scene picture behind a cache node's chest, or `null` when the node has no row. */
export function cacheScene(nodeId: string | null | undefined): number | null {
    if (nodeId == null || !Object.prototype.hasOwnProperty.call(CACHE_SCENE_BY_NODE, nodeId)) return null;
    return CUTSCENE_SCENES[CACHE_SCENE_BY_NODE[nodeId]]?.source ?? null;
}
