/** Where the lifted hand goes: whole cards, none over another, inside the room. */

import { describe, expect, it } from '@jest/globals';

import { handSpread } from '@/components/combat/encounter/hand-spread';

const CARD = { width: 120, height: 176 };

describe('handSpread', () => {
    it.each([
        ['375 wide', { width: 375, top: 257, bottom: 661 }],
        ['390 wide', { width: 390, top: 434, bottom: 838 }],
    ])('%s: up to nine cards stay apart, inside the room and at least 44 wide', (_name, area) => {
        for (let n = 1; n <= 9; n++) {
            const { scale, centres } = handSpread(area, CARD, n);
            const w = CARD.width * scale;
            const h = CARD.height * scale;
            expect(centres).toHaveLength(n);
            expect(w).toBeGreaterThanOrEqual(44);
            expect(scale).toBeLessThanOrEqual(1);
            centres.forEach((a, i) => {
                expect(a.x - w / 2).toBeGreaterThanOrEqual(0);
                expect(a.x + w / 2).toBeLessThanOrEqual(area.width);
                expect(a.y - h / 2).toBeGreaterThanOrEqual(area.top - 0.001);
                expect(a.y + h / 2).toBeLessThanOrEqual(area.bottom + 0.001);
                for (const b of centres.slice(i + 1)) {
                    expect(Math.abs(a.x - b.x) >= w - 0.001 || Math.abs(a.y - b.y) >= h - 0.001).toBe(true);
                }
            });
        }
    });
});
