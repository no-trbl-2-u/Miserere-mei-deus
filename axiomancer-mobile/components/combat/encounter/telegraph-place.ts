/**
 * Where a `phases` foe's sign sits, and where its slip hangs under it.
 *
 * The sign rides the foe's own width-capped box, centred on the board, so both
 * the pane (which draws the sign) and the board (which draws the slip above
 * the runes and the staged cards) work from these numbers.
 */

/** The foe's box: a share of the board's width, capped (a boss's cap is wider). */
export const TELEGRAPH_BOX_SHARE = 0.78;
export const TELEGRAPH_BOX_MAX = 380;
export const TELEGRAPH_BOX_MAX_BOSS = 460;
/** The sign's inset from the box's top right corner. */
export const TELEGRAPH_PAD_RIGHT = 18;
export const TELEGRAPH_PAD_TOP = 10;
/** The sign's diameter. */
export const SIGN_SIZE = 56;

/** The slip's widest extent, and the least room it leaves at the right edge. */
export const SLIP_W = 262;
export const SLIP_EDGE = 12;
/** Room kept at the left for the signature runes. */
export const SLIP_LEFT_CLEAR = 82;
/** From the sign's foot to the slip's top; its point fills the gap. */
export const SLIP_GAP = 9;
/** How far the slip runs past the sign's centre, to the right. */
const SLIP_PAST_SIGN = 73;

/**
 * The slip's place across the board: its left edge, its width and where its
 * point sits along it (from the slip's own left edge).
 *
 * @example slipPlace(390, false) // { left: 112, width: 262, point: 189 }
 */
export function slipPlace(boardW: number, boss: boolean): { left: number; width: number; point: number } {
    const box = Math.min(boardW * TELEGRAPH_BOX_SHARE, boss ? TELEGRAPH_BOX_MAX_BOSS : TELEGRAPH_BOX_MAX);
    const signX = (boardW + box) / 2 - TELEGRAPH_PAD_RIGHT - SIGN_SIZE / 2;
    const width = Math.min(SLIP_W, boardW - SLIP_LEFT_CLEAR - SLIP_EDGE);
    const right = Math.min(boardW - SLIP_EDGE, signX + SLIP_PAST_SIGN);
    const left = right - width;
    return { left, width, point: signX - left };
}
