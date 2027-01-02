/**
 * The measures a deck row and its group's heads share, so each head stands over
 * its column: the painting, then "No die", then the die and "With a die".
 */

/** Points; the two text columns split what is left of the row. */
export const DECK_ROW = {
    /** Padding at each edge of the screen. */
    side: 16,
    thumb: 52,
    /** Between the painting and the words. */
    gap: 12,
    /** Between the "No die" column and the die. */
    between: 8,
    die: 12,
    dieGap: 5,
} as const;

/** The width of each text column on a screen `screen` points wide. */
export function deckColumnWidth(screen: number): number {
    const { side, thumb, gap, between, die, dieGap } = DECK_ROW;
    return (screen - 2 * side - thumb - gap - between - die - dieGap) / 2;
}

/** In slate a section's rows stand on one stone: its margin and the room inside its bevel. */
export const SLATE_ROWS = { margin: 4, inset: 6 } as const;
