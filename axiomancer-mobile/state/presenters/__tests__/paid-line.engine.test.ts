/**
 * The small face's PAID line: its typeface runs and its fit. The twelve sample
 * cards must each print whole, in at most three rows, on the 120pt hand
 * card (the measured widths behind the constants are in `paid-line.engine.ts`;
 * the browser run of the real face is the other half of this check).
 */

import { describe, expect, it } from '@jest/globals';

import { cardLibrary, lookupEffect, paidFaceLine } from '@mechanics';
import {
    PAID_CAPS_SPACING, PAID_FACE_ADVANCE, PAID_LINE_FLOOR, PAID_LINE_MEASURED_FLOOR, PAID_LINE_ROWS, PAID_LINE_SIZE, paidLineCube, paidLineFit, paidLineLead, paidLinePrintedRoom, paidLinePrintedRows, paidLineRoom, paidLineRows, paidLineRuns,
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


    /** A library card's PAID line, and the rows its real letters print on the hand card at a size. */
    const lineOf = (name: string) => paidFaceLine(cardLibrary.find((c) => c.name === name)!, lookupEffect);
    const printed = (line: string, size: number) => paidLinePrintedRows(line, size, paidLinePrintedRoom(HAND_W, LEAD, size));
    const handFit = (line: string) => paidLineFit({ width: HAND_W, line, lead: LEAD });

    it.each(SAMPLE)('%s has a size within the floor beside the die', (name) => {
        const fit = handFit(lineOf(name));
        expect(fit.size).toBeGreaterThanOrEqual(PAID_LINE_FLOOR);
        expect(fit.rows).toBeLessThanOrEqual(PAID_LINE_ROWS);
    });

    describe('the hand card, by its real letters', () => {
        it.each([['Briar Surge', 9], ['Shield Bash', 9], ['Shatter the Frost', 8.5]])(
            '%s would lose its last row at the full size, and prints whole at %d', (name, size) => {
                const line = lineOf(name);
                expect(paidLineRows(line, PAID_LINE_SIZE, paidLineRoom(HAND_W, LEAD))).toBeLessThanOrEqual(PAID_LINE_ROWS);
                expect(printed(line, PAID_LINE_SIZE)).toBeGreaterThan(PAID_LINE_ROWS);
                expect(handFit(line)).toEqual({ size, rows: 3 });
                expect(printed(line, size)).toBe(PAID_LINE_ROWS);
            });

        it('a line that no size down to the floor prints whole keeps its size', () => {
            expect(printed(lineOf('Cracking Swing'), PAID_LINE_FLOOR)).toBeGreaterThan(PAID_LINE_ROWS);
            expect(handFit(lineOf('Cracking Swing')).size).toBe(PAID_LINE_SIZE);
        });

        it('only a line that would be cut goes smaller, and it is then whole at the largest size that is', () => {
            let shrunk = 0;
            let capped = 0;
            for (const card of cardLibrary) {
                const line = paidFaceLine(card, lookupEffect);
                const estimate = [10, 9, 8].find((z) => paidLineRows(line, z, paidLineRoom(HAND_W, LEAD)) <= PAID_LINE_ROWS) ?? PAID_LINE_FLOOR;
                const { size, cap } = handFit(line);
                if (cap) {
                    capped += 1;
                    // The fourth row, a REFLECT line's alone.
                    expect(line).toMatch(/REFLECT \d+% for \d+ turns/);
                    expect(printed(line, size)).toBeLessThanOrEqual(cap);
                    continue;
                }
                if (size === estimate) continue;
                shrunk += 1;
                expect(size).toBeLessThan(estimate);
                expect(printed(line, estimate)).toBeGreaterThan(PAID_LINE_ROWS);
                expect(printed(line, size)).toBeLessThanOrEqual(PAID_LINE_ROWS);
                expect(printed(line, size + 0.5)).toBeGreaterThan(PAID_LINE_ROWS);
            }
            expect(shrunk).toBeGreaterThan(0);
            expect(capped).toBeGreaterThan(0);
        });

        it('a REFLECT line still cut in three rows stands a fourth', () => {
            expect(handFit(lineOf('Riposte'))).toEqual({ size: 8.5, rows: 4, cap: 4 });
        });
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

    describe('a narrow face holds a REFLECT line in as many rows as its ledger does', () => {
        const barb = 'DISCARD 1. DEAL 3, REFLECT 75% for 2 turns';
        const riposte = 'GUARD 6, REFLECT 50% for 2 turns if the foe attacks';
        const shell = 'GUARD 6, REFLECT 50% for 2 turns';
        const narrowFit = (line: string, width: number) => paidLineFit({ width, line, lead: paidLineLead(paidLineCube(width < 112)), measured: true });

        it.each([
            [barb, 80, { size: 6.5, rows: 5, cap: 5 }],
            [barb, 92, { size: 6.5, rows: 4, cap: 5 }],
            [riposte, 80, { size: 6.5, rows: 5, cap: 5 }],
            [riposte, 92, { size: 6.5, rows: 4, cap: 5 }],
            [riposte, 100, { size: 6.5, rows: 4, cap: 5 }],
            [shell, 80, { size: 6.5, rows: 4, cap: 5 }],
        ])('%s at %ipx', (line, width, fit) => {
            expect(narrowFit(line, width)).toEqual(fit);
        });

        it.each([[barb, 100], [barb, 111], [barb, 112], [riposte, 111], [riposte, 112], [shell, 92]])(
            '%s at %ipx already prints in three rows and takes no cap', (line, width) => {
                expect(narrowFit(line, width).cap).toBeUndefined();
            });

        it('a line with no REFLECT turns takes no cap', () => {
            expect(narrowFit('Start of your turn: REFLECT 15%', 80).cap).toBeUndefined();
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

describe('programHeadline: a multiple of a board number', () => {
    it('"HEAL 3× the VITAE you lost" headlines HEAL varies, not the SACRIFICE that pays for it', () => {
        expect(programHeadline('SACRIFICE 10, HEAL 3× the VITAE you lost this turn. EXILE')).toEqual({ keyword: 'HEAL', value: 'varies' });
    });

    it('a plain HEAL number still headlines as before', () => {
        expect(programHeadline('SACRIFICE 5, HEAL 12 at the start of your next turn')).toEqual({ keyword: 'HEAL', value: '12' });
    });
});
