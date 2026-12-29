/**
 * The small face's PAID line: its typeface runs and its fit. The twelve sample
 * cards must each take at most three rows at the full 10pt on the 120pt hand
 * card (the measured widths behind the constants are in `paid-line.engine.ts`;
 * the browser run of the real face is the other half of this check).
 */

import { describe, expect, it } from '@jest/globals';

import { cardLibrary, lookupEffect, paidFaceLine } from '@mechanics';
import {
    PAID_CAPS_SPACING, PAID_FACE_ADVANCE, PAID_LINE_FLOOR, PAID_LINE_MEASURED_FLOOR, PAID_LINE_ROWS, PAID_LINE_SIZE, PAID_LEDGER_H, PAID_LINE_LEADING, paidLineCube, paidLineFaceFit, paidLineFit, paidLineLead, paidLinePrintedRows, paidLineRoom, paidLineRows, paidLineRuns,
} from '@/state/presenters/paid-line.engine';
import { programHeadline } from '@/state/presenters/card-program.engine';

const SAMPLE = [
    'Burn Together', 'Encase in Ice', 'Strike the Burning', 'Shatter the Frost', 'Weight of Grace', 'Shield Bash',
    'Cracking Swing', 'Open Vein', 'Double-Edged', 'Bloodletting', 'Cornered', 'Callus',
];
const HAND_W = 120;

describe('paidLineRuns', () => {
    it('sets keywords, numbers and X in capitals and the logic words in serif', () => {
        expect(paidLineRuns('DEAL 6 or 14 at half your VITAE')).toEqual([
            { text: 'DEAL', caps: true }, { text: ' ', caps: false }, { text: '6', caps: true },
            { text: ' or ', caps: false }, { text: '14', caps: true }, { text: ' at half your ', caps: false },
            { text: 'VITAE', caps: true },
        ]);
        expect(paidLineRuns('VULNERABLE 75% for 2 turns').map((r) => r.text)).toContain('75%');
        expect(paidLineRuns("DEAL 2× foe's MERCY").find((r) => r.text === '2×')?.caps).toBe(true);
    });

    it('never loses or reorders text', () => {
        for (const card of cardLibrary) {
            const line = paidFaceLine(card, lookupEffect);
            expect(paidLineRuns(line).map((r) => r.text).join('')).toBe(line);
        }
    });
});

/** The lead a hand card's line sits beside: its die and colon. */
const LEAD = paidLineLead(paidLineCube(false));

describe('paidLineFit', () => {
    it('the text room is the card less its border and ledger padding', () => {
        expect(paidLineRoom(HAND_W)).toBe(107);
    });

    it('the die and its colon lead the line, and their width comes out of the room', () => {
        expect(paidLineLead(paidLineCube(false))).toBe(24);
        expect(paidLineLead(paidLineCube(true))).toBe(22);
        expect(paidLineRoom(HAND_W, paidLineLead(paidLineCube(false)))).toBe(83);
    });


    it.each(SAMPLE)('%s prints its whole PAID line beside the die in at most three rows', (name) => {
        const card = cardLibrary.find((c) => c.name === name)!;
        const line = paidFaceLine(card, lookupEffect);
        const fit = paidLineFit({ width: HAND_W, line, lead: LEAD });
        expect(fit.size).toBe(PAID_LINE_SIZE);
        expect(fit.rows).toBeLessThanOrEqual(PAID_LINE_ROWS);
    });

    describe('VULNERABLE 25% for 2 turns by face width', () => {
        const line = 'VULNERABLE 25% for 2 turns';
        const fit = (width: number, measured: boolean) => paidLineFit({ width, line, lead: paidLineLead(paidLineCube(width < 112)), measured });

        it.each([
            [100, 7.5, 2],
            [92, 6.5, 2],
            [112, 8.5, 2],
        ])('a measured %ipx face prints it at %ipx in %i rows', (width, size, rows) => {
            expect(fit(width, true)).toEqual({ size, rows });
        });

        it('the 92px face holds the keyword inside its room at the chosen size', () => {
            const { size } = fit(92, true);
            const room = paidLineRoom(92, paidLineLead(paidLineCube(true)));
            expect(size).toBeGreaterThanOrEqual(PAID_LINE_MEASURED_FLOOR);
            expect(10 * (PAID_FACE_ADVANCE.caps * size + PAID_CAPS_SPACING)).toBeLessThanOrEqual(room);
        });

        it('the 120px hand face keeps the unmeasured estimate at the full size', () => {
            expect(fit(120, false)).toEqual({ size: 10, rows: 2 });
        });
    });

    it('a line too long for three rows shrinks, floored', () => {
        const long = 'Spend all your INFERNO, BLIZZARD 2 for each INFERNO spent, INFERNO 2 for each INFERNO spent (foe only). EXILE';
        const fit = paidLineFit({ width: HAND_W, line: long });
        expect(fit.size).toBeLessThan(PAID_LINE_SIZE);
        expect(fit.size).toBeGreaterThanOrEqual(PAID_LINE_FLOOR);
        expect(paidLineFit({ width: 92, line: long }).size).toBe(PAID_LINE_FLOOR);
    });

    it('counts a short line as one row and a wide word across the rows it breaks over', () => {
        expect(paidLineRows('DEAL 5', 10, 107)).toBe(1);
        expect(paidLineRows('SUPERCALIFRAGILISTICEXPIALIDOCIOUSLYLONGWORD', 10, 40)).toBeGreaterThan(1);
    });
});

describe('paidLineFaceFit on the hand card', () => {
    const lineOf = (name: string) => paidFaceLine(cardLibrary.find((c) => c.name === name)!, lookupEffect);
    const fit = (line: string) => paidLineFaceFit({ width: HAND_W, line, lead: LEAD });

    it.each([['Mirror Barb'], ['Riposte']])('%s is cut off at the full size, so it shrinks until every row stands in the ledger', (name) => {
        const line = lineOf(name);
        expect(paidLinePrintedRows(line, PAID_LINE_SIZE, HAND_W, LEAD).rows).toBeGreaterThan(PAID_LINE_ROWS);
        const { size, cap } = fit(line);
        expect(size).toBe(8.5);
        const { rows } = paidLinePrintedRows(line, size, HAND_W, LEAD);
        expect(rows).toBeLessThanOrEqual(cap!);
        expect(rows * Math.round(size * PAID_LINE_LEADING)).toBeLessThanOrEqual(PAID_LEDGER_H);
    });

    it('a line that already prints in three rows keeps the size it had', () => {
        for (const card of cardLibrary) {
            const line = paidFaceLine(card, lookupEffect);
            const plain = paidLineFit({ width: HAND_W, line, lead: LEAD });
            if (paidLinePrintedRows(line, plain.size, HAND_W, LEAD).rows <= PAID_LINE_ROWS) expect(fit(line)).toEqual(plain);
        }
    });

    // The one line a 92px face cannot hold: too long even at the floor size.
    it.each<[number, 'words' | 'glyphs', string[]]>([
        [92, 'words', ['Feeding Mark']], [100, 'words', []], [HAND_W, 'words', []], [HAND_W, 'glyphs', []], [140, 'words', []],
    ])('a %ipx face in %s cuts off only %j', (width, mode, expected) => {
        const lead = paidLineLead(paidLineCube(width < 112));
        const cut = cardLibrary.filter((card) => {
            const line = paidFaceLine(card, lookupEffect);
            const { size, cap } = paidLineFaceFit({ width, line, mode, lead, measured: width < HAND_W });
            return paidLinePrintedRows(line, size, width, lead, mode).rows > (cap ?? PAID_LINE_ROWS);
        });
        expect(cut.map((c) => c.name)).toEqual(expected);
    });
});

describe('programHeadline: a multiple of a board number', () => {
    it('"HEAL 3× the VITAE you lost" headlines HEAL varies, not the SACRIFICE that pays for it', () => {
        expect(programHeadline('SACRIFICE 10, HEAL 3× the VITAE you lost this turn. EXILE')).toEqual({ keyword: 'HEAL', value: 'varies' });
    });

    it('a plain HEAL number still headlines as before', () => {
        expect(programHeadline('SACRIFICE 5, HEAL 12 at the start of your next turn')).toEqual({ keyword: 'HEAL', value: '12' });
    });
});
