/**
 * A card face's PAID line: how it is split into the two typefaces it is printed
 * in, and how many rows it takes at a size, so the small face can size it
 * (10 px, three rows at most) without measuring text at render time
 * (`adjustsFontSizeToFit` is ignored by react-native-web). The large face prints
 * the same runs bigger ({@link largePaidLineSize}) and lets them wrap.
 *
 * The line is the card's own wording (`paidFaceLine`, `docs/card-voice.md`):
 * keywords in capitals, numbers, and a few lowercase logic words. Keywords
 * and numbers print in the condensed capital face, the logic words in the
 * serif, so a reader tells `DEAL` from `or` at a glance. In glyph mode
 * (`Settings > Card text`) each keyword that has a glyph becomes a glyph run
 * and nothing else changes. Pure.
 */

import type { CardTextMode } from '../settings';
import { glyphKeywordFor, type GlyphKeyword } from './keyword-glyph.engine';
import { CAPS_WIDTHS, SERIF_WIDTHS } from './paid-face-widths';

/** The PAID line's size on a small face. */
export const PAID_LINE_SIZE = 10;
/** The floor a line too long for {@link PAID_LINE_ROWS} shrinks to. */
export const PAID_LINE_FLOOR = 8;
/** The most rows the line may take on a small face. */
export const PAID_LINE_ROWS = 3;
/** The row pitch per px of font size. */
export const PAID_LINE_LEADING = 1.2;
/** The height the small face's ledger holds for the line's rows. */
export const PAID_LEDGER_H = 42;
/** Letter spacing of the capital run, in px (it is not scaled with the size). */
export const PAID_CAPS_SPACING = 0.4;

/** Bebas Neue advance per px of size, measured, with a little slack. */
export const CAPS_EM = 0.4;
/** The serif's lowercase advance per px of size, measured, with a little slack. */
export const SERIF_EM = 0.41;
/** A space, per px of size. */
export const SPACE_EM = 0.24;
/** The PAID line's size on the large face, by width: 15 on the 208 reward preview, 17 from about 264. */
export function largePaidLineSize(width: number): number {
    return Math.min(17, Math.max(15, Math.round(width / 16)));
}
/** A glyph's edge per px of text size: one row of the line: 12px at 10px. */
export const GLYPH_EM = 1.2;
/** Air on each side of an inline glyph, in px. */
export const GLYPH_GAP = 1;

/** One typeface run of a line. */
export interface PaidRun {
    text: string;
    /** True for a keyword, number or `X` (condensed capitals). */
    caps: boolean;
    /** Set in glyph mode on a keyword that has a glyph: draw it instead of `text`. */
    glyph?: GlyphKeyword;
}

const CAPS_RUN = /([A-Z]{2,}|[+−]?\d+[%×]?|\bX\b)/;

/**
 * A line split into capital runs (keywords, numbers, `X`) and serif runs
 * (everything else, spaces and punctuation included).
 *
 * @example paidLineRuns('DEAL 6 or 14') // DEAL, ' ', 6, ' or ', 14
 */
export function paidLineRuns(line: string, mode: CardTextMode = 'words'): PaidRun[] {
    const runs: PaidRun[] = [];
    // `split` with one capture group alternates serif, caps, serif, caps, ...
    line.split(CAPS_RUN).forEach((text, i) => {
        if (text === '') return;
        const caps = i % 2 === 1;
        const glyph = caps && mode === 'glyphs' ? glyphKeywordFor(text) : null;
        runs.push(glyph ? { text, caps, glyph } : { text, caps });
    });
    return runs;
}

/**
 * A line as its space-separated words, each a list of runs. Glyph mode lays
 * these out as wrapping tokens (a glyph is a view, which a `<Text>` cannot
 * hold); the gap between tokens is {@link paidLineGap}.
 */
export function paidLineWords(line: string, mode: CardTextMode = 'words'): PaidRun[][] {
    return line.split(' ').filter(Boolean).map((word) => paidLineRuns(word, mode));
}

/** The gap between two words of a line, in px at `size`. */
export function paidLineGap(size: number): number {
    return SPACE_EM * size;
}

/**
 * The faces' mean advances per px of size as they print today (Uncial Antiqua
 * capitals and digits, Rosarivo lowercase and space), read from the font files.
 * {@link paidLineFit} uses them for a face too narrow to spare any slack
 * (`measured`), where the lighter {@link CAPS_EM} / {@link SERIF_EM} estimates
 * let a keyword run past the face's edge.
 */
export const PAID_FACE_ADVANCE = { caps: 0.79, serif: 0.53, space: 0.31 } as const;
/** The floor a `measured` fit shrinks to, in px. */
export const PAID_LINE_MEASURED_FLOOR = 6.5;

function wordWidth(word: string, size: number, mode: CardTextMode, measured = false): number {
    const capsAdv = measured ? PAID_FACE_ADVANCE.caps : CAPS_EM;
    const serifAdv = measured ? PAID_FACE_ADVANCE.serif : SERIF_EM;
    let w = 0;
    for (const run of paidLineRuns(word, mode)) {
        if (run.glyph) {
            w += GLYPH_EM * size + 2 * GLYPH_GAP;
            continue;
        }
        const n = [...run.text].length;
        w += run.caps ? n * (capsAdv * size + PAID_CAPS_SPACING) : n * serifAdv * size;
    }
    return w;
}

/** The rows words of these widths wrap into; a word wider than the room counts the rows it breaks across. */
function wrapRows(widths: readonly number[], space: number, room: number): number {
    let rows = 1;
    let used = 0;
    for (const w of widths) {
        if (used > 0 && used + space + w > room) {
            rows += 1;
            used = 0;
        }
        if (w > room) {
            rows += Math.ceil(w / room) - 1;
            used = w % room;
        } else {
            used += (used > 0 ? space : 0) + w;
        }
    }
    return rows;
}

/**
 * How many rows `line` takes at `size` in `room` px, wrapping at spaces. A
 * word wider than the room counts the rows it would break across.
 */
export function paidLineRows(line: string, size: number, room: number, mode: CardTextMode = 'words', measured = false): number {
    const space = (measured ? PAID_FACE_ADVANCE.space : SPACE_EM) * size;
    return wrapRows(line.split(' ').filter(Boolean).map((word) => wordWidth(word, size, mode, measured)), space, room);
}

/** One word's printed width at `size`, letter by letter. */
function letterWidth(word: string, size: number, mode: CardTextMode): number {
    let w = 0;
    for (const run of paidLineRuns(word, mode)) {
        if (run.glyph) {
            w += Math.round(GLYPH_EM * size) + 2 * GLYPH_GAP;
            continue;
        }
        for (const ch of run.text) {
            w += run.caps ? (CAPS_WIDTHS[ch] ?? PAID_FACE_ADVANCE.caps) * size + PAID_CAPS_SPACING : (SERIF_WIDTHS[ch] ?? PAID_FACE_ADVANCE.serif) * size;
        }
    }
    return w;
}

/** The rows `line` prints in at `size` in `room` px, by its real letters ({@link CAPS_WIDTHS}); {@link paidLineRows} estimates. */
export function paidLinePrintedRows(line: string, size: number, room: number, mode: CardTextMode = 'words'): number {
    const space = mode === 'glyphs' ? paidLineGap(size) : SERIF_WIDTHS[' ']! * size;
    return wrapRows(line.split(' ').filter(Boolean).map((word) => letterWidth(word, size, mode)), space, room);
}

/** The text room of a small face: its width less the border (1.5 each side),
 *  the ledger padding (5 each side) and the lead (`paidLineLead`). */
export function paidLineRoom(width: number, lead = 0): number {
    return width - 3 - 10 - lead;
}

/** The die cube's edge on a small face: 12 on a narrow face, else 14. */
export function paidLineCube(narrow: boolean): number {
    return narrow ? 12 : 14;
}

/** The colon's width as {@link LEAD_PAD} counts it, in px. */
const COLON_PAD = 4;
/** What the lead adds after its cube: the colon (1 + about 4) and the ledger gap (5). */
const LEAD_PAD = 1 + COLON_PAD + 5;

/**
 * The width of the line's lead on a small face: the stance die and its colon,
 * `<die>: <PAID line>`, which the text sits beside (T, PR 1318).
 */
export function paidLineLead(cube: number): number {
    return cube + LEAD_PAD;
}

/** {@link paidLineRoom} with the lead's colon at its printed width: it is type too, so it narrows with `size`. */
export function paidLinePrintedRoom(width: number, lead: number, size: number): number {
    return paidLineRoom(width, lead) + (lead > 0 ? COLON_PAD - SERIF_WIDTHS[':']! * size : 0);
}

/** A narrow face: the faces' mean advances, half-px steps down to the measured floor, no word wider than the room. */
function measuredFit(line: string, room: number, mode: CardTextMode): { size: number; rows: number } {
    for (let size = PAID_LINE_SIZE; size >= PAID_LINE_MEASURED_FLOOR; size -= 0.5) {
        const rows = paidLineRows(line, size, room, mode, true);
        // No word may be wider than the room: a face cannot break one, it clips it.
        const widest = Math.max(0, ...line.split(' ').filter(Boolean).map((word) => wordWidth(word, size, mode, true)));
        if (rows <= PAID_LINE_ROWS && widest <= room) return { size, rows };
    }
    return { size: PAID_LINE_MEASURED_FLOOR, rows: paidLineRows(line, PAID_LINE_MEASURED_FLOOR, room, mode, true) };
}

/** A line that carries its REFLECT turns, the one kind allowed past {@link PAID_LINE_ROWS}. */
const REFLECT_TURNS = /REFLECT \d+% for \d+ turns/;

/**
 * A narrow face's REFLECT line that its real letters print past three rows takes
 * as many rows as the ledger holds (`cap`), at the largest half px size from
 * `fit` down to {@link PAID_LINE_MEASURED_FLOOR} that then prints it whole.
 */
function uncutNarrow(fit: { size: number; rows: number }, line: string, width: number, lead: number, mode: CardTextMode): { size: number; rows: number; cap?: number } {
    if (!REFLECT_TURNS.test(line)) return fit;
    for (let size = fit.size; size >= PAID_LINE_MEASURED_FLOOR; size -= 0.5) {
        const rows = paidLinePrintedRows(line, size, paidLinePrintedRoom(width, lead, size), mode);
        if (size === fit.size && rows <= PAID_LINE_ROWS) return fit;
        const cap = Math.floor(PAID_LEDGER_H / Math.round(size * PAID_LINE_LEADING));
        if (rows <= cap) return { size, rows, cap };
    }
    return fit;
}

/**
 * The size a small face prints `line` at: {@link PAID_LINE_SIZE} when it fits
 * {@link PAID_LINE_ROWS} rows, else the largest whole size down to
 * {@link PAID_LINE_FLOOR} that does (the floor when none does; the third row
 * then ends in an ellipsis and the large face prints the whole line). A line its
 * real letters would still cut goes smaller when that prints it whole. `lead`
 * is the die-and-colon width the line sits beside ({@link paidLineLead}).
 */
export function paidLineFit({ width, line, mode = 'words', lead = 0, measured = false }: { width: number; line: string; mode?: CardTextMode; lead?: number; measured?: boolean }): { size: number; rows: number; cap?: number } {
    const room = paidLineRoom(width, lead);
    if (measured) return uncutNarrow(measuredFit(line, room, mode), line, width, lead, mode);
    for (let size = PAID_LINE_SIZE; size >= PAID_LINE_FLOOR; size -= 1) {
        const rows = paidLineRows(line, size, room, mode);
        if (rows <= PAID_LINE_ROWS) return unclipped({ size, rows }, line, width, lead, mode);
    }
    return { size: PAID_LINE_FLOOR, rows: paidLineRows(line, PAID_LINE_FLOOR, room, mode) };
}

/**
 * The estimate can pass a line whose real letters print a fourth row, which the
 * face cuts. Such a line drops to the largest half px size, down to
 * {@link PAID_LINE_FLOOR}, that prints whole. A REFLECT line carries its turns,
 * so one still cut in three rows may stand a fourth where the ledger holds it.
 * Any other that never prints whole keeps `fit`.
 */
function unclipped(fit: { size: number; rows: number }, line: string, width: number, lead: number, mode: CardTextMode): { size: number; rows: number; cap?: number } {
    if (paidLinePrintedRows(line, fit.size, paidLinePrintedRoom(width, lead, fit.size), mode) <= PAID_LINE_ROWS) return fit;
    for (let size = fit.size - 0.5; size >= PAID_LINE_FLOOR; size -= 0.5) {
        const rows = paidLinePrintedRows(line, size, paidLinePrintedRoom(width, lead, size), mode);
        if (rows <= PAID_LINE_ROWS) return { size, rows };
    }
    if (!REFLECT_TURNS.test(line)) return fit;
    const cap = PAID_LINE_ROWS + 1;
    for (let size = fit.size; size >= PAID_LINE_FLOOR; size -= 0.5) {
        const rows = paidLinePrintedRows(line, size, paidLinePrintedRoom(width, lead, size), mode);
        if (rows <= cap && cap * Math.round(size * PAID_LINE_LEADING) <= PAID_LEDGER_H) return { size, rows, cap };
    }
    return fit;
}

/**
 * Where the DISCARD a card cannot pay stands in its PAID line (`DISCARD 1`, `DISCARD 2 at random`),
 * or null when the line can pay it or has none. The face strikes it through.
 */
export function struckDiscard(card: { face: { paidLine: string }; play?: { paidDiscard: unknown } }): { start: number; end: number } | null {
    if (!card.play?.paidDiscard) return null;
    const found = /\bDISCARD\b(?: \d+)?(?: at random)?/.exec(card.face.paidLine);
    return found ? { start: found.index, end: found.index + found[0].length } : null;
}
