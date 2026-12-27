/**
 * Where CONTINUE sits on a fight's end screens: pinned to the bottom of the
 * screen, the same place on a victory and on a defeat or a spare, whatever the
 * line's length or the panels above it. Both screens are a full-height column:
 * the content scrolls in the space above, and this row is the column's foot,
 * so a long line scrolls clear of the plate and never runs under it. The card
 * offer's TAKE NOTHING and TAKE CARD (`CombatRewardsOverlay` on the ground)
 * stand on the same foot.
 */

import { useContext } from 'react';
import type { ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

/** The gap under the plate, from the screen's bottom edge. */
export const PINNED_CONTINUE_BOTTOM = 20;

/** The least gap between a plate and the phone's own bar (a home indicator, the Android buttons). */
const PINNED_BAR_GAP = 12;

/** The gap under a pinned plate on a phone whose bottom safe-area inset is `inset` points, never under `least`. */
export function pinnedFootBottom(inset: number, least: number = PINNED_CONTINUE_BOTTOM): number {
    return Math.max(least, inset > 0 ? inset + PINNED_BAR_GAP : 0);
}

/** `pinnedFootBottom` for the phone the screen stands on, to lay over the plate's row. */
export function usePinnedFoot(least?: number): { paddingBottom: number } {
    // Null with no SafeAreaProvider (tests).
    const inset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
    return { paddingBottom: pinnedFootBottom(inset, least) };
}

/** The plate's row: the screen's width, the column's foot. `usePinnedFoot` lifts it over the phone's own bar. */
export const PINNED_CONTINUE_ROW: ViewStyle = {
    width: '100%',
    flexShrink: 0,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: PINNED_CONTINUE_BOTTOM,
};

/** The content above the plate: it takes the room left and scrolls. */
export const PINNED_CONTINUE_SCROLL: ViewStyle = { flex: 1, width: '100%' };
