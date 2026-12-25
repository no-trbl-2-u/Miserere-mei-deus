/**
 * Each set's sign: the one place a lane id meets a registry icon, beside the
 * item glyph table. The four icons stand in until the sets have signs of their
 * own. A lane that has relics and no row here fails `set-signs.test.ts`.
 */

import type { AxmIconName } from './icon-registry';

export const SET_SIGNS: Readonly<Record<string, AxmIconName>> = {
    'blood-price': 'effect-bleed',
    elementalist: 'effect-burn',
    defender: 'action-shield',
    merciful: 'effect-regen',
};

/** The sign of a set, or `null` for a lane with no row. */
export function setSign(laneId: string): AxmIconName | null {
    return Object.prototype.hasOwnProperty.call(SET_SIGNS, laneId) ? SET_SIGNS[laneId] : null;
}
