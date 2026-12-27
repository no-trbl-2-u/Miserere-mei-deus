/**
 * The level-up sheet's layout: at the two phone sizes everything is shown
 * and fits, the controls keep their least size, and a short screen gives up
 * the quote, then the summary, then arch height, in that order.
 */

import { describe, expect, it } from '@jest/globals';

import { DOCK_HEIGHT } from '@/app/(tabs)/_layout';
import {
    FOOT_HEIGHT,
    MINUS_SIZE,
    PLUS_SIZE,
    SHEET_ROWS,
    archHeights,
    controlWidths,
    levelUpSheetLayout,
    type LevelUpSheetLayout,
    type LevelUpSheetRoom,
} from '@/components/levelup/levelUpLayout';

/** The height the sheet stacks, top to bottom, for the layout it chose. */
function stacked(room: LevelUpSheetRoom, l: LevelUpSheetLayout): number {
    const r = SHEET_ROWS;
    return (room.insetTop ?? 0) + r.binder + r.padTop + r.eyebrow + r.levelRow
        + (l.showSummary ? r.summary : 0) + r.title + (l.showQuote ? r.quote : 0)
        + r.points + r.panelsGap + l.archHeight + r.vitae + r.reset + FOOT_HEIGHT;
}

/** The two phones, the sheet over the page above the dock (and over all of it). */
const PHONES: LevelUpSheetRoom[] = [
    { width: 390, height: 844 - DOCK_HEIGHT, hasSummary: true },
    { width: 360, height: 740 - DOCK_HEIGHT, hasSummary: true },
    { width: 390, height: 844, hasSummary: true },
    { width: 360, height: 740, hasSummary: true },
    // A notch above and a gesture bar below: the dock holds the bar, so the page ends above it.
    { width: 360, height: 740 - DOCK_HEIGHT - 16, insetTop: 24, hasSummary: true },
];

describe('levelUpSheetLayout at 390 by 844 and 360 by 740', () => {
    it.each(PHONES)('shows everything, the arches whole, and fits: %o', (room) => {
        const l = levelUpSheetLayout(room);
        expect(l.showQuote).toBe(true);
        expect(l.showSummary).toBe(true);
        expect(l.showGlyph).toBe(true);
        expect(l.archHeight).toBe(archHeights(l.archWidth).full);
        expect(stacked(room, l)).toBeLessThanOrEqual(room.height);
    });

    it('three arches and their gaps fit the width', () => {
        for (const width of [360, 390]) {
            const l = levelUpSheetLayout({ width, height: 700, hasSummary: false });
            expect(l.archWidth * 3 + 8 * 2 + 16 * 2).toBeLessThanOrEqual(width);
        }
    });
});

describe('plus and minus keep at least 44 by 38', () => {
    it.each([300, 320, 360, 390, 430])('at a sheet %i wide', (width) => {
        const l = levelUpSheetLayout({ width, height: 400, hasSummary: true });
        const { plus, minus } = controlWidths(l.archWidth);
        expect(plus).toBeGreaterThanOrEqual(44);
        expect(minus).toBeGreaterThanOrEqual(44);
        expect(PLUS_SIZE.height).toBeGreaterThanOrEqual(38);
        expect(MINUS_SIZE.height).toBeGreaterThanOrEqual(38);
        // The plus is the wide one.
        expect(plus).toBeGreaterThan(minus);
    });
});

describe('a short screen gives up the quote, then the summary, then arch height', () => {
    const width = 390;
    const { full, least } = archHeights(levelUpSheetLayout({ width, height: 800, hasSummary: true }).archWidth);
    const fitsAll = levelUpSheetLayout({ width, height: 800, hasSummary: true });
    const allHeight = stacked({ width, height: 800, hasSummary: true }, fitsAll);

    it('drops the quote alone when one point short of room for it', () => {
        const l = levelUpSheetLayout({ width, height: allHeight - 1, hasSummary: true });
        expect(l).toMatchObject({ showQuote: false, showSummary: true, archHeight: full, showGlyph: true });
    });

    it('then drops the summary before the arches shorten', () => {
        const h = allHeight - SHEET_ROWS.quote - 1;
        const l = levelUpSheetLayout({ width, height: h, hasSummary: true });
        expect(l).toMatchObject({ showQuote: false, showSummary: false, archHeight: full });
    });

    it('then shortens the arches, losing the glyph, never below their least', () => {
        const h = allHeight - SHEET_ROWS.quote - SHEET_ROWS.summary - 10;
        const l = levelUpSheetLayout({ width, height: h, hasSummary: true });
        expect(l.showQuote).toBe(false);
        expect(l.showSummary).toBe(false);
        expect(l.archHeight).toBe(full - 10);
        expect(l.showGlyph).toBe(false);
        expect(stacked({ width, height: h, hasSummary: true }, l)).toBeLessThanOrEqual(h);
        const tiny = levelUpSheetLayout({ width, height: 200, hasSummary: true });
        expect(tiny.archHeight).toBe(least);
    });

    it('walks down in that order as the room shrinks a point at a time', () => {
        let lostQuote = false;
        let lostSummary = false;
        for (let h = allHeight; h > allHeight - 120; h -= 1) {
            const l = levelUpSheetLayout({ width, height: h, hasSummary: true });
            if (!l.showSummary) expect(l.showQuote).toBe(false);
            if (l.archHeight < full) expect(l.showSummary).toBe(false);
            lostQuote ||= !l.showQuote;
            lostSummary ||= !l.showSummary;
        }
        expect(lostQuote && lostSummary).toBe(true);
    });
});
