/**
 * GrowingPanel: at the start the panel is drawn exactly over the small arch it
 * grows from, at the end exactly at its own place, and it only ever grows.
 */

import { describe, expect, it } from '@jest/globals';

import { DOCK_HEIGHT } from '@/app/(tabs)/_layout';
import { altarpieceLayout } from '@/components/character/altarpiece';
import { growthAt, type PanelRect } from '@/components/levelup/GrowingPanel';
import { levelUpSheetLayout, triptychRects } from '@/components/levelup/levelUpLayout';

/** The box on screen: a view laid out at `to`'s corner, then scaled about its centre and moved. */
function drawn(from: PanelRect, to: PanelRect, p: number): PanelRect {
    const g = growthAt(from, to, p);
    const width = to.width * g.scale;
    const height = g.height * g.scale;
    return {
        x: to.x + to.width / 2 - width / 2 + g.translateX,
        y: to.y + g.height / 2 - height / 2 + g.translateY,
        width,
        height,
    };
}

const PHONES = [{ width: 390, height: 844 - DOCK_HEIGHT }, { width: 360, height: 740 - DOCK_HEIGHT }];

describe('growthAt', () => {
    it.each(PHONES)('goes from the page\'s small arches to the triptych at %o', (phone) => {
        const small = altarpieceLayout({ ...phone, insetTop: 0, hasEffects: false }).stats;
        const room = { ...phone, hasSummary: true };
        const panels = triptychRects(room, levelUpSheetLayout(room));
        panels.forEach((to, i) => {
            const start = drawn(small[i], to, 0);
            const end = drawn(small[i], to, 1);
            for (const k of ['x', 'y', 'width', 'height'] as const) {
                expect(start[k]).toBeCloseTo(small[i][k]);
                expect(end[k]).toBeCloseTo(to[k]);
            }
            let before = start;
            for (let p = 0.1; p <= 1; p += 0.1) {
                const now = drawn(small[i], to, p);
                expect(now.height).toBeGreaterThan(before.height);
                expect(now.width).toBeGreaterThanOrEqual(before.width);
                before = now;
            }
        });
    });
});

describe('triptychRects', () => {
    it('stands the panels side by side inside the sheet, under everything above them', () => {
        const room = { width: 360, height: 664, insetTop: 24, hasSummary: true };
        const layout = levelUpSheetLayout(room);
        const [heart, body, mind] = triptychRects(room, layout);
        expect(heart.x).toBeGreaterThanOrEqual(0);
        expect(body.x).toBeGreaterThan(heart.x + heart.width);
        expect(mind.x + mind.width).toBeLessThanOrEqual(360);
        const lower = triptychRects({ ...room, insetTop: 0 }, layout)[0];
        expect(heart.y - lower.y).toBe(24);
        expect(heart.y - triptychRects(room, { ...layout, showQuote: false, showSummary: false })[0].y).toBe(56);
    });
});
