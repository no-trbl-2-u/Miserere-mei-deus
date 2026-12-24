/**
 * The words of the hazard at a node. A Breakwater hazard node may carry its
 * own title and nine lines (`BREAKWATER_HAZARD_TEXTS`); every other node wears
 * the pooled hazard's. Every surface that names a node's hazard reads it here.
 */

import { getHazardDef } from './Hazard/hazard.content';
import type { HazardText } from './Hazard/hazard.types';
import { BREAKWATER_HAZARD_TEXTS } from './MapEvents/content';
import type { NodeId } from './types';

/**
 * @param nodeId - The hazard's node, or null when it is played off the map (the dev board).
 * @param hazardId - The pooled hazard whose text a node without its own set takes.
 * @returns The node's own set when it has one, else the pooled hazard's text.
 */
export function hazardTextAtNode(nodeId: NodeId | null, hazardId: string): HazardText {
    return (nodeId === null ? undefined : BREAKWATER_HAZARD_TEXTS[nodeId]) ?? getHazardDef(hazardId);
}
