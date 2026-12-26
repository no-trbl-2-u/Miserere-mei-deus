/**
 * The painting behind the pilgrim on the Character screen: one per map.
 *
 * The Breakwater has its lighthouse; each later map has the picture its
 * arrival is told over. A map with none gets a plain dark ground.
 */

import { CUTSCENE_SCENES } from '@/assets/images/cutscenes';

export interface ArchPainting {
    /** Image source (a Metro asset id). */
    source: number;
    /** Which part of the wide picture the narrow arch shows, from its left edge. */
    from: `${number}%`;
}

const PAINTINGS: Readonly<Record<string, { scene: string; from: ArchPainting['from'] }>> = {
    'breakwater': { scene: 'lighthouse', from: '95%' },
    'charcoal-wood': { scene: 'charcoal-wood-arrival', from: '50%' },
    'beacon-crags': { scene: 'beacon-crags-arrival', from: '50%' },
    'lantern-deep': { scene: 'lantern-deep-arrival', from: '50%' },
};

/** The painting for a map (`world.currentMap.name`), or null for a plain ground. */
export function archPaintingFor(mapId: string | null | undefined): ArchPainting | null {
    if (!mapId || !Object.prototype.hasOwnProperty.call(PAINTINGS, mapId)) return null;
    const { scene, from } = PAINTINGS[mapId];
    const source = CUTSCENE_SCENES[scene]?.source;
    return source === undefined ? null : { source, from };
}
