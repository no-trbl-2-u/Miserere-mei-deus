/**
 * The two-column hazard screen as numbers: where the header, the road, each
 * card, the post, each die and CONFIRM go on a screen of a given size. Pure,
 * so a test can check that nothing overlaps and nothing is cut.
 *
 * The design is drawn at 390 by 844. A narrower screen scales it, a wider one
 * scales it only as far as its height allows, a shorter one shortens the road,
 * and a card half never drops under a finger's height.
 */

import { ROAD_HEIGHT, ROAD_MIN_HEIGHT } from '../road/road.geometry';

/** The least of the road that shows, so twelve open cards fit under it at 390 by 844. Past that the cards scroll. */
const ROAD_SHOWN = 294;
/** The least of it on a short screen, down from the light, so four open cards to a side still fit. */
const ROAD_LEAST = 230;
/** A folded card's one line. */
const FOLD = 28;

const DESIGN_WIDTH = 390;
/** The widest the screen is drawn; a wider window centres it. */
const MAX_WIDTH = 520;
/** The height the design needs at full road and four cards to a side; a window under it is not drawn wider than the design. */
const WIDE_HEIGHT = 706;

const HEADER = 48;
/** The post starts this far above the cards, where he stands on it. */
const POST_RISE = 9;
const NAME = 18;
const HALF = 47;
/** The least height of a half, in points on the screen. */
export const HALF_MIN = 44;
const GAP = 4;
const CARD_WIDTH = 168;
const CARD_INSET = 5;
const FREE_SHARE = 0.45;
const POST_LEFT = 176;
const POST_WIDTH = 38;
const CONFIRM_GAP = 7;
const CONFIRM_HEIGHT = 50;
const CONFIRM_INSET = 20;
const FOOT = 26;
/** A column always has room for this many cards. */
const MIN_ROWS = 4;
/** And for this many at the very least, whatever is left of the road. */
const LEAST_ROWS = 2;
const MIN_SLOTS = 3;
const DIE = 28;
const DIE_SMALL = 22;
/** More dice than this and they are drawn small. */
const FULL_SIZE_DICE = 4;
const MOST_DICE = 6;
/** One stack for each colour a die can be, the blank one too. */
const MOST_STACKS = 5;
/** The height of a stack's count. */
export const STACK_LABEL = 14;
/** A drawn die is this much taller than its face (its top and its shadow). */
export const DIE_TALL = 1.5;
export const DIE_WIDE = 1.32;

export interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface HandFit {
    /** Points on the screen for one point of the design. */
    scale: number;
    /** The whole screen's column, centred in a wider window. */
    column: Box;
    header: Box;
    road: Box;
    /** The road's own drawing height; a little taller than `road` at its shortest, which cuts its sky. */
    roadHeight: number;
    /** Where the cards show, from the post's top to CONFIRM. Cards that run past its foot scroll. */
    cards: Box;
    /** The left edge of each column. */
    columns: { left: number; right: number };
    cardWidth: number;
    cardHeight: number;
    foldHeight: number;
    gap: number;
    /** The first card's top. */
    cardsTop: number;
    /** The name's strip at the top of a card. */
    nameHeight: number;
    /** The width of the free half; the rest is the die half. */
    freeWidth: number;
    post: Box;
    confirm: Box;
}

export interface HandInsets {
    top: number;
    bottom: number;
}

/**
 * Fits the screen. It reads the cards dealt and undrawn alike, all of them
 * open, so nothing but the cards themselves moves while a hazard is played.
 *
 * Inputs: `width` and `height`, the screen; `rows`, the longer column's cards;
 * `insets`, the phone's own bars.
 * Outputs: every fixed box, in points from the screen's top left.
 */
export function handFit(width: number, height: number, rows: number, insets: HandInsets = { top: 0, bottom: 0 }): HandFit {
    const wide = Math.min(width, MAX_WIDTH, Math.max(DESIGN_WIDTH, (height * DESIGN_WIDTH) / WIDE_HEIGHT));
    const s = wide / DESIGN_WIDTH;
    const x0 = (width - wide) / 2;
    const nameHeight = NAME * s;
    const cardHeight = nameHeight + Math.max(HALF_MIN, HALF * s);
    const gap = GAP * s;
    const stack = (n: number) => n * cardHeight + (n - 1) * gap;

    const confirmHeight = Math.max(HALF_MIN, CONFIRM_HEIGHT * s);
    const confirmY = height - insets.bottom - FOOT * s - confirmHeight;
    const roadY = insets.top + HEADER * s;
    const cardsEnd = confirmY - CONFIRM_GAP * s;
    const room = cardsEnd - POST_RISE * s - roadY;
    const least = Math.min(Math.max(ROAD_LEAST * s, Math.min(ROAD_SHOWN * s, room - stack(MIN_ROWS))), Math.max(0, room - stack(LEAST_ROWS)));
    const roadShown = Math.min(ROAD_HEIGHT * s, Math.max(least, room - stack(Math.max(MIN_ROWS, rows))));
    const post: Box = { x: x0 + POST_LEFT * s, y: roadY + roadShown, width: POST_WIDTH * s, height: cardsEnd - roadY - roadShown };

    return {
        scale: s,
        column: { x: x0, y: 0, width: wide, height },
        header: { x: x0, y: insets.top, width: wide, height: HEADER * s },
        road: { x: x0, y: roadY, width: wide, height: roadShown },
        roadHeight: Math.max(ROAD_MIN_HEIGHT * s, roadShown),
        cards: { x: x0, y: post.y, width: wide, height: post.height },
        columns: { left: x0 + CARD_INSET * s, right: x0 + (DESIGN_WIDTH - CARD_INSET - CARD_WIDTH) * s },
        cardWidth: CARD_WIDTH * s,
        cardHeight,
        foldHeight: FOLD * s,
        gap,
        cardsTop: post.y + POST_RISE * s,
        nameHeight,
        freeWidth: CARD_WIDTH * s * FREE_SHARE,
        post,
        confirm: { x: x0 + CONFIRM_INSET * s, y: confirmY, width: wide - 2 * CONFIRM_INSET * s, height: confirmHeight },
    };
}

/** A column's cards from the top, each folded one a line high, so those under it move up. */
export function columnBoxes(fit: HandFit, side: 'left' | 'right', folded: readonly boolean[]): Box[] {
    let y = fit.cardsTop;
    return folded.map((fold) => {
        const height = fold ? fit.foldHeight : fit.cardHeight;
        const box = { x: fit.columns[side], y, width: fit.cardWidth, height };
        y += height + fit.gap;
        return box;
    });
}

export interface PostFit {
    slots: Box[];
    /** The face size of a die. */
    dieSize: number;
}

/**
 * The post's slots, one for each place, close together from the top: up to
 * four at full size, five or six smaller. `stacked` leaves room under each die
 * for its count.
 */
export function postFit(fit: HandFit, places: number, stacked: boolean): PostFit {
    const s = fit.scale;
    const small = stacked || places > FULL_SIZE_DICE;
    const step = (fit.post.y + fit.post.height - fit.cardsTop) / (stacked ? MOST_STACKS : places > FULL_SIZE_DICE ? Math.max(MOST_DICE, places) : Math.max(MIN_SLOTS, places));
    const label = stacked ? STACK_LABEL * s : 0;
    return {
        slots: Array.from({ length: places }, (_, i): Box => ({
            x: fit.post.x + 4 * s,
            y: fit.cardsTop + 2 * s + i * step,
            width: fit.post.width - 8 * s,
            height: step - 5 * s,
        })),
        dieSize: Math.min((small ? DIE_SMALL : DIE) * s, (step - 5 * s - label) / DIE_TALL),
    };
}

/** The die's box in a slot, centred on it; `label` is kept free at the slot's foot. */
export function dieBox(slot: Box, size: number, label = 0): Box {
    const width = size * DIE_WIDE;
    const height = size * DIE_TALL;
    return { x: slot.x + (slot.width - width) / 2, y: slot.y + (slot.height - label - height) / 2, width, height };
}
