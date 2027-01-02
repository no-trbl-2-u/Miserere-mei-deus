/**
 * The numbers of a card face in the slate look: how thick its stone frame is
 * drawn, where the painting sits inside it, and an ink for a coloured mark that
 * still reads on the theme's stone. Pure.
 */

import { contrastOf, mixHex } from '@/theme/palette';

/** Points per pixel of the card piece: thin on a small face, never heavy on a large one. */
export function cardStoneScale(width: number): number {
    return Math.min(0.13, Math.max(0.065, width * 0.00072));
}

/** The face's own frame line: the stone takes its room, so nothing inside moves. */
export const FACE_LINE = 1.5;

/**
 * The painting's margins inside the face, so the stone window's edge frames it:
 * `side` beside the art, `top` under the name band, `bottom` over the PAID line.
 */
export function artWindow(width: number): { side: number; top: number; bottom: number } {
    const k = cardStoneScale(width);
    return { side: Math.max(0, 72 * k - FACE_LINE), top: 20 * k, bottom: 30 * k };
}

/**
 * `hue` where it reads on `ground` at `ratio`; else the nearest step from it
 * towards `words`, which is the theme's own readable ink there.
 */
export function legibleInk(hue: string, words: string, ground: string, ratio: number): string {
    for (let step = 0; step < 10; step += 1) {
        const ink = mixHex(hue, words, step / 10);
        if (contrastOf(ink, ground) >= ratio) return ink;
    }
    return words;
}
