/**
 * The two-column hazard screen as numbers: where the header, the road, each
 * card, the post, each die and CONFIRM go on a screen of a given size. Pure,
 * so a test can check that nothing overlaps and nothing is cut.
 *
 * The design is drawn at 390 by 844. A narrower screen scales it, a shorter
 * one shortens the road, and a card half never drops under a finger's height.
 */

import { ROAD_HEIGHT, ROAD_MIN_HEIGHT } from '../road/road.geometry';

const DESIGN_WIDTH = 390;
/** The widest the screen is drawn; a wider window centres it. */
const MAX_WIDTH = 520;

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
const MIN_SLOTS = 3;
const DIE = 28;
const DIE_SMALL = 22;
/** More dice than this and they are drawn small. */
const FULL_SIZE_DICE = 4;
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
    /** The road's own drawing height; taller than `road` only on a very short screen, which cuts its sky. */
    roadHeight: number;
    /** Card places by row. */
    left: Box[];
    right: Box[];
    /** The name's strip at the top of a card. */
    nameHeight: number;
    /** The width of the free half; the rest is the die half. */
    freeWidth: number;
    post: Box;
    slots: Box[];
    /** The face size of a die on the post. */
    dieSize: number;
    confirm: Box;
}

export interface HandCounts {
    left: number;
    right: number;
    dice: number;
}

export interface HandInsets {
    top: number;
    bottom: number;
}

/**
 * Fits the screen.
 *
 * Inputs: `width` and `height`, the screen; `counts`, the cards in each column
 * (undrawn ones too) and the dice on the post; `insets`, the phone's own bars.
 * Outputs: every box, in points from the screen's top left.
 */
export function handFit(width: number, height: number, counts: HandCounts, insets: HandInsets = { top: 0, bottom: 0 }): HandFit {
    const wide = Math.min(width, MAX_WIDTH);
    const s = wide / DESIGN_WIDTH;
    const x0 = (width - wide) / 2;
    const rows = Math.max(MIN_ROWS, counts.left, counts.right);
    const nameHeight = NAME * s;
    const cardHeight = nameHeight + Math.max(HALF_MIN, HALF * s);
    const cardsHeight = rows * cardHeight + (rows - 1) * GAP * s;

    const confirmHeight = Math.max(HALF_MIN, CONFIRM_HEIGHT * s);
    const confirmY = height - insets.bottom - FOOT * s - confirmHeight;
    const roadY = insets.top + HEADER * s;
    const room = confirmY - CONFIRM_GAP * s - cardsHeight - POST_RISE * s - roadY;
    const roadHeight = Math.min(ROAD_HEIGHT * s, Math.max(ROAD_MIN_HEIGHT * s, room));
    const roadBox = Math.min(roadHeight, Math.max(0, room));
    const cardsY = roadY + roadBox + POST_RISE * s;

    const place = (x: number) => (_: unknown, row: number): Box => ({
        x: x0 + x * s,
        y: cardsY + row * (cardHeight + GAP * s),
        width: CARD_WIDTH * s,
        height: cardHeight,
    });

    const post: Box = {
        x: x0 + POST_LEFT * s,
        y: cardsY - POST_RISE * s,
        width: POST_WIDTH * s,
        height: confirmY - CONFIRM_GAP * s - cardsY + POST_RISE * s,
    };
    const slotCount = Math.max(MIN_SLOTS, counts.dice);
    const step = (post.y + post.height - cardsY) / slotCount;
    const slots = Array.from({ length: slotCount }, (_, i): Box => ({
        x: post.x + 4 * s,
        y: cardsY + 2 * s + i * step,
        width: post.width - 8 * s,
        height: step - 5 * s,
    }));
    const dieSize = Math.min((counts.dice > FULL_SIZE_DICE ? DIE_SMALL : DIE) * s, (step - 2 * s) / DIE_TALL);

    return {
        scale: s,
        column: { x: x0, y: 0, width: wide, height },
        header: { x: x0, y: insets.top, width: wide, height: HEADER * s },
        road: { x: x0, y: roadY, width: wide, height: roadBox },
        roadHeight,
        left: Array.from({ length: counts.left }, place(CARD_INSET)),
        right: Array.from({ length: counts.right }, place(DESIGN_WIDTH - CARD_INSET - CARD_WIDTH)),
        nameHeight,
        freeWidth: CARD_WIDTH * s * FREE_SHARE,
        post,
        slots,
        dieSize,
        confirm: { x: x0 + CONFIRM_INSET * s, y: confirmY, width: wide - 2 * CONFIRM_INSET * s, height: confirmHeight },
    };
}

/** The die's box in a slot, centred on it. */
export function dieBox(slot: Box, size: number): Box {
    const width = size * DIE_WIDE;
    const height = size * DIE_TALL;
    return { x: slot.x + (slot.width - width) / 2, y: slot.y + (slot.height - height) / 2, width, height };
}
