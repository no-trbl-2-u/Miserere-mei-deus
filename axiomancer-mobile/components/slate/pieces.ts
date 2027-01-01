/**
 * How each painted slate piece is sliced, and at what size it draws in a box.
 *
 * The four slices hold a piece's corners and their cracks whole; only the plain
 * band between them stretches. A piece draws its corners at its own scale until
 * its box is too small to hold them, and then the corners get smaller in step:
 * one scale for both axes, so they are never squashed.
 */

import { PAINTED, type PaintedPiece } from '@/assets/images/slate';

/** Unstretched pixels on each side, and the points a pixel draws at. */
const SLICES: Record<PaintedPiece, { top: number; right: number; bottom: number; left: number; scale: number }> = {
    'k1-panel': { top: 152, right: 128, bottom: 184, left: 190, scale: 0.3 },
    'k2-tag': { top: 150, right: 126, bottom: 150, left: 140, scale: 0.113 },
    'k3-card': { top: 215, right: 108, bottom: 345, left: 108, scale: 0.17 },
    'k4-bar': { top: 122, right: 192, bottom: 50, left: 222, scale: 0.311 },
};

export interface Insets { top: number; right: number; bottom: number; left: number }

/** The piece's slices in its own pixels, with the file's size. */
export function sliceOf(piece: PaintedPiece): Insets & { w: number; h: number } {
    const { top, right, bottom, left } = SLICES[piece];
    return { top, right, bottom, left, w: PAINTED[piece].w, h: PAINTED[piece].h };
}

/**
 * Points per pixel the piece draws at in a box: its own scale (or `scale`), less
 * when the box cannot hold the corners. Without a box it is the full scale.
 */
export function scaleIn(piece: PaintedPiece, box: { width?: number; height?: number } = {}, scale = SLICES[piece].scale): number {
    const { top, right, bottom, left } = SLICES[piece];
    return Math.min(
        scale,
        box.width === undefined ? scale : box.width / (left + right),
        box.height === undefined ? scale : box.height / (top + bottom),
    );
}

/** What the piece keeps unstretched on each side, in points: where its bevels and cracks may be. */
export function cornersIn(piece: PaintedPiece, box?: { width?: number; height?: number }, scale?: number): Insets {
    const { top, right, bottom, left } = SLICES[piece];
    const k = scaleIn(piece, box, scale);
    return { top: top * k, right: right * k, bottom: bottom * k, left: left * k };
}
