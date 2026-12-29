/**
 * Where the hand's cards go when they lift for a DISCARD choice: rows of whole
 * cards, none over another, in the room under the card being played.
 */

/** Room beside the outer cards and between cards: the corner badge stands over it. */
const SIDE = 8;
const COLUMN_GAP = 10;
const ROW_GAP = 16;

export interface SpreadArea {
    width: number;
    /** The room the cards may use, top and bottom, in the board's points. */
    top: number;
    bottom: number;
}

export interface HandSpread {
    scale: number;
    /** Each card's centre, in the order given. */
    centres: { x: number; y: number }[];
}

/**
 * The largest scale (never over 1) at which `n` cards of `card` size fit
 * `area`, in as few rows as that scale allows.
 *
 * @example handSpread({ width: 375, top: 300, bottom: 660 }, { width: 120, height: 176 }, 4).scale
 */
export function handSpread(area: SpreadArea, card: { width: number; height: number }, n: number): HandSpread {
    let best = { scale: 0, columns: 1 };
    for (let columns = n; columns >= 1; columns--) {
        const rows = Math.ceil(n / columns);
        const scale = Math.min(
            1,
            (area.width - SIDE * 2 - (columns - 1) * COLUMN_GAP) / (columns * card.width),
            (area.bottom - area.top - (rows - 1) * ROW_GAP) / (rows * card.height),
        );
        // Counting down, so of two equal scales the one with fewer rows stays.
        if (scale > best.scale) best = { scale, columns };
    }
    const { scale, columns } = best;
    const w = card.width * scale;
    const h = card.height * scale;
    const rows = Math.ceil(n / columns);
    const first = area.top + (area.bottom - area.top - (rows * h + (rows - 1) * ROW_GAP)) / 2;
    return {
        scale,
        centres: Array.from({ length: n }, (_, i) => {
            const row = Math.floor(i / columns);
            const inRow = Math.min(columns, n - row * columns);
            return {
                x: area.width / 2 + (i - row * columns - (inRow - 1) / 2) * (w + COLUMN_GAP),
                y: first + row * (h + ROW_GAP) + h / 2,
            };
        }),
    };
}
