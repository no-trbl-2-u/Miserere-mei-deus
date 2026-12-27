/**
 * How the smith's bench shares the screen: the height of his picture, the
 * height of a die's row and the side of a face, from the space the screen has
 * above the bill. Pure, so a test can hold the smallest phones to it.
 *
 * His picture gives up its height first, then the rows. A face never gets
 * smaller than a finger needs; a screen too short even for that scrolls.
 */

/** The column's side padding and its widest extent, in points. */
export const BENCH_PAD = 14;
export const BENCH_MAX_WIDTH = 560;

/** The heading line, the tabs, and the strip of trades, in points. */
export const BENCH_TOP_H = 30;
export const BENCH_TABS_H = 52;
export const BENCH_STRIP_H = 40;
/** The gaps between them, and above and below the bench, summed. */
const GAPS = 30;

/** The die at a row's left end, with its gap, and a row's own side padding. */
export const BENCH_DIE_COL = 50;
export const BENCH_ROW_PAD = 5;
export const BENCH_FACE_GAP = 1;

/** A face's side: the least a finger needs, and the most that still looks like one die. */
export const FACE_MIN = 44;
const FACE_MAX = 54;

/** How far a face that can be worked stands up from the bench. */
export const FACE_RISE = 6;
/** What a row holds besides its faces, at its tightest and its loosest. */
const ROW_EXTRA_MIN = 32;
const ROW_EXTRA_MAX = 42;

const PICTURE_MIN = 44;
const PICTURE_MAX = 220;

export interface BenchLayout {
    face: number;
    row: number;
    picture: number;
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** The bench for a screen `width` wide with `height` points above the bill, for `rows` dice. */
export function benchLayout(width: number, height: number, rows = 4): BenchLayout {
    const column = Math.min(width, BENCH_MAX_WIDTH) - BENCH_PAD * 2;
    const faces = column - BENCH_ROW_PAD * 2 - BENCH_DIE_COL - BENCH_FACE_GAP * 5;
    const face = clamp(Math.floor(faces / 6), FACE_MIN, FACE_MAX);
    const room = height - BENCH_TOP_H - BENCH_TABS_H - BENCH_STRIP_H - GAPS;
    const picture = clamp(room - rows * (face + ROW_EXTRA_MAX), PICTURE_MIN, PICTURE_MAX);
    const row = clamp(Math.floor((room - picture) / rows), face + ROW_EXTRA_MIN, face + ROW_EXTRA_MAX);
    return { face, row, picture };
}
