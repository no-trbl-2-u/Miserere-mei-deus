/**
 * The bench's share of the screen (`benchLayout`), as plain arithmetic: on the
 * two phones it is drawn for, everything above the bill fits with nothing
 * scrolling and a face is never smaller than a finger needs. As the screen
 * shortens his picture gives up its height first, then the rows, and a face
 * gives up nothing.
 */

import { describe, expect, it } from '@jest/globals';

import {
    BENCH_DIE_COL,
    BENCH_FACE_GAP,
    BENCH_MAX_WIDTH,
    BENCH_PAD,
    BENCH_ROW_PAD,
    BENCH_STRIP_H,
    BENCH_TABS_H,
    BENCH_TOP_H,
    FACE_MIN,
    FACE_RISE,
    benchLayout,
    type BenchLayout,
} from '@/components/blacksmith/bench-layout';

/** The folded bill, the button and the space round them. */
const FOOT = 146;
/** The column's padding, the gap over the picture and the bench's own edge. */
const SPACES = BENCH_PAD + 2 + 4 + 1;
/** The line with a die's name and its holes, over its faces. */
const NAME_LINE = 22;

const across = (l: BenchLayout) => BENCH_ROW_PAD * 2 + BENCH_DIE_COL + l.face * 6 + BENCH_FACE_GAP * 5;
const down = (l: BenchLayout) => BENCH_TOP_H + BENCH_TABS_H + BENCH_STRIP_H + SPACES + l.picture + l.row * 4;

/** Width, height, and what the phone keeps for itself at the top. */
const PHONES: [number, number, number][] = [
    [390, 844, 0],
    [390, 844, 47],
    [360, 740, 0],
    [360, 740, 40],
];

describe('benchLayout', () => {
    it.each(PHONES)('fits a phone of %i by %i with %i lost at the top, above the folded bill', (width, height, top) => {
        const room = height - top - FOOT;
        const l = benchLayout(width, room);
        expect(FACE_MIN).toBe(44);
        expect(l.face).toBeGreaterThanOrEqual(44);
        expect(across(l)).toBeLessThanOrEqual(width - BENCH_PAD * 2);
        expect(down(l)).toBeLessThanOrEqual(room);
        // A row holds its name line and a face stood up, inside its ruled edge.
        expect(NAME_LINE + l.face + FACE_RISE).toBeLessThanOrEqual(l.row - 1);
        expect(l.picture).toBeGreaterThanOrEqual(44);
    });

    it('shortens the picture first, then the rows, and never a face', () => {
        const tall = benchLayout(390, 900);
        const shortest = benchLayout(390, 300);
        let last = tall;
        for (let height = 900; height >= 300; height -= 1) {
            const l = benchLayout(390, height);
            expect(l.face).toBe(tall.face);
            expect(l.picture).toBeLessThanOrEqual(last.picture);
            expect(l.row).toBeLessThanOrEqual(last.row);
            // A row gives way only once the picture is at its shortest.
            if (l.row < tall.row) expect(l.picture).toBe(shortest.picture);
            last = l;
        }
        expect(shortest.picture).toBeLessThan(tall.picture);
        expect(shortest.row).toBeLessThan(tall.row);
        expect(NAME_LINE + shortest.face + FACE_RISE).toBeLessThanOrEqual(shortest.row - 1);
    });

    it('keeps a face at a finger\'s size on a screen too small for it', () => {
        expect(benchLayout(320, 300).face).toBe(FACE_MIN);
    });

    it('stops growing on a wide screen, and stays inside the column', () => {
        const wide = benchLayout(1280, 900);
        expect(wide).toEqual(benchLayout(BENCH_MAX_WIDTH, 900));
        expect(across(wide)).toBeLessThanOrEqual(BENCH_MAX_WIDTH - BENCH_PAD * 2);
        expect(wide.face).toBeGreaterThan(benchLayout(390, 900).face);
    });
});
