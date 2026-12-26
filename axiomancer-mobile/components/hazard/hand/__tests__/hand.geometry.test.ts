/**
 * The two-column screen's fit: on the two phones the design names, on a small
 * one and in a wide window, every opening's cards, dice, header and CONFIRM
 * stand apart from each other and inside the screen.
 */

import { describe, expect, it } from '@jest/globals';

import { createHazardPuzzleSession } from '@mechanics';

import { handColumns } from '@/state/presenters/hazard-hand.engine';

import { HAND_CASES } from '../hand.cases';
import { dieBox, HALF_MIN, handFit, type Box, type HandCounts, type HandInsets } from '../hand.geometry';

const SCREENS: readonly (readonly [string, number, number, HandInsets?])[] = [
    ['390 by 844', 390, 844],
    ['390 by 844 with a notch and a bar', 390, 844, { top: 47, bottom: 34 }],
    ['360 by 740', 360, 740],
    ['320 by 568', 320, 568],
    ['412 by 915', 412, 915],
    ['a desktop window', 1280, 800],
];
/** Rounding slack, in points. */
const SLACK = 0.01;
const inside = (a: Box, b: Box) =>
    a.x >= b.x - SLACK && a.y >= b.y - SLACK && a.x + a.width <= b.x + b.width + SLACK && a.y + a.height <= b.y + b.height + SLACK;
const apart = (a: Box, b: Box) =>
    a.x + a.width <= b.x + SLACK || b.x + b.width <= a.x + SLACK || a.y + a.height <= b.y + SLACK || b.y + b.height <= a.y + SLACK;

const countsOf = (id: string): HandCounts => {
    const { layout } = HAND_CASES.find((c) => c.id === id)!;
    const { left, right } = handColumns(layout, []);
    return { left: left.length, right: right.length, dice: createHazardPuzzleSession(layout, layout.route).board.dice.length };
};

describe.each(SCREENS)('on %s', (_name, width, height, insets) => {
    it.each(HAND_CASES.map((c) => [c.id]))('%s: nothing overlaps and nothing is cut (341 A10)', (id) => {
        const counts = countsOf(id);
        const fit = handFit(width, height, counts, insets);
        const dice = fit.slots.map((slot) => dieBox(slot, fit.dieSize));
        const cards = [...fit.left, ...fit.right];
        const blocks = [fit.header, fit.road, ...cards, fit.post, fit.confirm];
        const screen: Box = { x: 0, y: insets?.top ?? 0, width, height: height - (insets?.top ?? 0) - (insets?.bottom ?? 0) };
        for (const b of blocks) expect(inside(b, screen)).toBe(true);
        blocks.forEach((a, i) => blocks.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));
        dice.forEach((a, i) => dice.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));
        for (const d of dice) for (const c of cards) expect(apart(d, c)).toBe(true);
        expect(dice.length).toBeGreaterThanOrEqual(counts.dice);
    });

    it('a half is never under a finger\'s height', () => {
        const fit = handFit(width, height, { left: 4, right: 3, dice: 3 }, insets);
        for (const c of [...fit.left, ...fit.right]) expect(c.height - fit.nameHeight).toBeGreaterThanOrEqual(HALF_MIN - SLACK);
        expect(fit.confirm.height).toBeGreaterThanOrEqual(HALF_MIN);
    });
});

describe('the design at 390 by 844', () => {
    const four = handFit(390, 844, { left: 4, right: 3, dice: 4 });

    it('draws the picture\'s own sizes', () => {
        expect(four.left[0]).toEqual({ x: 5, y: 487, width: 168, height: 65 });
        expect(four.right[0]!.x).toBe(217);
        expect(four.road.height).toBe(430);
        expect(four.dieSize).toBe(28);
    });

    it('five and six dice are smaller, and seven still stand apart', () => {
        expect(handFit(390, 844, { left: 4, right: 3, dice: 6 }).dieSize).toBe(22);
        const seven = handFit(390, 844, { left: 4, right: 3, dice: 7 });
        expect(seven.slots).toHaveLength(7);
        expect(seven.dieSize).toBeGreaterThan(20);
    });
});
