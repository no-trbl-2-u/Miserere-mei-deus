/** The elites a night will bring back, as lines. Kept apart from the rest presenter so the store can read it without the card faces. */

import { ENEMY_REGISTRY, settledEliteNodes, type WorldState } from '@mechanics';

import { getMapLayout } from '@/state/exploration-maps';
import { restEliteReturnLine } from './rest.copy';

/**
 * The rest screen's return lines: one per elite a claim would bring back
 * (`settledEliteNodes`, which leaves retired elites out), current region
 * first, each naming the foe and the place as the map screen names the node.
 * Derived from the world; no state of its own.
 */
export function eliteReturnLines(world: WorldState | null | undefined): string[] {
    if (!world?.currentMap) return [];
    return settledEliteNodes(world).map((elite) => {
        const foe = ENEMY_REGISTRY[elite.enemySlug]?.name ?? elite.enemySlug;
        const label = getMapLayout(elite.map)?.nodes.find((n) => n.id === elite.node)?.label;
        const place = label ? label.replace(/\s*\n\s*/g, ' ') : elite.node;
        return restEliteReturnLine(foe, place);
    });
}
