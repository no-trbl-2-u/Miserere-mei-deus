/**
 * The level-up sheet's measures: what it shows and how tall its three arches
 * stand, from the room the sheet has.
 *
 * The sheet never scrolls. COMMIT and "keep deliberating" sit in a foot of
 * fixed height at the bottom, and everything above them is fixed rows plus the
 * triptych. When the rows and the arches at their full height do not fit, the
 * quote goes first, then the summary line, then the arches shorten (their
 * glyph is the first thing they lose), and on a very short screen at a large
 * text size the eyebrow over it all goes too. The plus and the minus never shrink.
 */

/** The plus: the wide control. Never smaller than this. */
export const PLUS_SIZE = { minWidth: 44, height: 44 } as const;
/** The minus: narrower and shorter than the plus. Never smaller than this. */
export const MINUS_SIZE = { minWidth: 44, height: 38 } as const;

/** Fixed row heights, in points; the sheet draws each row at exactly this height. */
export const SHEET_ROWS = {
    binder: 16,
    padTop: 10,
    eyebrow: 18,
    levelRow: 20,
    summary: 18,
    title: 42,
    quote: 46,
    points: 40,
    panelsGap: 10,
    vitae: 26,
    reset: 28,
    footPadTop: 10,
    footButton: 48,
    consolation: 18,
    footPadBottom: 10,
} as const;

/**
 * The rows whose height follows the text size: their words grow with it, so the
 * sheet draws and counts them at these heights. A smaller text size keeps the
 * least height.
 */
export function textRows(textScale = 1): { binder: number; eyebrow: number; levelRow: number; summary: number; quote: number; vitae: number; reset: number; consolation: number } {
    const at = (h: number) => Math.ceil(h * Math.max(1, textScale));
    const r = SHEET_ROWS;
    return { binder: at(r.binder), eyebrow: at(r.eyebrow), levelRow: at(r.levelRow), summary: at(r.summary), quote: at(r.quote), vitae: at(r.vitae), reset: at(r.reset), consolation: at(r.consolation) };
}

/** The sheet's side padding, and the gap between two arches. */
export const SHEET_SIDE_PAD = 16;
export const ARCH_GAP = 8;

/** Inside an arch: its side padding and the heights of what it stacks. */
export const ARCH_PARTS = {
    sidePad: 9,
    glyph: 32,
    glyphGap: 4,
    name: 17,
    number: 40,
    from: 17,
    controlsGap: 8,
    buttonsGap: 6,
    padBottom: 10,
} as const;

/** The foot's height above the bottom inset: the two buttons and the consolation line. */
export const FOOT_HEIGHT =
    SHEET_ROWS.footPadTop + SHEET_ROWS.footButton + SHEET_ROWS.consolation + SHEET_ROWS.footPadBottom;

/** How high the pointed top of an arch of this width rises above its shoulders. */
export function archRise(width: number): number {
    return Math.round(Math.min(34, Math.max(14, width * 0.3)));
}

/** An arch's height with nothing left out, and with its glyph left out; its three lines of type grow with `textScale`. */
export function archHeights(width: number, textScale = 1): { full: number; least: number } {
    const p = ARCH_PARTS;
    const type = Math.ceil((p.name + p.number + p.from) * Math.max(1, textScale));
    const least = archRise(width) + 4 + type + p.controlsGap
        + PLUS_SIZE.height + p.buttonsGap + MINUS_SIZE.height + p.padBottom;
    return { full: least + p.glyph + p.glyphGap, least };
}

/** One arch's width when three share the sheet's width. */
export function archWidth(sheetWidth: number): number {
    return Math.floor((sheetWidth - SHEET_SIDE_PAD * 2 - ARCH_GAP * 2) / 3);
}

/** The plus spans the arch; the minus is narrower. Both keep their least size. */
export function controlWidths(width: number): { plus: number; minus: number } {
    const inner = width - ARCH_PARTS.sidePad * 2;
    return {
        plus: Math.max(PLUS_SIZE.minWidth, inner),
        minus: Math.max(MINUS_SIZE.minWidth, Math.round(inner * 0.78)),
    };
}

export interface LevelUpSheetLayout {
    showEyebrow: boolean;
    showQuote: boolean;
    showSummary: boolean;
    showGlyph: boolean;
    archWidth: number;
    archHeight: number;
}

export interface LevelUpSheetRoom {
    /** The sheet's own size (it fills the page). */
    width: number;
    height: number;
    /**
     * The safe-area inset the sheet pads by at the top. There is none at the
     * bottom: the page the sheet covers ends above the dock, which holds it.
     */
    insetTop?: number;
    /** The player's text size step (1 when absent). */
    textScale?: number;
    /** Whether there is a summary line to show at all. */
    hasSummary: boolean;
}

/** What the sheet shows and how tall the arches stand, for the room it has. */
export function levelUpSheetLayout(room: LevelUpSheetRoom): LevelUpSheetLayout {
    const r = SHEET_ROWS;
    const width = archWidth(room.width);
    const { full, least } = archHeights(width, room.textScale);
    const t = textRows(room.textScale);
    const fixed = (room.insetTop ?? 0) + t.binder + r.padTop + t.eyebrow + t.levelRow + r.title
        + r.points + r.panelsGap + t.vitae + t.reset + FOOT_HEIGHT + t.consolation - r.consolation;
    const summary = room.hasSummary ? t.summary : 0;
    let left = room.height - fixed;

    let showQuote = true;
    let showSummary = room.hasSummary;
    if (left < full + summary + t.quote) showQuote = false;
    if (!showQuote && left < full + summary) showSummary = false;
    left -= (showQuote ? t.quote : 0) + (showSummary ? summary : 0);

    // Arches at their least and still no room: the eyebrow's row pays for the foot.
    const showEyebrow = left >= least;
    if (!showEyebrow) left += t.eyebrow;

    const archHeight = Math.max(least, Math.min(full, Math.floor(left)));
    return { showEyebrow, showQuote, showSummary, showGlyph: archHeight >= full, archWidth: width, archHeight };
}

/** Where a panel of the triptych stands in the sheet, left to right. */
export function triptychRects(room: LevelUpSheetRoom, layout: LevelUpSheetLayout): { x: number; y: number; width: number; height: number }[] {
    const r = SHEET_ROWS;
    const t = textRows(room.textScale);
    const y = (room.insetTop ?? 0) + t.binder + r.padTop + (layout.showEyebrow ? t.eyebrow : 0) + t.levelRow
        + (layout.showSummary ? t.summary : 0) + r.title + (layout.showQuote ? t.quote : 0) + r.points + r.panelsGap;
    const left = (room.width - layout.archWidth * 3 - ARCH_GAP * 2) / 2;
    return [0, 1, 2].map((i) => ({ x: left + i * (layout.archWidth + ARCH_GAP), y, width: layout.archWidth, height: layout.archHeight }));
}
