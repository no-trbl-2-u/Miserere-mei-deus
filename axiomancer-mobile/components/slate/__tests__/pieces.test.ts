/**
 * How a piece is sliced: at every size from a small square to a full screen its
 * corners fit, keep one scale on both axes, and are full size once there is room.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import { PAINTED, type PaintedPiece } from '@/assets/images/slate';
import { cornersIn, scaleIn, sliceOf } from '../pieces';

const PIECES = Object.keys(PAINTED) as PaintedPiece[];
const SIZES = [100, 101, 118, 140, 200, 390, 430, 844, 932];

describe('slicing a slate piece', () => {
    it("has the spec's slices, in pixels of the cut file", () => {
        const slices = PIECES.map((p) => { const { top, right, bottom, left } = sliceOf(p); return [p, top, right, bottom, left]; });
        expect(slices).toEqual([
            ['k1-panel', 152, 128, 184, 190],
            ['k2-tag', 150, 126, 150, 140],
            ['k3-card', 215, 108, 345, 108],
            ['k4-bar', 122, 192, 50, 222],
        ]);
    });

    it.each(PIECES)('%s: corners fit every box from 100 x 100 to a full screen, unsquashed', (piece) => {
        const art = sliceOf(piece);
        for (const width of SIZES) for (const height of SIZES) {
            const c = cornersIn(piece, { width, height });
            expect(c.top + c.bottom).toBeLessThanOrEqual(height + 1e-9);
            expect(c.left + c.right).toBeLessThanOrEqual(width + 1e-9);
            // One scale on both axes is what "unsquashed" means.
            const scales = [c.top / art.top, c.right / art.right, c.bottom / art.bottom, c.left / art.left];
            for (const k of scales) expect(k).toBeCloseTo(scales[0], 10);
        }
    });

    it('draws the panel full size from about 100 points, and smaller in step under it', () => {
        const full = scaleIn('k1-panel');
        expect(scaleIn('k1-panel', { width: 390, height: 101 })).toBe(full);
        expect(scaleIn('k1-panel', { width: 390, height: 50 }) / full).toBeCloseTo(0.5, 1);
        expect(scaleIn('k1-panel', { width: 390, height: 844 })).toBe(full);
    });

    it('a stone has every piece at the size the slices were measured on', () => {
        // A WebP's canvas size sits in its VP8X header, each side less one in 24 bits.
        for (const stone of ['paper', 'old', 'sea', 'pale']) for (const piece of PIECES) {
            const bytes = readFileSync(join(__dirname, '../../../assets/images/slate', stone, `${piece}.webp`));
            expect(bytes.toString('latin1', 12, 16)).toBe('VP8X');
            expect({ w: bytes.readUIntLE(24, 3) + 1, h: bytes.readUIntLE(27, 3) + 1 }).toEqual(PAINTED[piece]);
        }
    });
});
