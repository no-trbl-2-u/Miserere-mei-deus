/** The ink grid itself: areas it can be checked against, and every path command. */

import { describe, expect, it } from '@jest/globals';

import { iconMask, maskDistance, pathOutlines } from '@/test-utils/iconMask';

const ink = (d: string | string[], px = 16) =>
    iconMask({ viewBox: '0 0 16 16', ds: Array.isArray(d) ? d : [d] }, px).reduce((sum, v) => sum + v, 0);

describe('iconMask', () => {
    it('covers exactly the pixels a square covers, in part where it lies across one', () => {
        const mask = iconMask({ viewBox: '0 0 4 4', ds: ['M1 1H2.5V2H1Z'] }, 4);
        expect(mask).toEqual([0, 0, 0, 0, 0, 1, 0.5, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    });

    it('leaves a hole wound the other way open, and fills one wound the same way', () => {
        expect(ink('M2 2H14V14H2ZM5 5V11H11V5Z')).toBe(144 - 36);
        expect(ink('M2 2H14V14H2ZM5 5H11V11H5Z')).toBe(144);
    });

    it('unites separate paths', () => {
        expect(ink(['M0 0H4V4H0Z', 'M2 0H6V4H2Z'])).toBe(24);
    });

    it.each([
        ['arcs', 'M8 2A6 6 0 0 1 8 14A6 6 0 0 1 8 2Z'],
        ['relative arcs with their flags run together', 'm8 2a6 6 0 016 6 6 6 0 11-6-6z'],
        ['cubics', 'M8 2C11.314 2 14 4.686 14 8S11.314 14 8 14 2 11.314 2 8 4.686 2 8 2Z'],
    ])('draws a disc in %s', (_name, d) => {
        expect(Math.abs(ink(d) - Math.PI * 36)).toBeLessThan(2);
    });

    it('mirrors a quadratic through T as it would be written out', () => {
        const [short] = pathOutlines('M0 8Q2 0 4 8T8 8');
        const [long] = pathOutlines('M0 8Q2 0 4 8Q6 16 8 8');
        expect(short).toEqual(long);
    });

    it('refuses path data it cannot read', () => {
        expect(() => pathOutlines('M0 0R3 4')).toThrow(/not understood/);
        expect(() => pathOutlines('M0 0Z 4 4')).toThrow(/no command/);
        expect(() => pathOutlines('M0 x')).toThrow(/not understood/);
    });
});

describe('maskDistance', () => {
    it('is nothing for the same mark and one whole mark for ink that is only in the other', () => {
        const a = [1, 0, 0, 0];
        expect(maskDistance(a, a)).toBe(0);
        expect(maskDistance(a, [1, 1, 0, 0])).toBe(1);
    });
});
