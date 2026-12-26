/**
 * Where the hazard board's play area, its staged cards' APPLY buttons and the
 * CONFIRM (PLAY) disc stand on a screen of a given size. Pure, so a test can
 * check that the disc never covers an APPLY. The story strip above the board
 * is the one part that gives way: it shortens, then goes, until the staged
 * cards fit above the dock.
 */

export interface FitSize {
    width: number;
    height: number;
}

export interface FitRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

/** A staged card, shrunk. */
export const STAGED_CARD_WIDTH = 70;
export const STAGED_CARD_HEIGHT = 112;
export const STAGED_GAP = 7;
/** The gap between a staged card and its APPLY. */
const APPLY_GAP = 3;
/** The APPLY button: 12pt label, 3pt padding and a 1.5pt border either side. */
export const APPLY_WIDTH = 70;
export const APPLY_HEIGHT = 24;

/** The play area's margin outside and padding inside, either side and top and bottom. */
export const PLAY_MARGIN_X = 10;
export const PLAY_MARGIN_Y = 8;
const PLAY_BORDER = 1.5;
export const PLAY_PAD_X = 8;
export const PLAY_PAD_Y = 7;
/** The "PLAY AREA - n STAGED" line and the gap under it. */
const PLAY_HEAD = 14 + 5;
/** One line of the foot hint, with its margin. */
export const HINT_LINE = 12 + 4;

/** The dock: the hand's row, and the disc standing at its right foot. */
export const DOCK_HEIGHT = 164;
export const DISC_SIZE = 78;
export const DISC_RIGHT = 10;
export const DISC_BOTTOM = 12;

/** The crisis strip's full height; it is the story text's room. */
export const STORY_HEIGHT = 64;
/** Under this the strip's note no longer reads, so the strip is dropped. */
export const STORY_MIN = 28;

/**
 * What stands above the play area at its tallest, apart from the strip: the
 * system bar and screen chrome, the header, two meters and the dice tray.
 */
export const ABOVE_PLAY = 80 + 65 + 80 + 86;

export interface BoardFit {
    /** The crisis strip's height, 0 when it is dropped. */
    storyHeight: number;
    /** How many lines the foot hint may take. */
    hintLines: number;
    /** The height the staged cards and their APPLY buttons ask of the play area. */
    playNeed: number;
    /** Staged cards across a row. */
    perRow: number;
}

/** Staged cards that sit side by side in a play area on a screen this wide. */
export function stagedPerRow(width: number): number {
    const room = width - 2 * PLAY_MARGIN_X - 2 * PLAY_BORDER - 2 * PLAY_PAD_X;
    return Math.max(1, Math.floor((room + STAGED_GAP) / (STAGED_CARD_WIDTH + STAGED_GAP)));
}

/** The height staged cards and their APPLY buttons ask of the play area, hint and all. */
export function playAreaNeed(width: number, staged: number, hintLines: number): number {
    const rows = staged === 0 ? 0 : Math.ceil(staged / stagedPerRow(width));
    const cards = rows * (STAGED_CARD_HEIGHT + APPLY_GAP + APPLY_HEIGHT) + Math.max(0, rows - 1) * STAGED_GAP;
    return 2 * PLAY_PAD_Y + 2 * PLAY_BORDER + PLAY_HEAD + cards + hintLines * HINT_LINE;
}

/** The board's fit: the story strip gives up what the staged cards need. */
export function boardFit(size: FitSize, staged: number): BoardFit {
    const perRow = stagedPerRow(size.width);
    const room = size.height - ABOVE_PLAY - DOCK_HEIGHT - 2 * PLAY_MARGIN_Y;
    // The hint keeps its room last: two lines, then one, and only then the strip.
    for (const hintLines of [2, 1]) {
        const need = playAreaNeed(size.width, staged, hintLines);
        const spare = room - need;
        if (spare >= STORY_HEIGHT) return { storyHeight: STORY_HEIGHT, hintLines, playNeed: need, perRow };
        if (spare >= STORY_MIN) return { storyHeight: Math.floor(spare), hintLines, playNeed: need, perRow };
    }
    return { storyHeight: 0, hintLines: 1, playNeed: playAreaNeed(size.width, staged, 1), perRow };
}

/** The disc, in screen coordinates, for a screen of this size. */
export function discRect(size: FitSize): FitRect {
    return {
        x: size.width - DISC_RIGHT - DISC_SIZE,
        y: size.height - DISC_BOTTOM - DISC_SIZE,
        width: DISC_SIZE,
        height: DISC_SIZE,
    };
}

/** Each staged card's APPLY, in screen coordinates, with the story strip at its fitted height. */
export function applyRects(size: FitSize, staged: number): FitRect[] {
    const fit = boardFit(size, staged);
    const top = ABOVE_PLAY + fit.storyHeight + PLAY_MARGIN_Y + PLAY_BORDER + PLAY_PAD_Y + PLAY_HEAD;
    const rects: FitRect[] = [];
    for (let i = 0; i < staged; i++) {
        const row = Math.floor(i / fit.perRow);
        const inRow = Math.min(fit.perRow, staged - row * fit.perRow);
        const col = i - row * fit.perRow;
        const rowWidth = inRow * STAGED_CARD_WIDTH + (inRow - 1) * STAGED_GAP;
        const left = (size.width - rowWidth) / 2;
        rects.push({
            x: left + col * (STAGED_CARD_WIDTH + STAGED_GAP),
            y: top + row * (STAGED_CARD_HEIGHT + APPLY_GAP + APPLY_HEIGHT + STAGED_GAP) + STAGED_CARD_HEIGHT + APPLY_GAP,
            width: APPLY_WIDTH,
            height: APPLY_HEIGHT,
        });
    }
    return rects;
}

export function rectsIntersect(a: FitRect, b: FitRect): boolean {
    return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}
