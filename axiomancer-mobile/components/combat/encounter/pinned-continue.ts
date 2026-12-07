/**
 * Where CONTINUE sits on a fight's end screens: pinned to the bottom of the
 * screen, the same place on a victory and on a defeat or a spare, whatever the
 * line's length or the panels above it. Both screens fill the same parent, so
 * the same offsets put the plate on the same spot.
 */

import type { ViewStyle } from 'react-native';

/** The gap under the plate, from the screen's bottom edge. */
export const PINNED_CONTINUE_BOTTOM = 20;
/** The plate's height (`BRASS_BUTTON_HEIGHT`). */
const PLATE_HEIGHT = 56;
/** Room the content above keeps clear at its foot, so a long line scrolls under nothing. */
export const PINNED_CONTINUE_RESERVE = PINNED_CONTINUE_BOTTOM + PLATE_HEIGHT + 16;

/** The plate's row: the screen's width up to 420, pinned at the bottom. */
export const PINNED_CONTINUE_ROW: ViewStyle = {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: PINNED_CONTINUE_BOTTOM,
    alignItems: 'center',
    paddingHorizontal: 16,
};
