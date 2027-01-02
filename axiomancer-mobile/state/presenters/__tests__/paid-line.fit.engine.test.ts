/**
 * Every library card's PAID face line prints whole on the small face: at the
 * size `paidLineFit` picks for the 120-wide hand card, beside the stance die and
 * its colon, its real letters take at most `PAID_LINE_ROWS` rows (or the fourth
 * row a REFLECT line may stand), at base and every upgraded level, in both text
 * modes. A future long line fails here, naming the card, instead of printing
 * cut on screen.
 *
 * Rows are counted from the font files' advances (`paidLinePrintedRows`); jest
 * cannot lay text out, so the browser run of the face is the other half.
 */

import { describe, expect, it } from '@jest/globals';

import { cardLibrary, getUpgradedCardById, lookupEffect, paidFaceLine, upgradeLimit } from '@mechanics';
import type { Card } from '@mechanics';
import {
    PAID_LINE_ROWS, paidLineCube, paidLineFit, paidLineLead, paidLinePrintedRoom, paidLinePrintedRows,
} from '@/state/presenters/paid-line.engine';
import type { CardTextMode } from '@/state/settings';

const HAND_W = 120;
const LEAD = paidLineLead(paidLineCube(false));
const MODES: readonly CardTextMode[] = ['words', 'glyphs'];

/**
 * The cards whose line no size down to the floor prints whole, each parked for T
 * (the wording cannot shorten inside the voice, `docs/card-voice.md`, without
 * a new word or a changed effect). This is the only way past the test, and
 * it fails once a listed card fits, so the list only shrinks.
 */
const PARKED_FOR_T: Readonly<Record<string, string>> = {
    'Feeding Mark': 'four rows at the floor; waits on the keyword T is designing for the foe-loses-VITAE heal',
};

interface Printed { name: string; level: number; line: string }

function printedLines(): Printed[] {
    const out: Printed[] = [];
    for (const base of cardLibrary) {
        for (let level = 0; level <= upgradeLimit(base); level++) {
            const card: Card | undefined = level === 0 ? base : getUpgradedCardById(base.id + '+'.repeat(level));
            if (card) out.push({ name: base.name, level, line: paidFaceLine(card, lookupEffect) });
        }
    }
    return out;
}

/** Names of the cards with a line over the rows, with the worst case. */
function overRows(): Map<string, string> {
    const over = new Map<string, string>();
    for (const { name, level, line } of printedLines()) {
        for (const mode of MODES) {
            const { size, cap } = paidLineFit({ width: HAND_W, line, mode, lead: LEAD });
            const rows = paidLinePrintedRows(line, size, paidLinePrintedRoom(HAND_W, LEAD, size), mode);
            if (rows > (cap ?? PAID_LINE_ROWS) && !over.has(name)) over.set(name, `${rows} rows at ${size}px, level ${level} in ${mode}: ${line}`);
        }
    }
    return over;
}

describe('every PAID face line fits the small face', () => {
    it('covers the whole library', () => {
        const expected = cardLibrary.reduce((n, card) => n + upgradeLimit(card) + 1, 0);
        expect(printedLines().length).toBe(expected);
    });

    it('prints every line whole, at every level and in both modes', () => {
        const unparked = [...overRows()].filter(([name]) => !(name in PARKED_FOR_T)).map(([name, why]) => `${name}: ${why}`);
        expect(unparked).toEqual([]);
    });

    it('lists no parked card that now fits', () => {
        const over = overRows();
        expect(Object.keys(PARKED_FOR_T).filter((name) => !over.has(name))).toEqual([]);
    });
});
