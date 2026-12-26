import { ACT1_PLATES } from '@/assets/images/maps';
import { ACT1_FADED_PLATES } from '@/assets/images/map-fog';
import landmarks from '@/assets/images/maps/act1-landmarks.json';
import { ACT1_SHEET_SIZE } from './breakwater.layout';
import type { MapLayout, MapSheet } from './types';

/**
 * The Charcoal Wood — Act 1, map 2. Drawn on the forest plate
 * the way the Breakwater is drawn on the coast: every node sits on one of
 * the plate's landmarks, read from `act1-landmarks.json`, on the shared
 * Act 1 sheet (`ACT1_SHEET_SIZE`, see `breakwater.layout.ts` for the sizing).
 *
 * The engine graph (`Continents/Coastal-Village/charcoal-wood.ts`) enters over
 * the river bridge on the plate's west edge and runs in rings east and north
 * from there, closing on the carved stair in the southern cliff. Positions
 * only; kind + edges come from the engine (`@mechanics`).
 */

const sheet: MapSheet = {
    ...ACT1_SHEET_SIZE,
    backdrop: ACT1_PLATES.forest,
    fadedBackdrop: ACT1_FADED_PLATES.forest,
    plateOpacity: 0.85,
};

/** Node id → the landmark it sits on. Every forest landmark appears exactly once. */
export const CHARCOAL_WOOD_LANDMARKS: Readonly<Record<string, string>> = {
    'cw-1':  'river-bridge',
    'cw-2':  'ruined-tower',
    'cw-3':  'ruined-shrine',
    'cw-4':  'watermill',
    'cw-5':  'gibbet',
    'cw-6':  'west-cave',
    'cw-7':  'stone-circle',
    'cw-8':  'great-tree',
    'cw-9':  'hunting-lodge',
    'cw-10': 'footbridge',
    'cw-11': 'stilt-cottage',
    'cw-12': 'root-graveyard',
    'cw-13': 'hermit-hut',
    'cw-14': 'charcoal-clearing',
    'cw-15': 'woodcutters-camp',
    'cw-16': 'rock-chapel',
    'cw-17': 'wayside-cross',
    'cw-18': 'well',
    'cw-19': 'east-cave',
    'cw-20': 'stair-cave',
};

/** Where a landmark sits on the sheet: its plate fraction times the sheet size. */
function at(nodeId: string): { x: number; y: number } {
    const id = CHARCOAL_WOOD_LANDMARKS[nodeId];
    const mark = landmarks['act1-forest'].find((l) => l.id === id);
    if (!mark) throw new Error(`charcoal-wood layout: ${nodeId} names unknown landmark '${id}'`);
    return {
        x: Math.round(mark.x * ACT1_SHEET_SIZE.width),
        y: Math.round(mark.y * ACT1_SHEET_SIZE.height),
    };
}

export const charcoalWoodLayout: MapLayout = {
    mapId: 'charcoal-wood',
    continent: 'CONTINENT · COASTAL',
    region: 'The Charcoal Wood',
    // Ordinal only — no node/path count. Act 1, map 2 of 4.
    regionProgress: 'Map ii of iv',
    sheet,
    nodes: [
        // ── c0 — the river bridge: arrival from the Breakwater ──
        { id: 'cw-1',  ...at('cw-1'),  label: 'The River Bridge', description: 'Two hundred and twelve paces from the chain into the smoke.' },
        // ── c1 ──
        { id: 'cw-2',  ...at('cw-2'),  label: 'The Ruined Tower', description: 'Its stair went to the kilns. Its warden had stopped needing it the winter before.' },
        { id: 'cw-3',  ...at('cw-3'),  label: 'The Ruined Shrine', description: 'A shrine to the Lamp. Its niche stands empty and has been swept.' },
        { id: 'cw-4',  ...at('cw-4'),  label: 'The Watermill', description: 'The burners pay the miller to grind what they dig from the root ground. It seals their kilns.' },
        { id: 'cw-5',  ...at('cw-5'),  label: 'The Gibbet', description: 'An empty cage at the wood’s edge. The smoke moves around it and not through it.' },
        { id: 'cw-6',  ...at('cw-6'),  label: 'The West Cave', description: 'A bed of stone by the night, paid at dawn. Some stayed on past the hour.' },
        // ── c2 ──
        { id: 'cw-7',  ...at('cw-7'),  label: 'The Stone Circle', description: 'A ring of standing stones. Nothing grows inside it to be cut.' },
        { id: 'cw-8',  ...at('cw-8'),  label: 'The Great Tree', description: 'The one tree the burners never cut. Their children lie under it. Milk is left at its root.' },
        { id: 'cw-9',  ...at('cw-9'),  label: 'The Hunting Lodge', description: 'A lodge shut for the season. Its porch is dry and out of the smoke.' },
        { id: 'cw-10', ...at('cw-10'), arena: 'arena-charcoal-wood-pheasantry', label: 'The Footbridge', description: 'Planks gone soft with the thaw. Charcoal in the water beneath, still roped in its sacks.' },
        // ── c3 ──
        { id: 'cw-11', ...at('cw-11'), label: 'The Stilt Cottage', description: 'Built high on stilts over the flood ground. The ladder is down.' },
        { id: 'cw-12', ...at('cw-12'), arena: 'arena-charcoal-wood-pheasantry', label: 'The Root Graveyard', description: 'Graves under every root. The burners cut here first, where the growth is best.' },
        { id: 'cw-13', ...at('cw-13'), label: 'The Hermit’s Hut', description: 'A hut with a hearth laid and never lit.' },
        { id: 'cw-14', ...at('cw-14'), label: 'The Charcoal Clearing', description: 'Each household’s night of fire chalked on a board. Those who owe sit outside the ring and watch.' },
        // ── c4 ──
        { id: 'cw-15', ...at('cw-15'), label: 'The Woodcutters’ Camp', description: 'The burners’ fire, kept by their reeve. He will tell you the price.' },
        { id: 'cw-16', ...at('cw-16'), arena: 'arena-charcoal-wood-eldena', label: 'The Rock Chapel', description: 'A chapel hewn in the rock. The Collier sat on its step each evening and never went in.' },
        { id: 'cw-17', ...at('cw-17'), label: 'The Wayside Cross', description: 'The oldest kiln, under the cross. What he buried in its ash is yours to carry out.' },
        { id: 'cw-18', ...at('cw-18'), label: 'The Well', description: 'The one water in the wood that no one sells.' },
        { id: 'cw-19', ...at('cw-19'), label: 'The East Cave', description: 'Warm air breathes out of it in the cold months. Fewer come out than go in.' },
        // ── c5 — the door ──
        { id: 'cw-20', ...at('cw-20'), label: 'The Stair Cave', description: 'A cave mouth, and a stair inside it climbing toward the beacon.' },
    ],
    bends: {
        // West of the Hermit's Hut, then between the Woodcutters' Camp and the Wayside Cross.
        'cw-11|cw-16': [{ x: 784, y: 525 }, { x: 780, y: 665 }],
        // East of the Hermit's Hut, then west of the Wayside Cross.
        'cw-12|cw-16': [{ x: 856, y: 532 }, { x: 784, y: 676 }],
    },
};
