/**
 * The two-column screen's fit: on the two phones the design names, on a small
 * one and in a wide window, every opening's cards, dice, header and CONFIRM
 * stand apart from each other and inside the screen.
 */

import { describe, expect, it } from '@jest/globals';

import { createHazardPuzzleSession } from '@mechanics';

import { handColumns, selectHazardPost } from '@/state/presenters/hazard-hand.engine';
import { hazardDieVM } from '@/state/presenters/hazard.engine';

import { HAND_CASES } from '../hand.cases';
import { columnBoxes, dieBox, HALF_MIN, handFit, postFit, STACK_LABEL, type Box, type HandInsets } from '../hand.geometry';

const SCREENS: readonly (readonly [string, number, number, HandInsets?])[] = [
    ['390 by 844', 390, 844],
    ['390 by 844 with a notch and a bar', 390, 844, { top: 47, bottom: 34 }],
    ['360 by 740', 360, 740],
    ['320 by 568', 320, 568],
    ['375 by 667', 375, 667],
    ['412 by 915', 412, 915],
    ['a desktop window', 1280, 800],
    ['a short desktop window', 1280, 720],
];
/** Rounding slack, in points. */
const SLACK = 0.01;
const inside = (a: Box, b: Box) =>
    a.x >= b.x - SLACK && a.y >= b.y - SLACK && a.x + a.width <= b.x + b.width + SLACK && a.y + a.height <= b.y + b.height + SLACK;
const apart = (a: Box, b: Box) =>
    a.x + a.width <= b.x + SLACK || b.x + b.width <= a.x + SLACK || a.y + a.height <= b.y + SLACK || b.y + b.height <= a.y + SLACK;

const openingOf = (id: string) => {
    const { layout } = HAND_CASES.find((c) => c.id === id)!;
    const { left, right } = handColumns(layout, []);
    const post = selectHazardPost(createHazardPuzzleSession(layout, layout.route).board.dice.map(hazardDieVM));
    return { left: left.length, right: right.length, places: post.length, stacked: post.some((p) => p.count > 1) };
};
const open = (n: number) => Array.from({ length: n }, () => false);

describe.each(SCREENS)('on %s', (_name, width, height, insets) => {
    it.each(HAND_CASES.map((c) => [c.id]))('%s: nothing overlaps and nothing is cut (341 A10)', (id) => {
        const deal = openingOf(id);
        const fit = handFit(width, height, Math.max(deal.left, deal.right), insets);
        const post = postFit(fit, deal.places, deal.stacked);
        const dice = post.slots.map((slot) => dieBox(slot, post.dieSize, deal.stacked ? STACK_LABEL * fit.scale : 0));
        const cards = [...columnBoxes(fit, 'left', open(deal.left)), ...columnBoxes(fit, 'right', open(deal.right))];
        const screen: Box = { x: 0, y: insets?.top ?? 0, width, height: height - (insets?.top ?? 0) - (insets?.bottom ?? 0) };
        const fixed = [fit.header, fit.road, fit.cards, fit.confirm];
        for (const b of [...fixed, fit.post, ...dice]) expect(inside(b, screen)).toBe(true);
        const clear = (boxes: readonly Box[]) => boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));
        clear(fixed);
        clear([...cards, fit.post]);
        clear(dice);
        for (const d of dice) for (const c of cards) expect(apart(d, c)).toBe(true);
        expect(post.dieSize).toBeGreaterThan(12);
        // A hazard written so far never scrolls.
        if (deal.left + deal.right <= 7) for (const c of cards) expect(inside(c, fit.cards)).toBe(true);
    });

    it('a half is never under a finger\'s height', () => {
        const fit = handFit(width, height, 4, insets);
        expect(fit.cardHeight - fit.nameHeight).toBeGreaterThanOrEqual(HALF_MIN - SLACK);
        expect(fit.confirm.height).toBeGreaterThanOrEqual(HALF_MIN);
    });
});

describe('a window wider than it is tall', () => {
    it('is drawn no wider than its height allows, and never narrower than the design', () => {
        const widths = ([[1280, 1000], [1280, 800], [1280, 706], [1280, 500], [390, 600]] as const).map(([w, h]) => handFit(w, h, 4).column.width);
        expect(widths.map(Math.round)).toEqual([520, 442, 390, 390, 390]);
    });

    it.each([500, 430, 360])('at 1280 by %i two cards to a side still show, over CONFIRM and under the header', (height) => {
        const fit = handFit(1280, height, 4);
        const boxes = columnBoxes(fit, 'left', open(2));
        expect(boxes.every((b) => inside(b, fit.cards))).toBe(true);
        expect(fit.road.height).toBeGreaterThanOrEqual(0);
        expect(fit.cards.y + fit.cards.height).toBeLessThan(fit.confirm.y);
        expect(fit.post.height).toBeGreaterThan(0);
    });
});

describe('a hand bigger than any written (341 A15)', () => {
    const table = (cards: number) => {
        const { left, right } = openingOf(cards === 12 ? 'crowd' : 'crowd-13');
        const fit = handFit(390, 844, Math.max(left, right));
        return { left, right, fit, boxes: [...columnBoxes(fit, 'left', open(left)), ...columnBoxes(fit, 'right', open(right))] };
    };

    it('twelve open cards shorten the road and all show', () => {
        const { left, right, fit, boxes } = table(12);
        expect([left, right]).toEqual([6, 6]);
        expect(fit.road.height).toBeLessThan(430);
        expect(boxes.every((b) => inside(b, fit.cards))).toBe(true);
    });

    it('thirteen leave the road as it is and run past the foot, so they scroll', () => {
        const { fit, boxes } = table(13);
        expect(fit.road).toEqual(table(12).fit.road);
        expect(boxes.some((b) => !inside(b, fit.cards))).toBe(true);
    });

    it('ten dice take a place for each colour', () => {
        const { layout } = HAND_CASES.find((c) => c.id === 'crowd')!;
        const post = selectHazardPost(createHazardPuzzleSession(layout, layout.route).board.dice.map(hazardDieVM));
        expect(post.map((p) => [p.key, p.count])).toEqual([['red', 3], ['blue', 2], ['purple', 1], ['gold', 3], ['hex', 1]]);
    });
});

describe('a folded card and a used die leave no gap (341 A14)', () => {
    const fit = handFit(390, 844, 4);

    it('the cards under a folded one move up by what it gave back', () => {
        const flat = columnBoxes(fit, 'left', [false, false, false]);
        const folded = columnBoxes(fit, 'left', [false, true, false]);
        expect(folded[0]).toEqual(flat[0]);
        expect(folded[1]!.height).toBe(28);
        expect(flat[2]!.y - folded[2]!.y).toBe(65 - 28);
    });

    it('the slots stay together from the top, one for each die', () => {
        const [three, two] = [postFit(fit, 3, false), postFit(fit, 2, false)];
        expect(two.slots).toEqual(three.slots.slice(0, 2));
        expect(postFit(fit, 0, false).slots).toEqual([]);
    });
});

describe('the design at 390 by 844', () => {
    const fit = handFit(390, 844, 4);

    it('draws the picture\'s own sizes', () => {
        expect(columnBoxes(fit, 'left', [false])[0]).toEqual({ x: 5, y: 487, width: 168, height: 65 });
        expect(fit.columns.right).toBe(217);
        expect(fit.road.height).toBe(430);
    });

    it('up to four dice are full size, five and six smaller', () => {
        expect([1, 4, 5, 6].map((n) => postFit(fit, n, false).dieSize)).toEqual([28, 28, 22, 22]);
    });
});
