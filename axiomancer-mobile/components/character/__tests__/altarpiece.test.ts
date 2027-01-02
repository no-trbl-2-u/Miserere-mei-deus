/**
 * The altarpiece's measures: the whole of it fits the two phones, no portrait
 * is cut by the arch, and the beads lit are the share of the level earned.
 */

import { describe, expect, it } from '@jest/globals';

import { DOCK_HEIGHT, SLATE_BAR_HEIGHT } from '@/app/(tabs)/_layout';
import { PLAYER_PORTRAITS } from '@/assets/images/portraits';
import {
    BEAD_COUNT,
    BEAD_MARGIN,
    BEAD_RADIUS,
    DOCK_ROOM,
    SLATE_DOCK_ROOM,
    MEDALLION,
    NAME_BAND,
    ROWS,
    STAT_GAP,
    altarpieceLayout,
    archHalfWidth,
    beadPoints,
    beadsLit,
    bigArchRise,
    placeFigure,
    type AltarpieceRoom,
} from '@/components/character/altarpiece';

/** The two phones above the dock, bare and with a notch and a gesture bar. */
const PHONES: Omit<AltarpieceRoom, 'hasEffects'>[] = [
    { width: 390, height: 844 - DOCK_HEIGHT, insetTop: 0 },
    { width: 360, height: 740 - DOCK_HEIGHT, insetTop: 0 },
    { width: 390, height: 844 - DOCK_HEIGHT - 34, insetTop: 47 },
    { width: 360, height: 740 - DOCK_HEIGHT - 16, insetTop: 24 },
];

describe('altarpieceLayout at 390 by 844 and 360 by 740 (A10)', () => {
    it.each(PHONES)('shows all of it without scrolling, one row of chips included: %o', (phone) => {
        for (const hasEffects of [false, true]) {
            const l = altarpieceLayout({ ...phone, hasEffects });
            expect(l.total).toBeLessThanOrEqual(phone.height);
            expect(l.archHeight).toBeGreaterThanOrEqual(280);
        }
    });

    it.each(PHONES)('keeps the beads, the bar and the three small arches inside the width: %o', (phone) => {
        const l = altarpieceLayout({ ...phone, hasEffects: false });
        expect(l.archWidth + BEAD_MARGIN * 2).toBeLessThanOrEqual(phone.width);
        expect(l.archWidth).toBeLessThanOrEqual(l.column);
        expect(l.statWidth * 3 + STAT_GAP * 2).toBeLessThanOrEqual(l.column);
        const [first, , last] = l.stats;
        expect(first.x).toBeGreaterThanOrEqual(0);
        expect(last.x + last.width).toBeLessThanOrEqual(phone.width);
    });

    it('places the small arches where the rows above them end', () => {
        const phone = PHONES[2];
        const l = altarpieceLayout({ ...phone, hasEffects: false });
        const above = phone.insetTop + ROWS.padTop + l.archTop + l.archHeight + ROWS.gap + ROWS.vitae + ROWS.gap;
        for (const r of l.stats) expect(r).toMatchObject({ y: above, height: ROWS.stats, width: l.statWidth });
    });

    it('never shrinks the arch past its least: a very short page scrolls instead', () => {
        const l = altarpieceLayout({ width: 360, height: 300, insetTop: 0, hasEffects: true });
        expect(l.archHeight).toBe(200);
        expect(l.total).toBeGreaterThan(300);
    });

    it("guesses the dock's room before the page is measured", () => {
        expect(DOCK_ROOM).toBe(DOCK_HEIGHT);
        expect(SLATE_DOCK_ROOM).toBe(SLATE_BAR_HEIGHT);
    });
});

/** The arches the two phones draw, with and without a row of chips. */
const ARCHES = PHONES.flatMap((phone) =>
    [false, true].map((hasEffects) => {
        const { archWidth, archHeight } = altarpieceLayout({ ...phone, hasEffects });
        return { archWidth, archHeight };
    }),
);

describe('placeFigure: every portrait stands whole in the arch (A11)', () => {
    it('has the fifteen portraits, each with a pose', () => {
        expect(PLAYER_PORTRAITS).toHaveLength(15);
        for (const p of PLAYER_PORTRAITS) expect(['standing', 'sitting', 'flying']).toContain(p.pose);
    });

    it.each(PLAYER_PORTRAITS.map((p) => [p.id, p] as const))('%s is cut by no arch', (_id, portrait) => {
        for (const { archWidth, archHeight } of ARCHES) {
            const at = placeFigure(portrait, archWidth, archHeight);
            portrait.figure.bands.forEach((band, i) => {
                if (!band) return;
                const top = at.y + Math.max(portrait.figure.top, i / portrait.figure.bands.length) * at.height;
                const half = archHalfWidth(archWidth, top);
                expect(at.x + band[0] * at.width).toBeGreaterThan(archWidth / 2 - half);
                expect(at.x + band[1] * at.width).toBeLessThan(archWidth / 2 + half);
            });
            expect(at.y + portrait.figure.top * at.height).toBeGreaterThan(0);
            expect(at.y + portrait.figure.bottom * at.height).toBeLessThan(archHeight);
            // Whole is not enough: it must still be a figure you can see.
            expect((portrait.figure.bottom - portrait.figure.top) * at.height).toBeGreaterThan(archHeight * 0.5);
        }
    });

    it('rests by its pose: feet at the foot, just above the name, or in the middle', () => {
        const [w, h] = [320, 412];
        for (const p of PLAYER_PORTRAITS) {
            const at = placeFigure(p, w, h);
            const bottom = at.y + p.figure.bottom * at.height;
            if (p.pose === 'standing') expect(bottom).toBeGreaterThan(h - 12);
            if (p.pose === 'sitting') expect(Math.abs(bottom - (h - NAME_BAND))).toBeLessThan(1);
            if (p.pose === 'flying') expect(bottom).toBeLessThanOrEqual(h - NAME_BAND + 1);
        }
    });

    it('makes a figure smaller rather than let the arch cut it', () => {
        const slab = { backing: 0, aspect: 1, top: 0, bottom: 1, bands: Array.from({ length: 32 }, () => [0, 1] as const) };
        const wide = placeFigure({ pose: 'standing', figure: slab }, 300, 400);
        expect(wide.width / 2).toBeLessThan(archHalfWidth(300, wide.y));
        expect(wide.width).toBeLessThan(290);
    });
});

describe('the beads (A12)', () => {
    it('lights the share of the level earned, and the last only when all of it is', () => {
        expect(beadsLit(0, 147)).toBe(0);
        expect(beadsLit(89, 147)).toBe(Math.floor((89 / 147) * BEAD_COUNT));
        expect(beadsLit(50, 100)).toBe(BEAD_COUNT / 2);
        expect(beadsLit(146, 147)).toBe(BEAD_COUNT - 1);
        expect(beadsLit(147, 147)).toBe(BEAD_COUNT);
        expect(beadsLit(400, 147)).toBe(BEAD_COUNT);
        expect(beadsLit(5, 0)).toBe(0);
    });

    it('lights one bead for each thirty-sixth, with no rounding loss', () => {
        for (let i = 0; i <= BEAD_COUNT; i += 1) expect(beadsLit(i, BEAD_COUNT)).toBe(i);
    });

    it.each(ARCHES)('runs from the left foot over the point to the right foot, evenly, clear of the medallion: %o', ({ archWidth, archHeight }) => {
        const beads = beadPoints(archWidth, archHeight);
        expect(beads).toHaveLength(BEAD_COUNT);
        const [first, last] = [beads[0], beads[BEAD_COUNT - 1]];
        expect(first.x).toBeLessThan(0);
        expect(last.x).toBeGreaterThan(archWidth);
        expect(first.y).toBeCloseTo(last.y);
        expect(first.y).toBeGreaterThan(archHeight - 10);
        for (let i = 1; i < BEAD_COUNT / 2; i += 1) {
            expect(beads[i].y).toBeLessThan(beads[i - 1].y);
            // Neighbours never touch.
            expect(Math.hypot(beads[i].x - beads[i - 1].x, beads[i].y - beads[i - 1].y)).toBeGreaterThan(BEAD_RADIUS * 2 + 1);
        }
        const medallion = { x: archWidth / 2, y: 9 - MEDALLION / 2 };
        for (const b of beads) {
            expect(Math.hypot(b.x - medallion.x, b.y - medallion.y)).toBeGreaterThan(MEDALLION / 2 + BEAD_RADIUS);
            expect(b.x).toBeGreaterThanOrEqual(-BEAD_MARGIN + BEAD_RADIUS);
        }
    });
});

describe('the arch', () => {
    it('is a point at the top and full width from its shoulders down', () => {
        expect(archHalfWidth(300, 0)).toBe(0);
        expect(archHalfWidth(300, bigArchRise(300))).toBe(150);
        expect(archHalfWidth(300, 380)).toBe(150);
        let before = 0;
        for (let y = 4; y < bigArchRise(300); y += 4) {
            const half = archHalfWidth(300, y);
            expect(half).toBeGreaterThan(before);
            before = half;
        }
    });
});
