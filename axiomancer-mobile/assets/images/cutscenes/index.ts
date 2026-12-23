/**
 * Cutscene pictures and the narrator.
 *
 * A cutscene's content names a `scene` id and nothing else; this module is the
 * one place the app maps that id to a picture and holds the one narrator
 * figure who tells every cutscene. T swaps an image here: a file, a line, and
 * its provenance entry. Nothing here resolves into `Potential Assets/`.
 *
 * Original scene plates and the Keeper illustration are recorded in provenance.json.
 */

/** A scene's picture and the chapter's name drawn at the top left. */
export interface CutsceneScene {
    id: string;
    /** Image source for `<Image source={...}>` (a Metro asset id). */
    source: number;
    /** The chapter's name in small capitals (null: none drawn). */
    chapter: string | null;
}

const BREAKWATER = 'THE BREAKWATER';
const CHARCOAL_WOOD = 'THE CHARCOAL WOOD';

const BEACON_CRAGS = 'THE BEACON CRAGS';
const LANTERN_DEEP = 'THE LANTERN DEEP';

export const CUTSCENE_SCENES: Readonly<Record<string, CutsceneScene>> = {
    'windmill-headland': {
        id: 'windmill-headland', chapter: BREAKWATER,
        source: require('./scene-windmill-headland.webp'),
    },
    'clifftop-chapel': {
        id: 'clifftop-chapel', chapter: BREAKWATER,
        source: require('./scene-clifftop-chapel.webp'),
    },
    'old-watchtower': {
        id: 'old-watchtower', chapter: BREAKWATER,
        source: require('./scene-old-watchtower.webp'),
    },
    'high-pass': {
        id: 'high-pass', chapter: BREAKWATER,
        source: require('./scene-high-pass.webp'),
    },
    'charcoal-wood-arrival': {
        id: 'charcoal-wood-arrival', chapter: CHARCOAL_WOOD,
        source: require('./scene-charcoal-wood-arrival.webp'),
    },
    'gallows-crossroads': {
        id: 'gallows-crossroads', chapter: BREAKWATER,
        source: require('./scene-gallows-crossroads.webp'),
    },
    'harbour-quay': {
        id: 'harbour-quay', chapter: BREAKWATER,
        source: require('./scene-harbour-quay.webp'),
    },
    'wreck-reef': {
        id: 'wreck-reef', chapter: BREAKWATER,
        source: require('./scene-wreck-reef.webp'),
    },
    'sea-cave': {
        id: 'sea-cave', chapter: BREAKWATER,
        source: require('./scene-sea-cave.webp'),
    },
    'harbour-town': {
        id: 'harbour-town', chapter: BREAKWATER,
        source: require('./scene-harbour-town.webp'),
    },
    'lighthouse': {
        id: 'lighthouse', chapter: BREAKWATER,
        source: require('./scene-lighthouse.webp'),
    },
    'keep-gate': {
        id: 'keep-gate', chapter: BREAKWATER,
        source: require('./scene-keep-gate.webp'),
    },
    'sea-keep': {
        id: 'sea-keep', chapter: BREAKWATER,
        source: require('./scene-sea-keep.webp'),
    },
    'river-bridge': {
        id: 'river-bridge', chapter: BREAKWATER,
        source: require('./scene-river-bridge.webp'),
    },
    'walled-manor': {
        id: 'walled-manor', chapter: BREAKWATER,
        source: require('./scene-walled-manor.webp'),
    },
    'beacon-crags-arrival': {
        id: 'beacon-crags-arrival', chapter: BEACON_CRAGS,
        source: require('./scene-beacon-crags-arrival.webp'),
    },
    'lantern-deep-arrival': {
        id: 'lantern-deep-arrival', chapter: LANTERN_DEEP,
        source: require('./scene-lantern-deep-arrival.webp'),
    },
    'vault-door': {
        id: 'vault-door', chapter: LANTERN_DEEP,
        source: require('./scene-vault-door.webp'),
    },
    'deep-stair': {
        id: 'deep-stair', chapter: LANTERN_DEEP,
        source: require('./scene-deep-stair.webp'),
    },
};

/** The picture a cutscene with no (or an unknown) scene id draws: today's engraving. */
export const CUTSCENE_FALLBACK: CutsceneScene = {
    id: 'fallback', chapter: null,
    source: require('../maps/charon-crossing.webp'),
};

/** The one narrator, a full-figure cut-out standing over the panel. */
export const CUTSCENE_NARRATOR: number = require('./narrator.webp');

/** The scene for an id; the fallback for an absent or unknown one. */
export function cutsceneScene(id: string | undefined | null): CutsceneScene {
    return (id ? CUTSCENE_SCENES[id] : undefined) ?? CUTSCENE_FALLBACK;
}
