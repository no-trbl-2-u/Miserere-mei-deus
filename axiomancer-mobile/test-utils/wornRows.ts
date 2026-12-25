/**
 * What the player wears, one row per position in loadout order, for tests
 * that ask where a piece is without rendering the satchel window.
 */

import type { Character } from '@mechanics';

import { LOADOUT_ROWS, wornAtRow } from '@/state/presenters/loadout';

export function wornRows(player: Character) {
    return LOADOUT_ROWS.map((row) => ({ id: row.id, key: row.key, item: wornAtRow(player.equipment, row) }));
}
