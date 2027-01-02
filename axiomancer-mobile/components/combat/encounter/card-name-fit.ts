/**
 * Fitting a card name onto ONE line.
 *
 * A card name draws on one line on every face, and a name too long for its column
 * steps its font down until it fits. The size is computed here from the face's
 * name column and the Grenze bold advance widths, so web and native agree (the
 * platform text-fit props round differently and do not exist on every renderer).
 *
 * Inputs: the name, the column's width in points, the face's nominal size and floor.
 * Output: the largest size, in half-point steps from the nominal down to the floor,
 * at which the whole name fits the column; the floor when none does.
 */

/**
 * Advance widths of Grenze_700Bold for ASCII 32..126, in thousandths of an
 * em (read off the font file's `hmtx` through its `cmap`).
 */
const ADVANCE_PER_MILLE: readonly number[] = [
    164, 299, 363, 551, 521, 890, 612, 187, 278, 278, 327, 607, 239, 316, 226, 386, 525, 385, 459, 425,
    500, 417, 476, 451, 474, 476, 227, 227, 574, 583, 574, 478, 903, 628, 561, 480, 598, 525, 489, 573,
    664, 339, 327, 616, 498, 829, 640, 585, 550, 586, 586, 454, 545, 643, 612, 912, 621, 565, 500, 276,
    330, 276, 533, 443, 214, 483, 476, 377, 485, 430, 302, 453, 495, 259, 247, 482, 250, 727, 503, 488,
    485, 476, 360, 386, 330, 501, 443, 684, 464, 445, 411, 321, 231, 321, 593,
];

/** What a character outside the table is taken to measure, per mille of an em. */
const UNKNOWN_ADVANCE = 650;

/** Headroom kept on the column so a renderer's rounding never wraps the last letter. */
const FIT_MARGIN = 0.97;

/** The step the font moves down in, in points. */
const FIT_STEP = 0.5;

/** How wide `name` draws at `size` points. */
export function cardNameWidth(name: string, size: number): number {
    let mille = 0;
    for (const ch of name) {
        const code = ch.codePointAt(0) ?? 0;
        mille += code >= 32 && code <= 126 ? ADVANCE_PER_MILLE[code - 32]! : UNKNOWN_ADVANCE;
    }
    return (mille / 1000) * size;
}

/** The largest size in `[floor, nominal]` at which `name` fits one `column` wide. */
export function fitCardNameSize(name: string, column: number, nominal: number, floor: number): number {
    const room = column * FIT_MARGIN;
    for (let size = nominal; size > floor; size -= FIT_STEP) {
        if (cardNameWidth(name, size) <= room) return size;
    }
    return floor;
}
