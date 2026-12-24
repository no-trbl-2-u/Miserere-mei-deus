/**
 * The upgrade sign's numbers: which corners an upgraded card wears, and where
 * the light on its gold and foil stands at a moment of the shared clock.
 * Pure; `UpgradeSign.tsx` draws from it.
 */

/** Seconds for the band of light to cross a card's gold corners once. */
export const SHIMMER_S = 4.5;
/** Seconds for the foil's band to cross and come back. */
export const FOIL_S = 6;
/** Seconds in one turn of the shared clock: whole turns of both, so it wraps unseen. */
export const CLOCK_S = 18;
/** The foil's band is this many card widths wide. */
export const FOIL_SPAN = 2.6;
/** Where the foil's band is held when nothing may move (0 to 1 of its travel). */
export const FOIL_STILL = 0.35;
/** Upgrades that make a card foil. */
export const FOIL_LEVEL = 3;
/** The brightest the band of light gets on the gold. */
const SHIMMER_PEAK = 0.8;

export type UpgradeCorner = 'bottomLeft' | 'bottomRight' | 'topRight';
/** One corner per upgrade, in this order. The top left stays free for the FREE mark. */
const CORNER_ORDER: readonly UpgradeCorner[] = ['bottomLeft', 'bottomRight', 'topRight'];

export function upgradeCorners(level: number): readonly UpgradeCorner[] {
    return CORNER_ORDER.slice(0, Math.max(0, level));
}

/**
 * Points per ornament unit on a face of this width: 0.54 on the 120 pt hand
 * card, held between the Spoils tile and a middling large face so the corners
 * neither vanish nor crowd the words.
 */
export function cornerScale(width: number): number {
    return 0.54 * Math.min(1.6, Math.max(0.7, width / 120));
}

/** 1 at the peak, falling evenly to 0 at `reach` away on either side. */
export function falloff(distance: number, reach: number): number {
    'worklet';
    return Math.max(0, 1 - Math.abs(distance) / reach);
}

/**
 * How lit the gold is at `x` (0 the card's left edge, 1 its right) when the
 * clock reads `seconds`. The band enters off the left, leaves off the right,
 * then rests until the next crossing.
 */
export function shimmerAt(seconds: number, x: number): number {
    'worklet';
    const t = Math.min(1, (seconds % SHIMMER_S) / SHIMMER_S / 0.9);
    const eased = t * t * (3 - 2 * t);
    return SHIMMER_PEAK * falloff(-0.5 + 2 * eased - x, 0.21);
}

/** Where the foil's band stands in its travel, 0 to 1, when the clock reads `seconds`. */
export function foilAt(seconds: number): number {
    'worklet';
    return 0.5 - 0.5 * Math.cos((2 * Math.PI * seconds) / FOIL_S);
}

/** The band's middle across the card (0 left edge, 1 right) at a point of its travel. */
export function foilCentre(travel: number): number {
    'worklet';
    return FOIL_SPAN / 2 - travel * (FOIL_SPAN - 1);
}
