/**
 * Each card lane's sign: the one place a lane id meets a registry icon. The
 * satchel's sets and the seal on a card (`components/card/LaneSeal.tsx`) both
 * read it, so a lane wears one sign everywhere.
 *
 * The five signs are DRAFTS (`lane-sign-drafts.ts`). To swap one, change its
 * row here. A lane in the engine's `CARD_LANES` with no row, or two rows that
 * look alike at the smallest size drawn, fails `lane-signs.test.ts`.
 */

import type { AxmIconName } from './icon-registry';

export const LANE_SIGNS: Readonly<Record<string, AxmIconName>> = {
    grey: 'lane-candle',
    merciful: 'lane-dove',
    defender: 'lane-shield',
    'blood-price': 'lane-drop',
    elementalist: 'lane-flame',
};

/** The sign of a lane, or `null` for a lane with no row. */
export function laneSign(laneId: string): AxmIconName | null {
    return Object.prototype.hasOwnProperty.call(LANE_SIGNS, laneId) ? LANE_SIGNS[laneId] : null;
}
