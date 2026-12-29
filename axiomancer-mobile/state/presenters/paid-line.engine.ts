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

/** The PAID line's size on a small face. */
export const PAID_LINE_SIZE = 10;
/** The floor a line too long for {@link PAID_LINE_ROWS} shrinks to. */
export const PAID_LINE_FLOOR = 8;
/** The most rows the line may take on a small face. */
export const PAID_LINE_ROWS = 3;
/** The row pitch per px of font size. */
export const PAID_LINE_LEADING = 1.2;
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

/**
 * How many rows `line` takes at `size` in `room` px, wrapping at spaces. A
 * word wider than the room counts the rows it would break across.
 */
export function paidLineRows(line: string, size: number, room: number, mode: CardTextMode = 'words', measured = false): number {
    const space = (measured ? PAID_FACE_ADVANCE.space : SPACE_EM) * size;
    let rows = 1;
    let used = 0;
    for (const word of line.split(' ').filter(Boolean)) {
        const w = wordWidth(word, size, mode, measured);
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

/** The text room of a small face: its width less the border (1.5 each side),
 *  the ledger padding (5 each side) and the lead (`paidLineLead`). */
export function paidLineRoom(width: number, lead = 0): number {
    return width - 3 - 10 - lead;
}

/** The die cube's edge on a small face: 12 on a narrow face, else 14. */
export function paidLineCube(narrow: boolean): number {
    return narrow ? 12 : 14;
}

/** What the lead adds after its cube: the colon (1 + about 4) and the ledger gap (5). */
const LEAD_PAD = 10;

/**
 * The width of the line's lead on a small face: the stance die and its colon,
 * `<die>: <PAID line>`, which the text sits beside (T, PR 1318).
 */
export function paidLineLead(cube: number): number {
    return cube + LEAD_PAD;
}

/**
 * The size a small face prints `line` at: {@link PAID_LINE_SIZE} when it fits
 * {@link PAID_LINE_ROWS} rows, else the largest whole size down to
 * {@link PAID_LINE_FLOOR} that does (the floor when none does; the third row
 * then ends in an ellipsis and the large face prints the whole line). `lead`
 * is the die-and-colon width the line sits beside ({@link paidLineLead}).
 */
export function paidLineFit({ width, line, mode = 'words', lead = 0, measured = false }: { width: number; line: string; mode?: CardTextMode; lead?: number; measured?: boolean }): { size: number; rows: number } {
    const room = paidLineRoom(width, lead);
    if (measured) {
        // A narrow face: the faces' real advances, half-px steps down to the measured floor, no word wider than the room.
        for (let size = PAID_LINE_SIZE; size >= PAID_LINE_MEASURED_FLOOR; size -= 0.5) {
            const rows = paidLineRows(line, size, room, mode, true);
            // No word may be wider than the room: a face cannot break one, it clips it.
            const widest = Math.max(0, ...line.split(' ').filter(Boolean).map((word) => wordWidth(word, size, mode, true)));
            if (rows <= PAID_LINE_ROWS && widest <= room) return { size, rows };
        }
        return { size: PAID_LINE_MEASURED_FLOOR, rows: paidLineRows(line, PAID_LINE_MEASURED_FLOOR, room, mode, true) };
    }
    for (let size = PAID_LINE_SIZE; size >= PAID_LINE_FLOOR; size -= 1) {
        const rows = paidLineRows(line, size, room, mode);
        if (rows <= PAID_LINE_ROWS) return { size, rows };
    }
    return { size: PAID_LINE_FLOOR, rows: paidLineRows(line, PAID_LINE_FLOOR, room, mode) };
}

/** The small face's ledger height in px: what the PAID line's rows have to share. */
export const PAID_LEDGER_H = 42;

/** Glyph advances in thousandths of an em, read from the two faces the line prints
 *  in (Uncial Antiqua, Rosarivo): advance to the characters that have it. */
const CAPS_ADVANCES: Record<number, string> = { 209: "'", 240: ",", 258: ".", 280: ";", 283: ":", 286: "!", 322: "l", 323: "j", 327: "()", 332: "i", 388: "J", 396: "1", 405: "I", 487: "/", 525: "f", 529: "+", 548: "z", 550: "×", 554: "s", 576: "7", 591: "c", 606: "L", 607: "-", 615: "g", 616: "?", 630: "v", 631: "t", 634: "x", 635: "=", 637: "−", 643: "r", 653: "e", 668: "Fp", 669: "4", 671: "q", 685: "o", 686: "k", 688: "y", 689: "h", 690: "b", 699: "2", 700: "Z", 704: "Sa", 714: "5", 716: "T", 719: "d", 722: "u", 726: "3", 734: "Y", 735: "9", 736: "C", 737: "E", 738: "n", 753: "6", 763: "8X", 768: "R", 777: "B", 795: "A", 796: "V", 798: "0", 806: "K", 817: "N", 830: "%", 837: "Q", 838: "GP", 860: "O", 888: "H", 891: "D", 895: "U", 972: "mw", 1110: "W", 1278: "M" };
const SERIF_ADVANCES: Record<number, string> = { 235: ",", 236: ".:", 244: ";", 280: "'", 293: "j", 299: "l", 317: "i", 332: "1", 335: "!", 339: "()", 352: "f", 353: "J", 356: "I", 360: "t", 361: "/", 380: "-", 416: "?", 423: "r", 459: "×", 463: "s", 473: "5", 476: "c", 477: "3", 489: "2", 493: "a", 496: "8v", 501: "z", 503: "7", 517: "e", 523: "4x", 535: "y", 539: "k", 559: "=", 563: "g", 564: "−", 569: "+", 576: "69", 589: "bo", 591: "0", 596: "Lp", 601: "q", 604: "d", 605: "u", 625: "h", 631: "Fn", 639: "S", 649: "E", 657: "P", 661: "%", 681: "B", 683: "T", 704: "R", 707: "K", 723: "Y", 737: "Z", 743: "X", 747: "A", 760: "C", 795: "w", 809: "V", 817: "G", 824: "D", 829: "U", 839: "H", 843: "OQ", 860: "N", 915: "m", 1015: "M", 1112: "W" };

function byChar(table: Record<number, string>, space: number): Map<string, number> {
    const map = new Map([[' ', space / 1000]]);
    for (const [advance, chars] of Object.entries(table)) for (const c of chars) map.set(c, Number(advance) / 1000);
    return map;
}
const CAPS_EXACT = byChar(CAPS_ADVANCES, 250);
const SERIF_EXACT = byChar(SERIF_ADVANCES, 307);

/** The face's border each side, in px, as a phone lays it out. A browser snaps it to 1. */
export const PAID_FACE_BORDER = 1.5;
/** The ledger's side padding, both sides, in px. */
const LEDGER_PAD = 10;
/** The ledger gap and the colon's margin between the cube and the text, in px. */
const LEAD_CHROME = 5 + 1;

/**
 * The rows `line` takes at `size` on a small face of `width`, from each glyph's
 * own advance, and whether every word stays whole. `lead` is as in {@link paidLineFit}.
 */
export function paidLinePrintedRows(line: string, size: number, width: number, lead = 0, mode: CardTextMode = 'words', border = PAID_FACE_BORDER): { rows: number; whole: boolean } {
    const colon = (SERIF_EXACT.get(':') ?? 0) * size;
    const room = width - 2 * border - LEDGER_PAD - (lead ? lead - LEAD_PAD + LEAD_CHROME + colon : 0);
    const space = mode === 'glyphs' ? paidLineGap(size) : (SERIF_EXACT.get(' ') ?? 0) * size;
    let rows = 1;
    let used = 0;
    let whole = true;
    for (const word of line.split(' ').filter(Boolean)) {
        let w = 0;
        for (const run of paidLineRuns(word, mode)) {
            if (run.glyph) {
                w += GLYPH_EM * size + 2 * GLYPH_GAP;
                continue;
            }
            for (const c of run.text) {
                w += run.caps ? (CAPS_EXACT.get(c) ?? PAID_FACE_ADVANCE.caps) * size + PAID_CAPS_SPACING : (SERIF_EXACT.get(c) ?? PAID_FACE_ADVANCE.serif) * size;
            }
        }
        if (used > 0 && used + space + w > room) {
            rows += 1;
            used = 0;
        }
        if (w > room) {
            whole = false;
            rows += Math.ceil(w / room) - 1;
            used = w % room;
        } else {
            used += (used > 0 ? space : 0) + w;
        }
    }
    return { rows, whole };
}

/**
 * {@link paidLineFit}, then held to what the face really prints. A line that
 * prints inside {@link PAID_LINE_ROWS} rows at that size keeps it. One that
 * would be cut off takes the largest size from there down, by half px, whose
 * rows all stand in the ledger; small type stands more than three (`cap`).
 * No size goes under the face's floor: a line that stands at none keeps the
 * plain fit.
 */
export function paidLineFaceFit({ border, ...args }: Parameters<typeof paidLineFit>[0] & { border?: number }): { size: number; rows: number; cap?: number } {
    const fit = paidLineFit(args);
    const { width, line, mode = 'words', lead = 0 } = args;
    if (paidLinePrintedRows(line, fit.size, width, lead, mode, border).rows <= PAID_LINE_ROWS) return fit;
    const floor = args.measured ? PAID_LINE_MEASURED_FLOOR : PAID_LINE_FLOOR;
    for (let size = fit.size; size >= floor; size -= 0.5) {
        const { rows, whole } = paidLinePrintedRows(line, size, width, lead, mode, border);
        const cap = Math.floor(PAID_LEDGER_H / Math.round(size * PAID_LINE_LEADING));
        if (rows <= cap && whole) return { size, rows, cap };
    }
    return fit;
}

/**
 * Where the DISCARD a card cannot pay stands in its PAID line (`DISCARD 1`),
 * or null when the line can pay it or has none. The face strikes it through.
 */
export function struckDiscard(card: { face: { paidLine: string }; play?: { paidDiscard: unknown } }): { start: number; end: number } | null {
    if (!card.play?.paidDiscard) return null;
    const found = /\bDISCARD\b(?: \d+)?/.exec(card.face.paidLine);
    return found ? { start: found.index, end: found.index + found[0].length } : null;
}
