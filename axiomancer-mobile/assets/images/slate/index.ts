/**
 * The painted slate pieces, one set per stone (provenance.json in each folder;
 * the masters and `recolor.py` are in art-department/masters/ui-panels/).
 * `w` and `h` are the file's pixel size, which `components/slate/pieces.ts`
 * slices against; every stone is the same drawing, so a piece has one size.
 *
 * Nothing but `theme/themes.ts` and `components/slate/` reads this: a screen
 * draws a piece through the slate kit, which asks the theme for its stone.
 */

export const PAINTED = {
    'k1-panel': { w: 900, h: 495 },
    'k2-tag': { w: 900, h: 492 },
    'k3-card': { w: 600, h: 1004 },
    'k4-bar': { w: 900, h: 440 },
} as const;

export type PaintedPiece = keyof typeof PAINTED;
export type MarkerArt = 'k5-marker' | 'k5-marker-gold';
export type Stone = 'paper' | 'old' | 'sea' | 'pale';

export const STONES: Record<Stone, Record<PaintedPiece | MarkerArt, number>> = {
    paper: {
        'k1-panel': require('./paper/k1-panel.webp'),
        'k2-tag': require('./paper/k2-tag.webp'),
        'k3-card': require('./paper/k3-card.webp'),
        'k4-bar': require('./paper/k4-bar.webp'),
        'k5-marker': require('./paper/k5-marker.webp'),
        'k5-marker-gold': require('./paper/k5-marker-gold.webp'),
    },
    old: {
        'k1-panel': require('./old/k1-panel.webp'),
        'k2-tag': require('./old/k2-tag.webp'),
        'k3-card': require('./old/k3-card.webp'),
        'k4-bar': require('./old/k4-bar.webp'),
        'k5-marker': require('./old/k5-marker.webp'),
        'k5-marker-gold': require('./old/k5-marker-gold.webp'),
    },
    sea: {
        'k1-panel': require('./sea/k1-panel.webp'),
        'k2-tag': require('./sea/k2-tag.webp'),
        'k3-card': require('./sea/k3-card.webp'),
        'k4-bar': require('./sea/k4-bar.webp'),
        'k5-marker': require('./sea/k5-marker.webp'),
        'k5-marker-gold': require('./sea/k5-marker-gold.webp'),
    },
    pale: {
        'k1-panel': require('./pale/k1-panel.webp'),
        'k2-tag': require('./pale/k2-tag.webp'),
        'k3-card': require('./pale/k3-card.webp'),
        'k4-bar': require('./pale/k4-bar.webp'),
        'k5-marker': require('./pale/k5-marker.webp'),
        'k5-marker-gold': require('./pale/k5-marker-gold.webp'),
    },
};

/** Old colors only: the marker in each hue a map node wears today. */
export const OLD_MARKERS = {
    blood: require('./old/marker-blood.webp'),
    bone: require('./old/marker-bone.webp'),
    elite: require('./old/marker-elite.webp'),
    heal: require('./old/marker-heal.webp'),
    loot: require('./old/marker-loot.webp'),
    parchment: require('./old/marker-parchment.webp'),
    rust: require('./old/marker-rust.webp'),
    start: require('./old/marker-start.webp'),
    story: require('./old/marker-story.webp'),
    travel: require('./old/marker-travel.webp'),
    waypoint: require('./old/marker-waypoint.webp'),
} as const;
